import { Profile, ProfileId } from '../../domain/profile/models/profile';
import { createAnswerKey } from '../../domain/profile/models/profile-answer';
import { Clock } from '../ports/clock';
import { IdGenerator } from '../ports/id-generator';
import { ProfileFactory } from './profile-factory';
import { ProfileConcurrencyError, ProfileRepository } from './ports/profile-repository';
import { ProfileService } from './profile-service';
import { toPortableProfile } from './portability/portable-profile';
import { inspectProfileTransfer, answerChanges } from './portability/profile-transfer';

class MemoryProfileRepository implements ProfileRepository {
  private readonly values = new Map<ProfileId, Profile>();
  async findAll(): Promise<readonly Profile[]> { return [...this.values.values()]; }
  async findById(id: ProfileId): Promise<Profile | undefined> { return this.values.get(id); }
  async save(profile: Profile, expectedRevision?: number): Promise<void> {
    const current = this.values.get(profile.id);
    if (current) {
      if (expectedRevision === undefined || current.revision !== expectedRevision) throw new ProfileConcurrencyError();
    } else if (expectedRevision !== undefined) {
      throw new ProfileConcurrencyError();
    }
    this.values.set(profile.id, profile);
  }
  async delete(id: ProfileId, expectedRevision?: number): Promise<void> {
    const current = this.values.get(id);
    if (current && (expectedRevision === undefined || current.revision !== expectedRevision)) {
      throw new ProfileConcurrencyError();
    }
    this.values.delete(id);
  }
}

class FixedClock implements Clock {
  constructor(private value = '2026-08-17T12:00:00.000Z') {}
  now(): string { return this.value; }
  set(value: string): void { this.value = value; }
}

class SequentialIds implements IdGenerator {
  private index = 0;
  generate(): string { this.index += 1; return `profile-${this.index}`; }
}

describe('ProfileService', () => {
  let repository: MemoryProfileRepository;
  let clock: FixedClock;
  let service: ProfileService;

  beforeEach(() => {
    repository = new MemoryProfileRepository();
    clock = new FixedClock();
    service = new ProfileService(repository, new ProfileFactory(new SequentialIds()), clock);
  });

  it('coordinates asynchronous profile creation without depending on browser APIs', async () => {
    const profile = await service.create(
      { alias: 'Example', sex: 'male', orientation: 'heterosexual' },
      { filterQuestionnaireByMetadata: true },
    );
    expect(profile.id).toBe('profile-1');
    expect(profile.catalogueVersion).toBe(3);
    expect(await repository.findAll()).toHaveLength(1);
  });

  it('duplicates a profile with a fresh identity while preserving settings, answers and catalogue semantics', async () => {
    const profile = await service.create(
      { alias: 'Original', sex: 'female', orientation: 'bisexual' },
      { filterQuestionnaireByMetadata: false },
    );
    await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', preference: 'favorite',
      details: { desiredFrequency: 'regularly' },
    }, 3);

    clock.set('2026-08-17T14:00:00.000Z');
    const duplicate = await service.duplicate(profile.id, {
      ...profile.metadata,
      alias: 'Original (copy)',
    });

    expect(duplicate?.id).toBe('profile-2');
    expect(duplicate?.revision).toBe(1);
    expect(duplicate?.metadata.alias).toBe('Original (copy)');
    expect(duplicate?.settings.filterQuestionnaireByMetadata).toBe(false);
    expect(duplicate?.catalogueVersion).toBe(3);
    expect(duplicate?.answers['bondage::receive']?.preference).toBe('favorite');
    expect(duplicate?.answers['bondage::receive']).not.toBe((await repository.findById(profile.id))?.answers['bondage::receive']);
    expect(duplicate?.createdAt).toBe('2026-08-17T14:00:00.000Z');
    expect(duplicate?.updatedAt).toBe('2026-08-17T14:00:00.000Z');
  });

  it('updates metadata and settings atomically while incrementing the revision', async () => {
    const profile = await service.create({ alias: 'Original' });
    clock.set('2026-08-17T13:00:00.000Z');
    const updated = await service.updateProfile(
      profile.id,
      { alias: 'Updated', orientation: 'bisexual' },
      { filterQuestionnaireByMetadata: false },
    );
    expect(updated?.id).toBe(profile.id);
    expect(updated?.revision).toBe(profile.revision + 1);
    expect(updated?.metadata.alias).toBe('Updated');
    expect(updated?.settings.filterQuestionnaireByMetadata).toBe(false);
    expect(updated?.updatedAt).toBe('2026-08-17T13:00:00.000Z');
  });

  it('stores the same semantic role independently for different counterpart sexes', async () => {
    const profile = await service.create({ alias: 'Example' });
    await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', scope: { counterpartSex: 'female' }, preference: 'favorite',
    }, 3);
    const updated = await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', scope: { counterpartSex: 'male' }, preference: 'curious',
    }, 3);

    expect(updated?.answers[createAnswerKey('bondage', 'receive', { counterpartSex: 'female' })]?.preference).toBe('favorite');
    expect(updated?.answers[createAnswerKey('bondage', 'receive', { counterpartSex: 'male' })]?.preference).toBe('curious');
    expect(updated?.revision).toBe(3);
  });

  it('stores target-site variants independently for the same toy role', async () => {
    const profile = await service.create({ alias: 'Example' });
    await service.upsertAnswer(profile.id, {
      practiceId: 'dildo', roleId: 'use-on-self', scope: { targetSite: 'vaginal' }, preference: 'favorite',
    }, 3);
    const updated = await service.upsertAnswer(profile.id, {
      practiceId: 'dildo', roleId: 'use-on-self', scope: { targetSite: 'anal' }, preference: 'curious',
    }, 3);

    expect(updated?.answers[createAnswerKey('dildo', 'use-on-self', { targetSite: 'vaginal' })]?.preference).toBe('favorite');
    expect(updated?.answers[createAnswerKey('dildo', 'use-on-self', { targetSite: 'anal' })]?.preference).toBe('curious');
  });

  it('removes only the selected scoped answer', async () => {
    const profile = await service.create({ alias: 'Example' });
    await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', scope: { counterpartSex: 'female' }, preference: 'like',
    }, 3);
    await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', scope: { counterpartSex: 'male' }, preference: 'like',
    }, 3);

    const updated = await service.removeAnswer(profile.id, 'bondage', 'receive', { counterpartSex: 'female' });
    expect(updated?.answers[createAnswerKey('bondage', 'receive', { counterpartSex: 'female' })]).toBeUndefined();
    expect(updated?.answers[createAnswerKey('bondage', 'receive', { counterpartSex: 'male' })]).toBeDefined();
  });

  it('upserts optional answer details and records the catalogue version used for the answer', async () => {
    const profile = await service.create({ alias: 'Example' });
    const updated = await service.upsertAnswer(profile.id, {
      practiceId: 'bondage', roleId: 'receive', preference: 'like',
      details: { desiredFrequency: 'regularly', initiative: 'prefer-partner' },
    }, 3);
    expect(updated?.answers['bondage::receive']?.details?.desiredFrequency).toBe('regularly');
    expect(updated?.revision).toBe(2);
    expect(updated?.catalogueVersion).toBe(3);
  });

  it('never downgrades a profile catalogue version when editing through an older catalogue', async () => {
    const profile = await service.create({ alias: 'Example' });
    const future = { ...profile, catalogueVersion: 4 };
    await repository.save(future, profile.revision);
    const updated = await service.upsertAnswer(
      profile.id,
      { practiceId: 'bondage', roleId: 'receive', preference: 'like' },
      1,
    );
    expect(updated?.catalogueVersion).toBe(4);
  });
});

describe('Profile mutation contract', () => {
  const setup = () => {
    const repository = new MemoryProfileRepository();
    const clock = new FixedClock();
    const service = new ProfileService(repository, new ProfileFactory(new SequentialIds()), clock);
    return { repository, clock, service };
  };

  it('does not write or advance revisions for missing profiles or absent answers', async () => {
    const { repository, service, clock } = setup();
    const save = vi.spyOn(repository, 'save');
    const remove = vi.spyOn(repository, 'delete');
    const now = vi.spyOn(clock, 'now');
    const current = await service.create({ alias: 'Synthetic' });
    save.mockClear();
    now.mockClear();
    expect(await service.removeAnswer(current.id, 'missing', 'role')).toBe(current);
    expect(await service.duplicate('missing')).toBeUndefined();
    expect(await service.updateProfile('missing', {}, { filterQuestionnaireByMetadata: true })).toBeUndefined();
    expect(await service.upsertAnswer('missing', { practiceId: 'practice', roleId: 'role', preference: 'like' })).toBeUndefined();
    expect(await service.removeAnswer('missing', 'practice', 'role')).toBeUndefined();
    await service.delete('missing');
    expect(save).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(now).not.toHaveBeenCalled();
  });

  it('preserves omitted physical preferences and clears them only when explicitly empty', async () => {
    const { service } = setup();
    const current = await service.create({}, undefined, { group: { option: 5 } });
    const updated = await service.updateProfile(current.id, {}, current.settings);
    expect(updated?.physicalPreferences).toEqual({ group: { option: 5 } });
    expect(updated?.physicalPreferences).not.toBe(current.physicalPreferences);
    const cleared = await service.updateProfile(current.id, {}, current.settings, {});
    expect(cleared?.physicalPreferences).toBeUndefined();
    expect(Object.hasOwn(cleared ?? {}, 'physicalPreferences')).toBe(false);
    expect(cleared?.revision).toBe(3);
  });

  it('propagates optimistic concurrency errors instead of retrying against stale data', async () => {
    const { repository, service } = setup();
    const current = await service.create({});
    const error = new ProfileConcurrencyError();
    const save = vi.spyOn(repository, 'save').mockRejectedValueOnce(error);
    await expect(service.upsertAnswer(current.id, { practiceId: 'practice', roleId: 'role', preference: 'like' })).rejects.toBe(error);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ revision: 2 }), 1);
    expect(await service.findById(current.id)).toBe(current);
  });
  it('accepts a shared identity once, recognizes unchanged snapshots and requires explicit revision approval for changes',async()=>{
    const {service,repository}=setup();
    const source=await service.create({alias:'Original',sex:'female'},{filterQuestionnaireByMetadata:false});
    const portable=toPortableProfile(source);
    const transfer={sourceId:'shared-fixture',portable};
    const imported=await service.acceptTransfer(transfer);
    expect(imported.id).toBe('shared-fixture');
    expect((await service.acceptTransfer(transfer)).id).toBe(imported.id);
    expect(await repository.findAll()).toHaveLength(2);
    const current=await service.updateProfile(imported.id,{alias:'Original',sex:'female'},{filterQuestionnaireByMetadata:false});
    const next={...transfer,portable:{...portable,metadata:{alias:'Updated'}}};
    expect(inspectProfileTransfer(await repository.findAll(),next).kind).toBe('update');
    await expect(service.acceptTransfer(next)).rejects.toThrow(ProfileConcurrencyError);
    await expect(service.acceptTransfer(next,{id:imported.id,revision:imported.revision})).rejects.toThrow(ProfileConcurrencyError);
    const updated=await service.acceptTransfer(next,{id:current!.id,revision:current!.revision});
    expect(updated.metadata).toEqual({alias:'Updated',sex:'female'});
    expect(updated.settings.filterQuestionnaireByMetadata).toBe(false);
    expect(updated.id).toBe(imported.id);
    expect(updated.createdAt).toBe(imported.createdAt);
  });
  it('reports and applies answer additions, modifications and deletions as a snapshot',async()=>{
    const {service}=setup();
    const source=await service.create({alias:'Source'});
    const a=createAnswerKey('kissing','give'),b=createAnswerKey('cuddling','mutual'),c=createAnswerKey('kissing','receive');
    const oldAnswers={[a]:{practiceId:'kissing',roleId:'give',preference:'like' as const},[b]:{practiceId:'cuddling',roleId:'mutual',preference:'like' as const}};
    const nextAnswers={[a]:{practiceId:'kissing',roleId:'give',preference:'favorite' as const},[c]:{practiceId:'kissing',roleId:'receive',preference:'curious' as const}};
    const first=await service.acceptTransfer({sourceId:'snapshot-fixture',portable:{...toPortableProfile(source),answers:oldAnswers}});
    expect(answerChanges(first.answers,nextAnswers)).toEqual({added:1,changed:1,removed:1});
    const next=await service.acceptTransfer({sourceId:first.id,portable:{...toPortableProfile(source),answers:nextAnswers}},{id:first.id,revision:first.revision});
    expect(next.answers).toEqual(nextAnswers);
    expect(next.answers[b]).toBeUndefined();
  });
  it('never infers an update from a legacy alias or a different stable identity',async()=>{
    const {service}=setup();
    const profile=await service.create({alias:'Same name'});
    const portable=toPortableProfile(profile);
    expect(inspectProfileTransfer([profile],{portable}).kind).toBe('new');
    expect(inspectProfileTransfer([profile],{sourceId:'another-id',portable}).kind).toBe('new');
  });

});

import { CatalogueVersion } from '../../domain/catalogue/models/catalogue-version';
import { AnswerScope, PracticeAnswer } from '../../domain/profile/models/profile-answer';
import { PhysicalPreferences } from '../../domain/profile/models/physical-preferences';
import { Profile, ProfileId } from '../../domain/profile/models/profile';
import { ProfileMetadata } from '../../domain/profile/models/profile-metadata';
import { DEFAULT_PROFILE_SETTINGS, ProfileSettings } from '../../domain/profile/models/profile-settings';
import { Clock } from '../ports/clock';
import { PortableProfile, restorePortableProfile } from './portability/portable-profile';
import { inspectProfileTransfer, validTransferId, type ProfileTransfer } from './portability/profile-transfer';
import { portableProfileValidator } from './portability/portable-profile.validator';
import { ProfileFactory } from './profile-factory';
import { ProfileMutation } from './profile-mutation';
import { ProfileConcurrencyError, ProfileRepository } from './ports/profile-repository';

export class ProfileService {
  constructor(
    private readonly repository: ProfileRepository,
    private readonly factory: ProfileFactory,
    private readonly clock: Clock,
    private readonly mutation: ProfileMutation = new ProfileMutation(),
  ) {}

  findAll(): Promise<readonly Profile[]> {
    return this.repository.findAll();
  }

  findById(id: ProfileId): Promise<Profile | undefined> {
    return this.repository.findById(id);
  }

  async create(
    metadata: ProfileMetadata,
    settings: Partial<ProfileSettings> = DEFAULT_PROFILE_SETTINGS,
    physicalPreferences: PhysicalPreferences = {},
  ): Promise<Profile> {
    const profile = this.factory.create(metadata, settings, this.clock.now(), physicalPreferences);
    await this.repository.save(profile);
    return profile;
  }

  async duplicate(id: ProfileId, metadata?: ProfileMetadata): Promise<Profile | undefined> {
    const current = await this.repository.findById(id);
    if (!current) return undefined;

    const duplicate = this.factory.duplicate(current, metadata ?? current.metadata, this.clock.now());
    await this.repository.save(duplicate);
    return duplicate;
  }

  async importPortable(portable: PortableProfile): Promise<Profile> {
    const profile = this.factory.restore(portable, this.clock.now());
    await this.repository.save(profile);
    return profile;
  }

  /** Recheck the inspected identity/revision at write time. No silent overwrite. */
  async acceptTransfer(transfer:ProfileTransfer,expected?:{readonly id:ProfileId;readonly revision:number}):Promise<Profile> {
    portableProfileValidator.assert(transfer.portable,'Invalid transferred profile.');
    if(transfer.sourceId!==undefined&&!validTransferId(transfer.sourceId))throw new Error('Invalid shared identity.');
    const inspection=inspectProfileTransfer(await this.repository.findAll(),transfer);
    if(inspection.kind==='same')return inspection.existing;
    if(inspection.kind==='new'){
      if(expected)throw new ProfileConcurrencyError();
      const profile=transfer.sourceId?restorePortableProfile(transfer.portable,transfer.sourceId,this.clock.now()):this.factory.restore(transfer.portable,this.clock.now());
      await this.repository.save(profile);
      return profile;
    }
    const current=inspection.existing;
    if(!expected||expected.id!==current.id||expected.revision!==current.revision)throw new ProfileConcurrencyError();
    const imported=restorePortableProfile(transfer.portable,current.id,current.createdAt);
    const next:Profile={...imported,metadata:{...current.metadata,...imported.metadata},settings:current.settings,
      revision:current.revision+1,updatedAt:this.clock.now()};
    await this.repository.save(next,current.revision);
    return next;
  }

  updateProfile(
    id: ProfileId,
    metadata: ProfileMetadata,
    settings: ProfileSettings,
    physicalPreferences?: PhysicalPreferences,
  ): Promise<Profile | undefined> {
    return this.mutate(id, current => this.mutation.updateDetails(current, metadata, settings, physicalPreferences));
  }

  upsertAnswer(
    id: ProfileId,
    answer: PracticeAnswer,
    catalogueVersion?: CatalogueVersion,
  ): Promise<Profile | undefined> {
    return this.mutate(id, current => this.mutation.upsertAnswer(current, answer, catalogueVersion));
  }

  removeAnswer(
    id: ProfileId,
    practiceId: string,
    roleId: string,
    scope?: AnswerScope,
  ): Promise<Profile | undefined> {
    return this.mutate(id, current => this.mutation.removeAnswer(current, practiceId, roleId, scope));
  }

  async delete(id: ProfileId): Promise<void> {
    const current = await this.repository.findById(id);
    if (!current) return;
    await this.repository.delete(id, current.revision);
  }

  private async mutate(
    id: ProfileId,
    operation: (current: Profile) => Profile,
  ): Promise<Profile | undefined> {
    const current = await this.repository.findById(id);
    if (!current) return undefined;
    const candidate: Profile = operation(current);
    if (candidate === current) return current;

    const next: Profile = {
      ...candidate,
      revision: current.revision + 1,
      updatedAt: this.clock.now(),
    };
    await this.repository.save(next, current.revision);
    return next;
  }
}

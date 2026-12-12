import { CatalogueVersion } from '../../domain/catalogue/models/catalogue-version';
import { AnswerScope, PracticeAnswer } from '../../domain/profile/models/profile-answer';
import { PhysicalPreferences } from '../../domain/profile/models/physical-preferences';
import { Profile, ProfileId } from '../../domain/profile/models/profile';
import { ProfileMetadata } from '../../domain/profile/models/profile-metadata';
import { DEFAULT_PROFILE_SETTINGS, ProfileSettings } from '../../domain/profile/models/profile-settings';
import { Clock } from '../ports/clock';
import { PortableProfile } from './portability/portable-profile';
import { ProfileFactory } from './profile-factory';
import { ProfileMutation } from './profile-mutation';
import { ProfileRepository } from './ports/profile-repository';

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

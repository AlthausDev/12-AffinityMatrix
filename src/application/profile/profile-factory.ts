import { CURRENT_CATALOGUE_VERSION, CatalogueVersion } from '../../domain/catalogue/models/catalogue-version';
import { PhysicalPreferences } from '../../domain/profile/models/physical-preferences';
import { createProfile, Profile } from '../../domain/profile/models/profile';
import { ProfileMetadata } from '../../domain/profile/models/profile-metadata';
import { ProfileSettings } from '../../domain/profile/models/profile-settings';
import { IdGenerator } from '../ports/id-generator';
import { PortableProfile, restorePortableProfile } from './portability/portable-profile';

export class ProfileFactory {
  constructor(
    private readonly idGenerator: IdGenerator,
    private readonly catalogueVersion: CatalogueVersion = CURRENT_CATALOGUE_VERSION,
  ) {}

  create(
    metadata: ProfileMetadata,
    settings: Partial<ProfileSettings>,
    now: string,
    physicalPreferences: PhysicalPreferences = {},
  ): Profile {
    return createProfile({
      id: this.idGenerator.generate(),
      now,
      catalogueVersion: this.catalogueVersion,
      metadata,
      settings,
      physicalPreferences,
    });
  }

  restore(portable: PortableProfile, now: string): Profile {
    return restorePortableProfile(portable, this.idGenerator.generate(), now);
  }
}

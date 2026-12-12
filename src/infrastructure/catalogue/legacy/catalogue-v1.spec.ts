import { catalogueSnapshotValidator } from '../../../domain/catalogue/models/catalogue-snapshot';
import { CATALOGUE_VERSION_V1 } from '../../../domain/catalogue/models/catalogue-version';
import { CURRENT_CATALOGUE_SNAPSHOT } from './catalogue-v1';

describe('catalogue v1 snapshot', () => {
  it('remains a valid immutable historical snapshot', () => {
    expect(CURRENT_CATALOGUE_SNAPSHOT.version).toBe(CATALOGUE_VERSION_V1);
    expect(catalogueSnapshotValidator.validate(CURRENT_CATALOGUE_SNAPSHOT)).toEqual([]);
  });

  it('keeps the role identities that were actually shipped in v1', () => {
    const kissing = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.find((practice) => practice.id === 'kissing');
    const vibrator = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.find((practice) => practice.id === 'vibrator');

    expect(kissing?.roles.map((role) => role.id)).toEqual(['mutual']);
    expect(vibrator?.roles.map((role) => role.id)).toEqual(['use-on-partner', 'use-on-self']);
  });
});

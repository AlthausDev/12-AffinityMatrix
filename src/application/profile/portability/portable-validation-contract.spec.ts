import { createProfile } from '../../../domain/profile/models/profile';
import { ProfileValidator } from '../../../domain/profile/validation/profile.validator';
import { toPortableProfile } from './portable-profile';
import { PortableProfileValidator } from './portable-profile.validator';

describe('Shared local and portable validation contract', () => {
  it('preserves identical metadata and answer issues and their order', () => {
    const local = createProfile({ id: 'synthetic', now: '2026-12-12T00:00:00.000Z' });
    const data = {
      metadata: { alias: '', orientation: 'invalid' },
      answers: { 'synthetic::role': {
        practiceId: 'synthetic', roleId: 'role', preference: 'boundary', details: { context: 'current' },
      } },
    };
    const expected = [
      { path: 'metadata.alias', message: 'Alias must be a non-empty string when provided.' },
      { path: 'metadata.orientation', message: 'Orientation uses an unsupported value.' },
      { path: 'answers.synthetic::role.details', message: 'Optional experience details only apply to favorite, like, depends, or curious answers.' },
    ];
    expect(new ProfileValidator().validate({ ...local, ...data })).toEqual(expected);
    expect(new PortableProfileValidator().validate({ ...toPortableProfile(local), ...data })).toEqual(expected);
  });
});

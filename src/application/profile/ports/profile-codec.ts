import { Profile } from '../../../domain/profile/models/profile';
import { PortableProfile, ProfileExportOptions } from '../portability/portable-profile';

export interface ProfileCodeCodec {
  encode(profile: Profile, options?: ProfileExportOptions): string;
  decode(code: string): PortableProfile;
}

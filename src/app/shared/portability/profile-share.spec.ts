import { createProfile } from '../../../domain/profile/models/profile';
import { VersionedProfileCodeCodec } from '../../../infrastructure/serialization/versioned-profile-codec';
import { decodeSharedProfile, encodeSharedProfile, sharedProfileUrl } from './profile-share';

const codec=new VersionedProfileCodeCodec();
describe('profile sharing transport',()=>{
  it('round-trips an identified profile and a root fragment URL without a server-side payload',async()=>{
    const profile=createProfile({id:'share-fixture',now:'2026-12-15T00:00:00.000Z',metadata:{alias:'Ána',sex:'female'}});
    const original=codec.encode(profile);
    const compact=await encodeSharedProfile(profile.id,original);
    const url=sharedProfileUrl('https://example.test/desiresync/',compact);
    expect(new URL(url).pathname).toBe('/desiresync/');
    expect(new URL(url).search).toBe('');
    expect(new URL(url).hash.startsWith('#share=')).toBe(true);
    expect(await decodeSharedProfile(url,codec)).toEqual({sourceId:profile.id,portable:codec.decode(original)});
    expect(await decodeSharedProfile(original,codec)).toEqual({portable:codec.decode(original)});
  });
  it('rejects invalid envelopes, truncated data and non-profile links',async()=>{
    await expect(decodeSharedProfile('S0.invalid!',codec)).rejects.toThrow();
    await expect(decodeSharedProfile('https://example.test/#other=value',codec)).rejects.toThrow();
    await expect(encodeSharedProfile('import','P6.invalid.bad')).rejects.toThrow();
  });
});

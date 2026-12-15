import { CURRENT_CATALOGUE_SNAPSHOT } from '../../../infrastructure/catalogue/v3/catalogue';
import { defaultQuestionScopePolicy } from '../../../domain/catalogue/policies/question-scope-policy';
import { encodeIndexedShare, decodeIndexedShare } from './indexed-profile-share';
import { createAnswerKey } from '../../../domain/profile/models/profile-answer';
import { createProfile } from '../../../domain/profile/models/profile';
import { VersionedProfileCodeCodec } from '../../../infrastructure/serialization/versioned-profile-codec';
import { decodeSharedProfile, encodeSharedProfile, sharedProfileUrl, profileShareFilename, tryNativeProfileShare } from './profile-share';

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

describe('sharing filenames and fallback',()=>{
  it('uses the alias without allowing path separators',()=>{
    expect(profileShareFilename('Elena · Prueba A')).toBe('DesireSync - Elena · Prueba A.desiresync');
    expect(profileShareFilename('A/B:C')).toBe('DesireSync - A-B-C.desiresync');
    expect(profileShareFilename(undefined)).toBe('DesireSync - Profile.desiresync');
  });
  it('tries a file for a long URL and respects cancellation',async()=>{
    const file=new File(['S3.test'],'Profile.desiresync');
    const share=vi.fn().mockResolvedValue(undefined);
    expect(await tryNativeProfileShare({share,canShare:()=>true},'https://example.test/#'+ 'x'.repeat(3000),file)).toBe('shared');
    expect(share).toHaveBeenCalledWith({files:[file]});
    share.mockRejectedValueOnce(new DOMException('Cancelled','AbortError'));
    expect(await tryNativeProfileShare({share,canShare:()=>true},'https://example.test/',file)).toBe('cancelled');
  });
  it('returns an explicit fallback when the native provider rejects both options',async()=>{
    const share=vi.fn().mockRejectedValue(new Error('No target'));
    expect(await tryNativeProfileShare({share,canShare:()=>true},'https://example.test/',new File(['test'],'Profile.desiresync'))).toBe('unavailable');
  });
});

it('round-trips a compact populated profile with its sex and orientation intact',async()=>{
  const answers=Object.fromEntries(Array.from({length:707},(_,i)=>{
    const practiceId='fixture-practice-'+Math.floor(i/3),roleId='role-'+i%3;
    return [createAnswerKey(practiceId,roleId),{practiceId,roleId,preference:i%2===0?'like' as const:'curious' as const}];
  }));
  const profile=createProfile({id:'share-fixture',now:'2026-12-15T00:00:00.000Z',
    metadata:{alias:'Ána',sex:'female',orientation:'bisexual'},answers});
  const original=codec.encode(profile,{includeSensitiveMetadata:true});
  const compact=await encodeSharedProfile(profile.id,original);
  const decoded=await decodeSharedProfile(compact,codec);
  expect(decoded.portable).toEqual(codec.decode(original));
  expect(decoded.portable.metadata).toEqual(profile.metadata);
  expect(compact.length).toBeLessThan(original.length/3);
});

it('measures a populated 707-answer catalogue fixture and rejects corrupted binary data',async()=>{
  const questions=CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.flatMap(practice=>
    practice.roles.flatMap(role=>defaultQuestionScopePolicy.getScopes(role).map(scope=>({practiceId:practice.id,roleId:role.id,...(Object.keys(scope).length?{scope}:{})}))));
  let state=1729;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
  const sampled=questions.map(question=>({question,rank:random()})).sort((a,b)=>a.rank-b.rank).slice(0,707);
  const preferences=['favorite','like','depends','curious','not-interested','boundary'] as const;
  const answers=Object.fromEntries(sampled.map(({question})=>[
    createAnswerKey(question.practiceId,question.roleId,'scope' in question?question.scope:undefined),
    {...question,preference:preferences[random()%6]!},
  ]));
  const profile=createProfile({id:'share-benchmark-707',now:'2026-12-15T00:00:00.000Z',metadata:{alias:'Fixture 707',sex:'female',orientation:'bisexual'},answers});
  const original=codec.encode(profile,{includeSensitiveMetadata:true});
  const portable=codec.decode(original);
  const binary=encodeIndexedShare(profile.id,portable);
  expect(decodeIndexedShare(binary)).toEqual({sourceId:profile.id,portable});
  const compact=await encodeSharedProfile(profile.id,original);
  expect(await decodeSharedProfile(compact,codec)).toEqual({sourceId:profile.id,portable});
  expect(Object.keys(answers)).toHaveLength(707);
  expect(compact.length).toBeLessThan(8000);
  console.info('SHARE_BENCHMARK_707',JSON.stringify({legacy:original.length,binary:Math.ceil(binary.length*4/3)+3,selected:compact.length,format:compact.slice(0,2)}));
  const bad=binary.slice();bad[bad.length-1]=bad[bad.length-1]!^1;
  expect(()=>decodeIndexedShare(bad)).toThrow();
});

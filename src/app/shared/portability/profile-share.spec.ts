import { DENSE_QUESTION_COUNT } from '../../../application/profile/portability/dense-portable-profile';
import { encodeDenseShares, decodeDenseShare } from './dense-profile-share';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../../../infrastructure/catalogue/v3/catalogue';
import { defaultQuestionScopePolicy } from '../../../domain/catalogue/policies/question-scope-policy';
import { createAnswerKey } from '../../../domain/profile/models/profile-answer';
import { createProfile } from '../../../domain/profile/models/profile';
import { toPortableProfile } from '../../../application/profile/portability/portable-profile';
import { decodeSharedProfile, encodeSharedProfile, sharedProfileUrl, profileShareFilename } from './profile-share';

const portableOf=(profile:ReturnType<typeof createProfile>)=>toPortableProfile(profile,{includeSensitiveMetadata:true});
describe('profile sharing transport',()=>{
  it('round-trips an identified profile and a root fragment URL without a server-side payload',async()=>{
    const profile=createProfile({id:'share-fixture',now:'2026-12-15T00:00:00.000Z',metadata:{alias:'Ána',sex:'female'}});
    const portable=portableOf(profile);
    const compact=await encodeSharedProfile(profile.id,portable);
    const url=sharedProfileUrl('https://example.test/desiresync/',compact);
    expect(new URL(url).pathname).toBe('/desiresync/');
    expect(new URL(url).search).toBe('');
    expect(new URL(url).hash.startsWith('#share=')).toBe(true);
    expect(await decodeSharedProfile(url)).toEqual({sourceId:profile.id,portable});
  });
  it('rejects invalid envelopes, truncated data and non-profile links',async()=>{
    await expect(decodeSharedProfile('S6.invalid!')).rejects.toThrow();
    await expect(decodeSharedProfile('https://example.test/#other=value')).rejects.toThrow();
    await expect(decodeSharedProfile('P6.old.code')).rejects.toThrow();
    await expect(decodeSharedProfile('S4.old')).rejects.toThrow();
  });
});

describe('sharing filenames',()=>{
  it('uses the alias without allowing path separators',()=>{
    expect(profileShareFilename('Elena · Prueba A')).toBe('DesireSync - Elena · Prueba A.dsy');
    expect(profileShareFilename('A/B:C')).toBe('DesireSync - A-B-C.dsy');
    expect(profileShareFilename(undefined)).toBe('DesireSync - Profile.dsy');
  });

});

it('round-trips a compact populated profile with its sex and orientation intact',async()=>{
  const answers=Object.fromEntries(Array.from({length:707},(_,i)=>{
    const practiceId='fixture-practice-'+Math.floor(i/3),roleId='role-'+i%3;
    return [createAnswerKey(practiceId,roleId),{practiceId,roleId,preference:i%2===0?'like' as const:'curious' as const}];
  }));
  const profile=createProfile({id:'share-fixture',now:'2026-12-15T00:00:00.000Z',
    metadata:{alias:'Ána',sex:'female',orientation:'bisexual'},answers});
  const portable=portableOf(profile);
  const compact=await encodeSharedProfile(profile.id,portable);
  const decoded=await decodeSharedProfile(compact);
  expect(decoded.portable).toEqual(portable);
  expect(decoded.portable.metadata).toEqual(profile.metadata);
  expect(compact).toMatch(/^S[67]\./);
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
  const portable=portableOf(profile);
  const compact=await encodeSharedProfile(profile.id,portable);
  expect(await decodeSharedProfile(compact)).toEqual({sourceId:profile.id,portable});
  expect(Object.keys(answers)).toHaveLength(707);
  expect(DENSE_QUESTION_COUNT).toBe(1442);
  const dense=encodeDenseShares(profile.id,portable);
  for(const candidate of dense)expect(decodeDenseShare(candidate)).toEqual({sourceId:profile.id,portable});
  const denseLength=Math.min(...dense.map(candidate=>Math.ceil(candidate.length*4/3)+3));
  expect(compact.length).toBeLessThanOrEqual(denseLength);
  expect(compact.length).toBeLessThan(2500);
  console.info('SHARE_BENCHMARK_707',JSON.stringify({questions:DENSE_QUESTION_COUNT,dense:denseLength,selected:compact.length,format:compact.slice(0,2)}));
  const bad=dense[0]!.slice();bad[bad.length-1]=bad[bad.length-1]!^1;
  expect(()=>decodeDenseShare(bad)).toThrow();
});


it('preserves known and unknown scoped answers and optional details in both dense layouts',()=>{
  const practice=CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices[0]!;
  const role=practice.roles[0]!;
  const scope=defaultQuestionScopePolicy.getScopes(role)[0]!;
  const known={practiceId:practice.id,roleId:role.id,...(Object.keys(scope).length?{scope}:{}),preference:'depends' as const,details:{dependsOn:'Nota de prueba'}};
  const unknown={practiceId:'future-practice-fixture',roleId:'future-role',preference:'curious' as const,details:{context:'want-to-try' as const}};
  const profile=createProfile({id:'dense-fixture',now:'2026-12-15T00:00:00.000Z',metadata:{alias:'Ána',sex:'female',orientation:'bisexual'},answers:{
    [createAnswerKey(known.practiceId,known.roleId,scope)]:known,
    [createAnswerKey(unknown.practiceId,unknown.roleId)]:unknown,
  }});
  const portable=portableOf(profile);
  for(const candidate of encodeDenseShares(profile.id,portable)){
    expect(decodeDenseShare(candidate)).toEqual({sourceId:profile.id,portable});
    const corrupt=candidate.slice();corrupt[corrupt.length-1]=corrupt[corrupt.length-1]!^1;
    expect(()=>decodeDenseShare(corrupt)).toThrow();
  }
});

import { createAnswerKey } from '../../../domain/profile/models/profile-answer';
import { createProfile } from '../../../domain/profile/models/profile';
import { toPortableProfile } from './portable-profile';
import { packPortableProfile, unpackPortableProfile } from './compact-profile';

describe('compact portable profile dictionary',()=>{
  it('preserves metadata, roles, scopes, answers and details without repeating keys',()=>{
    const answers=Object.fromEntries(Array.from({length:707},(_,i)=>{
      const practiceId='fixture-practice-'+Math.floor(i/3),roleId='role-'+i%3;
      const scope={counterpartSex:'female' as const,targetSite:'body' as const};
      return [createAnswerKey(practiceId,roleId,scope),{practiceId,roleId,scope,preference:i%7===0?'depends' as const:'like' as const,...(i%7===0?{details:{context:'current' as const,dependsOn:'Ámbito privado'}}:{})}];
    }));
    const profile=createProfile({id:'compact-fixture',now:'2026-12-15T00:00:00.000Z',metadata:{alias:'Ána',sex:'female',orientation:'bisexual'},answers});
    const portable=toPortableProfile(profile,{includeSensitiveMetadata:true});
    const packed=packPortableProfile(portable);
    expect(unpackPortableProfile(packed)).toEqual(portable);
    expect(JSON.stringify(packed).length).toBeLessThan(JSON.stringify(portable).length/3);
  });
  it('rejects invalid indices and duplicate reconstructed identities',()=>{
    expect(()=>unpackPortableProfile([3,{},null,[['role',null]],[['fixture',[6]]]])).toThrow();
    expect(()=>unpackPortableProfile([3,{},null,[['role',null]],[['fixture',[0,0]]]])).toThrow();
  });
});

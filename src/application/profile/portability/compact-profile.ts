import { createAnswerKey, type PracticeAnswer } from '../../../domain/profile/models/profile-answer';
import { portableProfileValidator } from './portable-profile.validator';
import type { PortableProfile } from './portable-profile';

// Frozen wire enum, independent of future changes to the questionnaire.
const PREFERENCES=['favorite','like','depends','curious','not-interested','boundary'] as const;
type Role = readonly [string, NonNullable<PracticeAnswer['scope']> | null];
type PackedAnswer = number | readonly [number, PracticeAnswer['details']];
export function packPortableProfile(value:unknown):unknown {
  const profile=portableProfileValidator.assert(value,'Invalid portable profile.');
  const roles:Role[]=[];
  const roleIndices=new Map<string,number>();
  const groups=new Map<string,PackedAnswer[]>();
  for(const answer of Object.values(profile.answers)){
    const role:Role=[answer.roleId,answer.scope??null];
    const roleKey=JSON.stringify(role);
    let index=roleIndices.get(roleKey);
    if(index===undefined){index=roles.length;roles.push(role);roleIndices.set(roleKey,index);}
    const number=index*6+PREFERENCES.indexOf(answer.preference);
    const entries=groups.get(answer.practiceId)??[];
    entries.push(answer.details===undefined?number:[number,answer.details]);
    groups.set(answer.practiceId,entries);
  }
  return [profile.catalogueVersion,profile.metadata,profile.physicalPreferences??null,roles,[...groups]];
}
function invalid():never{throw new Error('Invalid packed profile.');}
export function unpackPortableProfile(value:unknown):PortableProfile {
  if(!Array.isArray(value)||value.length!==5)invalid();
  const [catalogueVersion,metadata,physicalPreferences,roles,groups]=value;
  if(!Array.isArray(roles)||!Array.isArray(groups)||roles.length>10_000||groups.length>10_000)invalid();
  for(const role of roles){
    if(!Array.isArray(role)||role.length!==2||typeof role[0]!=='string'||role[0].length>200||
      (role[1]!==null&&(typeof role[1]!=='object'||Array.isArray(role[1]))))invalid();
    if(role[1]!==null&&(Object.keys(role[1]).some(key=>key!=='counterpartSex'&&key!=='targetSite')||
      Object.values(role[1]).some(item=>typeof item!=='string'||item.length>40)))invalid();
  }
  const answers=new Map<string,PracticeAnswer>();
  let expanded=0;
  for(const group of groups){
    if(!Array.isArray(group)||group.length!==2||typeof group[0]!=='string'||group[0].length>200||!Array.isArray(group[1]))invalid();
    const [practiceId,entries]=group;
    for(const entry of entries){
      if(answers.size>=10_000)invalid();
      if(Array.isArray(entry)&&entry.length!==2)invalid();
      const n=Array.isArray(entry)?entry[0]:entry;
      if(typeof n!=='number'||!Number.isSafeInteger(n)||n<0||n>=roles.length*6)invalid();
      const [roleId,scope]=roles[Math.floor(n/6)] as Role;
      const preference=PREFERENCES[n%6]!;
      const answer:PracticeAnswer={practiceId,roleId,preference,...(scope===null?{}:{scope}),
        ...(Array.isArray(entry)?{details:entry[1]}:{})};
      const key=createAnswerKey(practiceId,roleId,scope??undefined);
      if(answers.has(key))invalid();
      expanded+=key.length+JSON.stringify(answer).length;
      if(expanded>500_000)invalid();
      answers.set(key,answer);
    }
  }
  return portableProfileValidator.assert({formatVersion:6,profileSchemaVersion:6,catalogueVersion,metadata,
    ...(physicalPreferences===null?{}:{physicalPreferences}),answers:Object.fromEntries(answers)},'Invalid packed profile.');
}

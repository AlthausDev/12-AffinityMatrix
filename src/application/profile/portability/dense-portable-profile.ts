import { createAnswerKey, type AnswerScope, type PracticeAnswer } from '../../../domain/profile/models/profile-answer';
import { practiceAnswerValidator } from '../../../domain/profile/validation/practice-answer.validator';
import { portableProfileValidator } from './portable-profile.validator';
import type { PortableProfile } from './portable-profile';
import { SHARE_VOCABULARY_V1 } from './share-vocabulary-v1';
import { SHARE_QUESTION_ROWS_V1 } from './share-question-rows-v1';

const PREFERENCES=['favorite','like','depends','curious','not-interested','boundary'] as const;
const SEXES=['male','female'] as const;
const SITES=['mouth','vaginal','anal','external-genitals','penis','nipples','body'] as const;
type Identity=Pick<PracticeAnswer,'practiceId'|'roleId'|'scope'>;
interface Question {readonly key:string;readonly identity:Identity;}
function invalid():never{throw new Error('Invalid dense profile.');}
function expand(id:string|number):string{
  return typeof id==='string'?id:SHARE_VOCABULARY_V1[id]??invalid();
}
function scopeFor(code:number):AnswerScope{
  const sex=Math.floor(code/8),site=code%8;
  return {...(sex?{counterpartSex:SEXES[sex-1]!}:{}),...(site?{targetSite:SITES[site-1]!}:{})};
}
const QUESTIONS:readonly Question[]=SHARE_QUESTION_ROWS_V1.flatMap(([practice,role,mask])=>{
  const practiceId=expand(practice),roleId=expand(role),questions:Question[]=[];
  for(let code=0;code<24;code++){
    if(!(mask&(1<<code)))continue;
    const scope=code?scopeFor(code):undefined;
    questions.push({key:createAnswerKey(practiceId,roleId,scope),identity:{practiceId,roleId,...(scope?{scope}:{})}});
  }
  return questions;
});
const questionIndex=new Map(QUESTIONS.map((question,index)=>[question.key,index]));
export const DENSE_QUESTION_COUNT=QUESTIONS.length;
export interface DensePortableCandidate {readonly header:unknown;readonly body:Uint8Array<ArrayBuffer>;}
function trimZeros(bytes:Uint8Array<ArrayBuffer>):Uint8Array<ArrayBuffer>{
  let end=bytes.length;
  while(end&&bytes[end-1]===0)end--;
  return bytes.subarray(0,end);
}
function getThreeBits(bytes:Uint8Array,index:number):number{
  const bit=index*3,byte=bit>>>3,shift=bit&7;
  return (((bytes[byte]??0)|((bytes[byte+1]??0)<<8))>>>shift)&7;
}
function setThreeBits(bytes:Uint8Array,index:number,value:number):void{
  const bit=index*3,byte=bit>>>3,shift=bit&7;
  bytes[byte]=(bytes[byte]??0)|(value<<shift);
  if(shift>5)bytes[byte+1]=(bytes[byte+1]??0)|(value>>>(8-shift));
}
function validatePadding(bytes:Uint8Array,bitLength:number):void{
  if(bytes.length>Math.ceil(bitLength/8))invalid();
  for(let bit=bitLength;bit<bytes.length*8;bit++)if((bytes[bit>>>3]??0)&(1<<(bit&7)))invalid();
}

/** Two exact layouts: dense 3-bit symbols (0 means unanswered), or an answered
 * bitmap followed by base-six preferences (three responses per byte).
 * Unknown questions and optional details stay in the header without losing data. */
export function packDensePortableProfile(value:unknown):readonly DensePortableCandidate[]{
  const profile=portableProfileValidator.assert(value,'Invalid portable profile.');
  const known=new Map<number,number>(),details:(readonly [number,NonNullable<PracticeAnswer['details']>])[]=[],extras:PracticeAnswer[]=[];
  for(const [key,answer] of Object.entries(profile.answers)){
    const index=questionIndex.get(key);
    if(index===undefined){extras.push(answer);continue;}
    const preference=PREFERENCES.indexOf(answer.preference);
    if(preference<0)invalid();
    known.set(index,preference);
    if(answer.details!==undefined)details.push([index,answer.details]);
  }
  details.sort((a,b)=>a[0]-b[0]);
  const header=[profile.catalogueVersion,profile.metadata,profile.physicalPreferences??null,details,extras];
  const dense=new Uint8Array(Math.ceil(QUESTIONS.length*3/8)),mask=new Uint8Array(Math.ceil(QUESTIONS.length/8));
  const values=new Uint8Array(Math.ceil(known.size/3));
  let ordinal=0;
  for(const [index,preference] of [...known].sort((a,b)=>a[0]-b[0])){
    setThreeBits(dense,index,preference+1);
    mask[index>>>3]=(mask[index>>>3]??0)|(1<<(index&7));
    const byte=Math.floor(ordinal/3);
    values[byte]=(values[byte]??0)+preference*6**(ordinal%3);ordinal++;
  }
  const shortMask=trimZeros(mask);
  const sparse=new Uint8Array(shortMask.length+values.length);
  sparse.set(shortMask);sparse.set(values,shortMask.length);
  return [
    {header:[...header,0,0],body:trimZeros(dense)},
    {header:[...header,1,shortMask.length],body:sparse},
  ];
}

export function unpackDensePortableProfile(header:unknown,body:Uint8Array):PortableProfile{
  if(!Array.isArray(header)||header.length!==7)invalid();
  const [version,metadata,physical,detailRows,extras,mode,maskSize]=header;
  if(!Array.isArray(detailRows)||!Array.isArray(extras)||detailRows.length>10_000||extras.length>10_000||
    (mode!==0&&mode!==1)||!Number.isInteger(maskSize)||maskSize<0||maskSize>body.length)invalid();
  if(mode===0&&maskSize!==0)invalid();
  const mask=mode===1?body.subarray(0,maskSize):body;
  const values=mode===1?body.subarray(maskSize):new Uint8Array();
  validatePadding(mask,QUESTIONS.length*(mode===0?3:1));
  if(values.some(value=>value>=216))invalid();
  const details=new Map<number,unknown>();
  for(const entry of detailRows){
    if(!Array.isArray(entry)||entry.length!==2||!Number.isInteger(entry[0])||entry[0]<0||
      entry[0]>=QUESTIONS.length||details.has(entry[0]))invalid();
    details.set(entry[0],entry[1]);
  }
  const answers=new Map<string,unknown>();
  let ordinal=0,expanded=0;
  function add(key:string,answer:unknown):void{
    if(answers.has(key)||answers.size>=10_000)invalid();
    expanded+=key.length+JSON.stringify(answer).length;
    if(expanded>500_000)invalid();
    answers.set(key,answer);
  }
  for(const [index,question] of QUESTIONS.entries()){
    let symbol=0;
    if(mode===0)symbol=getThreeBits(body,index);
    else if((mask[index>>>3]??0)&(1<<(index&7))){
      const byte=values[Math.floor(ordinal/3)];
      if(byte===undefined)invalid();
      symbol=Math.floor(byte/6**(ordinal%3))%6+1;
      ordinal++;
    }
    if(!symbol)continue;
    const preference=PREFERENCES[symbol-1];
    if(!preference)invalid();
    add(question.key,{...question.identity,preference,...(details.has(index)?{details:details.get(index)}:{})});
    details.delete(index);
  }
  if(details.size)invalid();
  if(mode===1&&(values.length!==Math.ceil(ordinal/3)||
    (ordinal%3!==0&&(values[values.length-1]??0)>=6**(ordinal%3))))invalid();
  for(const raw of extras){
    const answer=practiceAnswerValidator.assert(raw,'Invalid additional portable answer.');
    const key=createAnswerKey(answer.practiceId,answer.roleId,answer.scope);
    if(questionIndex.has(key))invalid();
    add(key,answer);
  }
  return portableProfileValidator.assert({formatVersion:6,profileSchemaVersion:6,catalogueVersion:version,metadata,
    ...(physical===null?{}:{physicalPreferences:physical}),answers:Object.fromEntries(answers)},'Invalid dense profile.');
}

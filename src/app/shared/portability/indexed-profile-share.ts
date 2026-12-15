import { packPortableProfile, unpackPortableProfile } from '../../../application/profile/portability/compact-profile';
import { SHARE_VOCABULARY_V1 } from '../../../application/profile/portability/share-vocabulary-v1';
import { validTransferId, type ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
import { appendVarint, readVarint, encodeBinaryEnvelope, decodeBinaryEnvelope } from './binary-share-envelope';

const vocabulary=new Map(SHARE_VOCABULARY_V1.map((id,index)=>[id,index]));
type Entry=number|readonly [number,unknown];
type Packed=readonly [unknown,unknown,unknown,readonly (readonly [string,unknown])[],readonly (readonly [string,readonly Entry[]])[]];
function invalid():never{throw new Error('Invalid indexed profile.');}

function roleId(id:string):string|number{return vocabulary.get(id)??id;}
function expandRole(id:unknown):string{
  if(typeof id==='string')return id;
  if(typeof id==='number'&&Number.isInteger(id)&&id>=0&&id<SHARE_VOCABULARY_V1.length)return SHARE_VOCABULARY_V1[id]!;
  return invalid();
}

/** Indexed binary records plus a compact JSON header. Unrecognized identifiers travel verbatim.
 * The wire vocabulary is frozen: catalogue edits cannot reinterpret older links. */
export function encodeIndexedShare(sourceId:string,portable:unknown):Uint8Array<ArrayBuffer>{
  if(!validTransferId(sourceId))invalid();
  const [version,metadata,physical,roles,groups]=packPortableProfile(portable) as Packed;
  const unknowns=groups.map(([id])=>id).filter(id=>!vocabulary.has(id)).sort();
  const unknownIndex=new Map(unknowns.map((id,index)=>[id,index+SHARE_VOCABULARY_V1.length]));
  const indexed=groups.map(([id,entries])=>({index:vocabulary.get(id)??unknownIndex.get(id)!,entries})).sort((a,b)=>a.index-b.index);
  const details:unknown[]=[],records:number[]=[];
  let previous=-1;
  for(const group of indexed){
    appendVarint(records,group.index-previous);previous=group.index;
    const entries=[...group.entries].sort((a,b)=>(typeof a==='number'?a:a[0])-(typeof b==='number'?b:b[0]));
    appendVarint(records,entries.length);
    for(const entry of entries){
      if(typeof entry==='number')appendVarint(records,entry*2);
      else{appendVarint(records,entry[0]*2+1);details.push(entry[1]);}
    }
  }
  return encodeBinaryEnvelope([sourceId,version,metadata,physical,roles.map(([id,scope])=>[roleId(id),scope]),unknowns,details],records);
}

export function decodeIndexedShare(bytes:Uint8Array):ProfileTransfer{
  const {header:raw,body}=decodeBinaryEnvelope(bytes);
  let offset=0;
  const end=body.length;
  const read=():number=>{const result=readVarint(body,offset);offset=result.next;return result.value;};
  if(!Array.isArray(raw)||raw.length!==7)invalid();
  const [sourceId,version,metadata,physical,roles,unknowns,details]=raw;
  if(!validTransferId(sourceId)||!Array.isArray(roles)||!Array.isArray(unknowns)||!Array.isArray(details)||
    roles.length>10_000||unknowns.length>10_000||details.length>10_000)invalid();
  if(unknowns.some(id=>typeof id!=='string'||id.length>200||vocabulary.has(id))||new Set(unknowns).size!==unknowns.length)invalid();
  const expandedRoles=roles.map(role=>{
    if(!Array.isArray(role)||role.length!==2)invalid();
    return [expandRole(role[0]),role[1]];
  });
  const groups:unknown[]=[];
  let previous=-1,detailIndex=0,answerCount=0;
  while(offset<end){
    const delta=read();if(delta===0)invalid();
    const index=previous+delta;previous=index;
    const id=index<SHARE_VOCABULARY_V1.length?SHARE_VOCABULARY_V1[index]:unknowns[index-SHARE_VOCABULARY_V1.length];
    if(typeof id!=='string')invalid();
    const count=read();answerCount+=count;
    if(count===0||answerCount>10_000)invalid();
    const entries:Entry[]=[];
    for(let i=0;i<count;i++){
      const n=read(),entry=Math.floor(n/2);
      if(entry>=roles.length*6)invalid();
      if(n%2===1){
        if(detailIndex>=details.length)invalid();
        entries.push([entry,details[detailIndex++]]);
      }else entries.push(entry);
    }
    groups.push([id,entries]);
  }
  if(detailIndex!==details.length)invalid();
  return {sourceId,portable:unpackPortableProfile([version,metadata,physical,expandedRoles,groups])};
}

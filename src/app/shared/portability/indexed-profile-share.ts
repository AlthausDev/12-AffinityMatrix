import { packPortableProfile, unpackPortableProfile } from '../../../application/profile/portability/compact-profile';
import { SHARE_VOCABULARY_V1 } from '../../../application/profile/portability/share-vocabulary-v1';
import { validTransferId, type ProfileTransfer } from '../../../application/profile/portability/profile-transfer';

const vocabulary=new Map(SHARE_VOCABULARY_V1.map((id,index)=>[id,index]));
const MAX_BYTES=520_000;
type Entry=number|readonly [number,unknown];
type Packed=readonly [unknown,unknown,unknown,readonly (readonly [string,unknown])[],readonly (readonly [string,readonly Entry[]])[]];
const invalid=():never=>{throw new Error('Invalid indexed profile.');};

function write(out:number[],n:number):void{
  if(!Number.isSafeInteger(n)||n<0||n>0xffffff)invalid();
  while(n>=128){out.push((n&127)|128);n=Math.floor(n/128);}
  out.push(n);
}
function checksum(bytes:Uint8Array):number{
  let h=0x811c9dc5;
  for(const b of bytes)h=Math.imul(h^b,0x01000193)>>>0;
  return h;
}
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
    write(records,group.index-previous);previous=group.index;
    const entries=[...group.entries].sort((a,b)=>(typeof a==='number'?a:a[0])-(typeof b==='number'?b:b[0]));
    write(records,entries.length);
    for(const entry of entries){
      if(typeof entry==='number')write(records,entry*2);
      else{write(records,entry[0]*2+1);details.push(entry[1]);}
    }
  }
  const header=new TextEncoder().encode(JSON.stringify([sourceId,version,metadata,physical,roles.map(([id,scope])=>[roleId(id),scope]),unknowns,details]));
  const prefix:number[]=[];write(prefix,header.length);
  const size=prefix.length+header.length+records.length;
  if(size+4>MAX_BYTES)invalid();
  const bytes=new Uint8Array(size+4);
  bytes.set(prefix);bytes.set(header,prefix.length);bytes.set(records,prefix.length+header.length);
  new DataView(bytes.buffer).setUint32(size,checksum(bytes.subarray(0,size)));
  return bytes;
}

export function decodeIndexedShare(bytes:Uint8Array):ProfileTransfer{
  if(bytes.length<6||bytes.length>MAX_BYTES)invalid();
  const end=bytes.length-4;
  if(new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(end)!==checksum(bytes.subarray(0,end)))invalid();
  let offset=0;
  const read=():number=>{
    let n=0,factor=1;
    for(let i=0;i<4;i++){
      if(offset>=end)invalid();
      const b=bytes[offset++]!;
      n+=(b&127)*factor;
      if(!(b&128)){if(n>0xffffff||(i>0&&b===0))invalid();return n;}
      factor*=128;
    }
    return invalid();
  };
  const headerSize=read();
  if(headerSize>end-offset)invalid();
  const raw:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(offset,offset+headerSize)));
  offset+=headerSize;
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

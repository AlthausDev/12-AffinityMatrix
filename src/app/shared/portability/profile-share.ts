import type { ProfileCodeCodec } from '../../../application/profile/ports/profile-codec';
import { validTransferId, type ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
import { packPortableProfile, unpackPortableProfile } from '../../../application/profile/portability/compact-profile';

const MAX_WIRE=700_000;
const MAX_EXPANDED=520_000;
export const SHARE_LINK_GUIDE_LENGTH=2000;
export const SHARE_LINK_MAX_LENGTH=16000;
function bytesToText(bytes:Uint8Array):string {
  let binary='';
  for(let offset=0;offset<bytes.length;offset+=8192)binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/u,'');
}
function textToBytes(text:string):Uint8Array<ArrayBuffer>{
  if(!/^[a-zA-Z0-9_-]+$/.test(text))throw new Error('Invalid share payload.');
  const base=text.replaceAll('-','+').replaceAll('_','/');
  return Uint8Array.from(atob(base+'='.repeat((4-base.length%4)%4)),c=>c.charCodeAt(0));
}
async function readBounded(stream:ReadableStream<Uint8Array>,maximum:number):Promise<Uint8Array>{
  const reader=stream.getReader(),chunks:Uint8Array[]=[];
  let size=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>maximum){await reader.cancel();throw new Error('Shared profile exceeds limit.');}
      chunks.push(value);
    }
    const result=new Uint8Array(size);
    let offset=0;
    for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}
    return result;
  }finally{reader.releaseLock();}
}

/** The original codec remains the validation boundary, including the P6 checksum.
 * S1 is gzip; S0 is a reversible fallback for older browsers. Neither is encryption. */
export async function encodeSharedProfile(sourceId:string,code:string):Promise<string>{
  if(!validTransferId(sourceId)||!code||code.length>500_000)throw new Error('Invalid share input.');
  const bytes=new TextEncoder().encode(JSON.stringify({id:sourceId,code}));
  if(bytes.length>MAX_EXPANDED)throw new Error('Shared profile exceeds limit.');
  const plain='S0.'+bytesToText(bytes);
  if(typeof CompressionStream==='undefined')return plain;
  try{
    const compressed=await readBounded(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip')),MAX_EXPANDED);
    const compact='S1.'+bytesToText(compressed);
    let best=compact.length<plain.length?compact:plain;
    // Compress the underlying UTF-8 JSON, rather than its already-expanded Base64.
    // Keep the original checksum and reconstruct P6 before invoking the existing validator.
    const parts=code.split('.');
    if(parts.length===3&&parts[0]==='P6'&&/^[a-f0-9]{8}$/i.test(parts[2]??'')){
      try{
        const raw=new TextDecoder('utf-8',{fatal:true}).decode(textToBytes(parts[1]!));
        const source=new TextEncoder().encode(JSON.stringify([sourceId,parts[2],raw]));
        const packed=await readBounded(new Blob([source]).stream().pipeThrough(new CompressionStream('gzip')),MAX_EXPANDED);
        const candidate='S2.'+bytesToText(packed);
        if(candidate.length<best.length)best=candidate;
        const dictionary=new TextEncoder().encode(JSON.stringify([sourceId,packPortableProfile(JSON.parse(raw))]));
        const compressedDictionary=await readBounded(new Blob([dictionary]).stream().pipeThrough(new CompressionStream('gzip')),MAX_EXPANDED);
        const dictionaryCode='S3.'+bytesToText(compressedDictionary);
        if(dictionaryCode.length<best.length)best=dictionaryCode;
      }catch{/* S1 or S0 remain available. */}
    }
    return best;
  }catch{return plain;}
}
export function extractSharedCode(input:string):string{
  const value=input.trim();
  if(value.length>MAX_WIRE+2048)throw new Error('Share input exceeds limit.');
  if(/^https?:\/\//i.test(value)){
    const fragment=new URL(value).hash;
    if(!fragment.startsWith('#share='))throw new Error('Not a profile link.');
    return fragment.slice(7);
  }
  return value;
}
export async function decodeSharedProfile(input:string,codec:ProfileCodeCodec):Promise<ProfileTransfer>{
  const code=extractSharedCode(input);
  if(code.length>MAX_WIRE)throw new Error('Share input exceeds limit.');
  if(!code.startsWith('S0.')&&!code.startsWith('S1.')&&!code.startsWith('S2.')&&!code.startsWith('S3.'))return {portable:codec.decode(code)};
  const bytes=textToBytes(code.slice(3));
  const decoded=!code.startsWith('S0.')
    ?await readBounded(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),MAX_EXPANDED):bytes;
  if(decoded.length>MAX_EXPANDED)throw new Error('Shared profile exceeds limit.');
  const data:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decoded));
  if(code.startsWith('S3.')){
    if(!Array.isArray(data)||data.length!==2||!validTransferId(data[0]))throw new Error('Invalid packed share envelope.');
    return {sourceId:data[0],portable:unpackPortableProfile(data[1])};
  }
  if(code.startsWith('S2.')){
    if(!Array.isArray(data)||data.length!==3||!validTransferId(data[0])||typeof data[1]!=='string'||!/^[a-f0-9]{8}$/i.test(data[1])||typeof data[2]!=='string')throw new Error('Invalid compact share envelope.');
    const payload=bytesToText(new TextEncoder().encode(data[2]));
    return {sourceId:data[0],portable:codec.decode('P6.'+payload+'.'+data[1])};
  }
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Invalid share envelope.');
  const record=data as Record<string,unknown>;
  if(Object.keys(record).length!==2||!validTransferId(record['id'])||typeof record['code']!=='string')throw new Error('Invalid share envelope.');
  return {sourceId:record['id'],portable:codec.decode(record['code'])};
}
/** Root URL avoids dependence on server-side SPA rewrite rules. */
export function sharedProfileUrl(base:string,code:string):string{
  const url=new URL('./',base);
  url.hash='share='+code;
  return url.href;
}

export function profileShareFilename(alias:string|undefined):string{
  const name=(alias??'').normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,'-').trim().replace(/^[. ]+|[. ]+$/g,'').slice(0,100).replace(/[. ]+$/g,'');
  return 'DesireSync - '+(name||'Profile')+'.desiresync';
}
export async function tryNativeProfileShare(navigator:Pick<Navigator,'share'|'canShare'>,url:string,file:File):Promise<'shared'|'cancelled'|'unavailable'>{
  if(typeof navigator.share!=='function')return 'unavailable';
  const candidates:ShareData[]=[...(url&&url.length<=SHARE_LINK_GUIDE_LENGTH?[{title:'DesireSync',url}]:[]),{files:[file]}];
  for(const data of candidates){
    try{
      if(typeof navigator.canShare==='function'&&!navigator.canShare(data))continue;
      if(data.files&&typeof navigator.canShare!=='function')continue;
      await navigator.share(data);
      return 'shared';
    }catch(error:unknown){
      if(error!==null&&typeof error==='object'&&'name' in error&&error.name==='AbortError')return 'cancelled';
    }
  }
  return 'unavailable';
}

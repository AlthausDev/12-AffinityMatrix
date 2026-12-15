import type { ProfileCodeCodec } from '../../../application/profile/ports/profile-codec';
import { validTransferId, type ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
import { packPortableProfile, unpackPortableProfile } from '../../../application/profile/portability/compact-profile';
import { encodeIndexedShare, decodeIndexedShare } from './indexed-profile-share';
import { encodeDenseShares, decodeDenseShare } from './dense-profile-share';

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

// ReadableStream is used directly: some browser/test Blob implementations lack a compatible stream().
function byteStream(bytes:Uint8Array):ReadableStream<Uint8Array<ArrayBuffer>>{
  return new ReadableStream({start(controller){controller.enqueue(Uint8Array.from(bytes));controller.close();}});
}
async function gzip(bytes:Uint8Array):Promise<Uint8Array>{
  return readBounded(byteStream(bytes).pipeThrough(new CompressionStream('gzip')),MAX_EXPANDED);
}

/** Pick the smallest reversible candidate, even without gzip support. */
export async function encodeSharedProfile(sourceId:string,code:string):Promise<string>{
  if(!validTransferId(sourceId)||!code||code.length>500_000)throw new Error('Invalid share input.');
  const bytes=new TextEncoder().encode(JSON.stringify({id:sourceId,code}));
  if(bytes.length>MAX_EXPANDED)throw new Error('Shared profile exceeds limit.');
  let best='S0.'+bytesToText(bytes);
  const consider=(prefix:string,data:Uint8Array)=>{
    const candidate=prefix+'.'+bytesToText(data);
    if(candidate.length<best.length)best=candidate;
  };
  const candidates: {prefix:string;bytes:Uint8Array}[]=[{prefix:'S1',bytes}];
  const parts=code.split('.');
  if(parts.length===3&&parts[0]==='P6'&&/^[a-f0-9]{8}$/i.test(parts[2]??'')){
    try{
      const raw=new TextDecoder('utf-8',{fatal:true}).decode(textToBytes(parts[1]!));
      const portable:unknown=JSON.parse(raw);
      const indexed=encodeIndexedShare(sourceId,portable);
      consider('S4',indexed);
      candidates.push({prefix:'S5',bytes:indexed});
      candidates.push({prefix:'S2',bytes:new TextEncoder().encode(JSON.stringify([sourceId,parts[2],raw]))});
      candidates.push({prefix:'S3',bytes:new TextEncoder().encode(JSON.stringify([sourceId,packPortableProfile(portable)]))});
      for(const dense of encodeDenseShares(sourceId,portable)){
        consider('S6',dense);
        candidates.push({prefix:'S7',bytes:dense});
      }
    }catch{/* Preserve the original self-contained fallback for unsupported legacy data. */}
  }
  if(typeof CompressionStream!=='undefined'&&typeof ReadableStream!=='undefined'){
    for(const candidate of candidates){
      try{consider(candidate.prefix,await gzip(candidate.bytes));}catch{/* The best available lossless candidate remains. */}
    }
  }
  return best;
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
  if(!code.startsWith('S0.')&&!code.startsWith('S1.')&&!code.startsWith('S2.')&&!code.startsWith('S3.')&&!code.startsWith('S4.')&&!code.startsWith('S5.')&&!code.startsWith('S6.')&&!code.startsWith('S7.'))return {portable:codec.decode(code)};
  const bytes=textToBytes(code.slice(3));
  const decoded=code.startsWith('S0.')||code.startsWith('S4.')||code.startsWith('S6.')?bytes
    :await readBounded(byteStream(bytes).pipeThrough(new DecompressionStream('gzip')),MAX_EXPANDED);
  if(decoded.length>MAX_EXPANDED)throw new Error('Shared profile exceeds limit.');
  if(code.startsWith('S4.')||code.startsWith('S5.'))return decodeIndexedShare(decoded);
  if(code.startsWith('S6.')||code.startsWith('S7.'))return decodeDenseShare(decoded);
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
  return 'DesireSync - '+(name||'Profile')+'.dsy';
}
/** Native sharing is optional. Only advertise the actual URL if the browser confirms it.
 * Do not silently copy or attempt a second privileged action after the gesture expires. */
export function canNativeProfileShare(navigator:Pick<Navigator,'share'|'canShare'>|undefined,url:string):boolean{
  if(!url||!navigator||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return false;
  try{return navigator.canShare({title:'DesireSync',url});}catch{return false;}
}
export async function tryNativeProfileShare(navigator:Pick<Navigator,'share'|'canShare'>,url:string):Promise<'shared'|'cancelled'|'unavailable'>{
  if(!canNativeProfileShare(navigator,url))return 'unavailable';
  try{await navigator.share({title:'DesireSync',url});return 'shared';}
  catch(error:unknown){
    if(error!==null&&typeof error==='object'&&'name' in error&&error.name==='AbortError')return 'cancelled';
    return 'unavailable';
  }
}

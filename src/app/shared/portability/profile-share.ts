import type { PortableProfile } from '../../../application/profile/portability/portable-profile';
import type { ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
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

/** Choose the shortest exact dense representation. Both formats use the same validated envelope. */
export async function encodeSharedProfile(sourceId:string,portable:PortableProfile):Promise<string>{
  let best:string|undefined;
  const consider=(prefix:string,data:Uint8Array):void=>{
    const candidate=prefix+'.'+bytesToText(data);
    if(best===undefined||candidate.length<best.length)best=candidate;
  };
  for(const candidate of encodeDenseShares(sourceId,portable)){
    consider('S6',candidate);
    if(typeof CompressionStream!=='undefined'&&typeof ReadableStream!=='undefined'){
      try{consider('S7',await gzip(candidate));}catch{/* Uncompressed dense format remains available. */}
    }
  }
  if(best===undefined||best.length>MAX_WIRE)throw new Error('Shared profile exceeds limit.');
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
export async function decodeSharedProfile(input:string):Promise<ProfileTransfer>{
  const code=extractSharedCode(input);
  if(code.length>MAX_WIRE||(!code.startsWith('S6.')&&!code.startsWith('S7.')))throw new Error('Unsupported profile format.');
  const bytes=textToBytes(code.slice(3));
  const decoded=code.startsWith('S6.')?bytes:await readBounded(byteStream(bytes).pipeThrough(new DecompressionStream('gzip')),MAX_EXPANDED);
  return decodeDenseShare(decoded);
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

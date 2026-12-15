const MAX_BYTES=520_000;
function invalid():never{throw new Error('Invalid binary profile envelope.');}
export function appendVarint(out:number[],n:number):void{
  if(!Number.isSafeInteger(n)||n<0||n>0xffffff)invalid();
  while(n>=128){out.push((n&127)|128);n=Math.floor(n/128);}
  out.push(n);
}
export function readVarint(bytes:Uint8Array,offset:number,end=bytes.length):{value:number;next:number}{
  let n=0,factor=1;
  for(let i=0;i<4;i++){
    if(offset>=end)invalid();
    const b=bytes[offset++]!;
    n+=(b&127)*factor;
    if(!(b&128)){if(n>0xffffff||(i>0&&b===0))invalid();return {value:n,next:offset};}
    factor*=128;
  }
  return invalid();
}
function checksum(bytes:Uint8Array):number{
  let h=0x811c9dc5;
  for(const b of bytes)h=Math.imul(h^b,0x01000193)>>>0;
  return h;
}
/** Identical integrity and bounds checks for every binary wire representation. */
export function encodeBinaryEnvelope(header:unknown,body:readonly number[]|Uint8Array):Uint8Array<ArrayBuffer>{
  const encoded=new TextEncoder().encode(JSON.stringify(header));
  const prefix:number[]=[];appendVarint(prefix,encoded.length);
  const size=prefix.length+encoded.length+body.length;
  if(size+4>MAX_BYTES)invalid();
  const bytes=new Uint8Array(size+4);
  bytes.set(prefix);bytes.set(encoded,prefix.length);bytes.set(body,prefix.length+encoded.length);
  new DataView(bytes.buffer).setUint32(size,checksum(bytes.subarray(0,size)));
  return bytes;
}
export function decodeBinaryEnvelope(bytes:Uint8Array):{header:unknown;body:Uint8Array}{
  if(bytes.length<6||bytes.length>MAX_BYTES)invalid();
  const end=bytes.length-4;
  if(new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(end)!==checksum(bytes.subarray(0,end)))invalid();
  const {value:size,next}=readVarint(bytes,0,end);
  if(size>end-next)invalid();
  const header:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(next,next+size)));
  return {header,body:bytes.subarray(next+size,end)};
}

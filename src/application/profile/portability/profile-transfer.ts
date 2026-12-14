import type { Profile } from '../../../domain/profile/models/profile';
import type { PortableProfile } from './portable-profile';

export interface ProfileTransfer {
  readonly portable: PortableProfile;
  /** A correlation identifier, never authentication or proof of ownership. */
  readonly sourceId?: string;
}
export type TransferInspection =
  | {readonly kind:'new'}
  | {readonly kind:'same'|'update';readonly existing:Profile};

export function validTransferId(id:unknown):id is string {
  return typeof id==='string' && /^[a-zA-Z0-9_-]{1,200}$/.test(id) && id!=='new' && id!=='import';
}

function canonical(value:unknown):string {
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value!==null&&typeof value==='object'){
    const record=value as Record<string,unknown>;
    return '{'+Object.keys(record).filter(key=>record[key]!==undefined).sort().map(key=>JSON.stringify(key)+':'+canonical(record[key])).join(',')+'}';
  }
  return JSON.stringify(value)??'null';
}

function sameContent(profile:Profile,portable:PortableProfile):boolean {
  return profile.catalogueVersion===portable.catalogueVersion &&
    canonical(profile.answers)===canonical(portable.answers) &&
    canonical(profile.physicalPreferences??{})===canonical(portable.physicalPreferences??{}) &&
    Object.entries(portable.metadata).every(([key,value])=>Object.entries(profile.metadata).some(([localKey,localValue])=>localKey===key&&localValue===value));
}

/** Legacy codes have no identity. Only exact, nonempty content can identify a repeat;
 * never infer an update from an alias or similarity. */
export function inspectProfileTransfer(profiles:readonly Profile[],transfer:ProfileTransfer):TransferInspection {
  if(transfer.sourceId){
    const existing=profiles.find(p=>p.id===transfer.sourceId);
    return existing?{kind:sameContent(existing,transfer.portable)?'same':'update',existing}:{kind:'new'};
  }
  const meaningful=Object.keys(transfer.portable.answers).length>0||Object.keys(transfer.portable.physicalPreferences??{}).length>0;
  if(meaningful){
    const matches=profiles.filter(p=>sameContent(p,transfer.portable));
    if(matches.length===1)return {kind:'same',existing:matches[0]!};
  }
  return {kind:'new'};
}

export interface TransferChanges {readonly added:number;readonly changed:number;readonly removed:number;}
export function answerChanges(current:Profile['answers'],incoming:PortableProfile['answers']):TransferChanges {
  let added=0,changed=0,removed=0;
  for(const [key,value] of Object.entries(incoming)){
    if(!Object.hasOwn(current,key))added++;
    else if(canonical(current[key as keyof typeof current])!==canonical(value))changed++;
  }
  for(const key of Object.keys(current))if(!Object.hasOwn(incoming,key))removed++;
  return {added,changed,removed};
}

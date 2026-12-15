import { packDensePortableProfile, unpackDensePortableProfile } from '../../../application/profile/portability/dense-portable-profile';
import { validTransferId, type ProfileTransfer } from '../../../application/profile/portability/profile-transfer';
import { encodeBinaryEnvelope, decodeBinaryEnvelope } from './binary-share-envelope';

export function encodeDenseShares(sourceId:string,portable:unknown):readonly Uint8Array<ArrayBuffer>[]{
  if(!validTransferId(sourceId))throw new Error('Invalid share identity.');
  return packDensePortableProfile(portable).map(candidate=>encodeBinaryEnvelope([sourceId,candidate.header],candidate.body));
}
export function decodeDenseShare(bytes:Uint8Array):ProfileTransfer{
  const {header,body}=decodeBinaryEnvelope(bytes);
  if(!Array.isArray(header)||header.length!==2||!validTransferId(header[0]))throw new Error('Invalid dense share identity.');
  return {sourceId:header[0],portable:unpackDensePortableProfile(header[1],body)};
}

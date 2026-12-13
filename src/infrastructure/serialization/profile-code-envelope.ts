import { ProfileCodeError } from './profile-code-error';

export interface ProfileCodeEnvelope {
  readonly prefix: string;
  readonly value: unknown;
}

/** Wire format only. The checksum detects corruption, not authenticity. */
export function encodeProfileEnvelope(prefix: string, value: unknown, maxLength: number): string {
  const payload = encodeBase64Url(JSON.stringify(value));
  const code = `${prefix}.${payload}.${checksum(payload)}`;
  if (code.length > maxLength) {
    throw new ProfileCodeError(
      'The profile is too large for the supported portable-code format. Remove optional notes or use a future file export format.',
    );
  }
  return code;
}

export function decodeProfileEnvelope(code: string, maxLength: number, supports: (prefix: string) => boolean): ProfileCodeEnvelope {
  const normalized = code.trim();
  if (!normalized || normalized.length > maxLength) {
    throw new ProfileCodeError('The profile code is empty or exceeds the supported size.');
  }
  const parts = normalized.split('.');
  if (parts.length !== 3 || !supports(parts[0] ?? '')) {
    throw new ProfileCodeError('The profile code uses an unsupported format.');
  }
  const prefix = parts[0] ?? '';
  const payload = parts[1] ?? '';
  const expectedChecksum = parts[2] ?? '';
  if (!payload || checksum(payload) !== expectedChecksum.toLowerCase()) {
    throw new ProfileCodeError('The profile code is incomplete or has been corrupted.');
  }
  try {
    return { prefix, value: JSON.parse(decodeBase64Url(payload)) };
  } catch (error: unknown) {
    throw new ProfileCodeError('The profile code payload cannot be decoded.', { cause: error });
  }
}

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '');
}

function decodeBase64Url(value: string): string {
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/');
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(base64 + padding);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

function checksum(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

// Password-based encryption using the browser's Web Crypto API.
//
// Key derivation: PBKDF2-SHA-256, 600,000 iterations, random 16-byte salt per key.
// Cipher:         AES-256-GCM, random 12-byte IV per encryption (authenticated, so a
//                 wrong password or a tampered file fails to decrypt instead of
//                 returning garbage).
//
// Everything needed to decrypt (except the password) is stored in the envelope,
// so encrypted backups stay readable even if these defaults change later.

export const ENVELOPE_FORMAT = 'if-im-gone-encrypted'

const DEFAULT_ITERATIONS = 600_000
const SALT_BYTES = 16
const IV_BYTES = 12

export interface EncryptedEnvelope {
  format: typeof ENVELOPE_FORMAT
  v: 1
  kdf: { name: 'PBKDF2'; hash: 'SHA-256'; iterations: number; salt: string }
  cipher: { name: 'AES-GCM'; iv: string }
  data: string
}

/** A derived key plus the salt/iterations it came from, kept in memory only. */
export interface SessionKey {
  key: CryptoKey
  salt: Uint8Array<ArrayBuffer>
  iterations: number
}

export class WrongPasswordError extends Error {
  constructor() {
    super('Incorrect passcode, or the data is damaged.')
    this.name = 'WrongPasswordError'
  }
}

export function isCryptoAvailable(): boolean {
  return typeof crypto !== 'undefined' && !!crypto.subtle
}

export function isEncryptedEnvelope(value: unknown): value is EncryptedEnvelope {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<EncryptedEnvelope>
  return v.format === ENVELOPE_FORMAT && typeof v.data === 'string' && !!v.kdf?.salt && !!v.cipher?.iv
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Derive a brand-new key with a fresh random salt. */
export async function createSessionKey(password: string): Promise<SessionKey> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const key = await derive(password, salt, DEFAULT_ITERATIONS)
  return { key, salt, iterations: DEFAULT_ITERATIONS }
}

/** Re-derive the key that was used to produce an existing envelope. */
export async function sessionKeyForEnvelope(password: string, envelope: EncryptedEnvelope): Promise<SessionKey> {
  const salt = fromBase64(envelope.kdf.salt)
  const key = await derive(password, salt, envelope.kdf.iterations)
  return { key, salt, iterations: envelope.kdf.iterations }
}

export async function encryptWithKey(value: unknown, sk: SessionKey): Promise<EncryptedEnvelope> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const plaintext = new TextEncoder().encode(JSON.stringify(value))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, sk.key, plaintext)
  return {
    format: ENVELOPE_FORMAT,
    v: 1,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: sk.iterations, salt: toBase64(sk.salt) },
    cipher: { name: 'AES-GCM', iv: toBase64(iv) },
    data: toBase64(new Uint8Array(ciphertext)),
  }
}

export async function decryptWithKey<T = unknown>(envelope: EncryptedEnvelope, sk: SessionKey): Promise<T> {
  let plaintext: ArrayBuffer
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(envelope.cipher.iv) },
      sk.key,
      fromBase64(envelope.data),
    )
  } catch {
    throw new WrongPasswordError()
  }
  return JSON.parse(new TextDecoder().decode(plaintext)) as T
}

/** One-shot helpers for files (backups): fresh salt + IV every time. */
export async function encryptWithPassword(value: unknown, password: string): Promise<EncryptedEnvelope> {
  return encryptWithKey(value, await createSessionKey(password))
}

export async function decryptWithPassword<T = unknown>(envelope: EncryptedEnvelope, password: string): Promise<T> {
  return decryptWithKey<T>(envelope, await sessionKeyForEnvelope(password, envelope))
}

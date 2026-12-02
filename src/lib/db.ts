import { openDB, type IDBPDatabase } from 'idb'
import type { AppState } from '@/types'
import {
  isEncryptedEnvelope, encryptWithKey, decryptWithKey, sessionKeyForEnvelope, createSessionKey,
  type EncryptedEnvelope, type SessionKey,
} from '@/lib/crypto'

const DB_NAME = 'if-im-gone'
const DB_VERSION = 2
const STORE_NAME = 'state'
/** Attached document files, keyed by document id. Kept apart from the main state
 *  so autosave doesn't rewrite (or re-encrypt) megabytes of scans on every edit. */
const FILES_STORE = 'files'
const KEY = 'app'

let db: IDBPDatabase | null = null

async function getDB(): Promise<IDBPDatabase> {
  if (db) return db
  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME)
      }
      if (!database.objectStoreNames.contains(FILES_STORE)) {
        database.createObjectStore(FILES_STORE)
      }
    },
  })
  return db
}

// ─── Encryption at rest ──────────────────────────────────────────────────────
// When a passcode is set, the derived key lives only in this module's memory.
// It is never written to disk; reloading the page drops it and the app locks.

let sessionKey: SessionKey | null = null

export function isEncryptionEnabled(): boolean {
  return sessionKey !== null
}

export type LoadResult =
  | { kind: 'empty' }
  | { kind: 'plain'; data: Partial<AppState> }
  | { kind: 'locked'; envelope: EncryptedEnvelope }

/** Decrypt a locked envelope. Throws WrongPasswordError on a bad passcode. */
export async function unlockStored(envelope: EncryptedEnvelope, passcode: string): Promise<Partial<AppState>> {
  const sk = await sessionKeyForEnvelope(passcode, envelope)
  const data = await decryptWithKey<Partial<AppState>>(envelope, sk)
  sessionKey = sk
  return data
}

type Stored<T> = T | EncryptedEnvelope

function seal<T>(value: T, key: SessionKey | null): Promise<Stored<T>> | Stored<T> {
  return key ? encryptWithKey(value, key) : value
}

async function open<T>(stored: Stored<T>, key: SessionKey | null): Promise<T> {
  if (!isEncryptedEnvelope(stored)) return stored
  if (!key) throw new Error('Encrypted data but no passcode is active.')
  return decryptWithKey<T>(stored, key)
}

function toLoadResult(raw: unknown): LoadResult {
  if (!raw) return { kind: 'empty' }
  if (isEncryptedEnvelope(raw)) return { kind: 'locked', envelope: raw }
  return { kind: 'plain', data: raw as Partial<AppState> }
}

// All writes run one at a time, in call order, so an older write (e.g. one
// encrypted with a previous passcode) can never land after a newer one.
let writeQueue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task)
  writeQueue = run.catch(() => {})
  return run
}

export function saveToIDB(state: Partial<AppState>): Promise<void> {
  return enqueue(() => writeState(state))
}

async function writeState(state: Partial<AppState>): Promise<void> {
  const stored = await seal(state, sessionKey)
  try {
    const database = await getDB()
    await database.put(STORE_NAME, stored, KEY)
    // Don't leave an older unencrypted copy lying around in the fallback store.
    if (sessionKey) removeLocalStorage()
  } catch (err) {
    console.warn('IndexedDB save failed, falling back to localStorage', err)
    saveToLocalStorage(stored)
  }
}

export async function loadFromIDB(): Promise<LoadResult> {
  try {
    const database = await getDB()
    const data = await database.get(STORE_NAME, KEY)
    return toLoadResult(data)
  } catch (err) {
    console.warn('IndexedDB load failed, falling back to localStorage', err)
    return toLoadResult(loadFromLocalStorage())
  }
}

/**
 * Turn on, change (newPasscode set) or turn off (null) the passcode.
 * Every attached file and the state are re-sealed with the new key and written
 * in a single transaction, so a crash can't leave a mix of old and new keys.
 */
export function changePasscode(newPasscode: string | null, state: Partial<AppState>): Promise<void> {
  return enqueue(async () => {
    const newKey = newPasscode ? await createSessionKey(newPasscode) : null
    const database = await getDB()

    const ids = (await database.getAllKeys(FILES_STORE)) as string[]
    const resealed: [string, Stored<StoredFile>][] = []
    for (const id of ids) {
      const file = await open<StoredFile>(await database.get(FILES_STORE, id), sessionKey)
      resealed.push([id, await seal(file, newKey)])
    }
    const sealedState = await seal(state, newKey)

    const tx = database.transaction([STORE_NAME, FILES_STORE], 'readwrite')
    await Promise.all([
      ...resealed.map(([id, value]) => tx.objectStore(FILES_STORE).put(value, id)),
      tx.objectStore(STORE_NAME).put(sealedState, KEY),
      tx.done,
    ])
    sessionKey = newKey
    removeLocalStorage()
  })
}

// ─── Attached files ──────────────────────────────────────────────────────────

export interface StoredFile {
  name: string
  type: string
  /** base64, no data: prefix */
  data: string
}

export function putFile(docId: string, file: StoredFile): Promise<void> {
  return enqueue(async () => {
    const database = await getDB()
    await database.put(FILES_STORE, await seal(file, sessionKey), docId)
  })
}

export async function getFile(docId: string): Promise<StoredFile | null> {
  const database = await getDB()
  const stored = await database.get(FILES_STORE, docId)
  return stored ? open<StoredFile>(stored, sessionKey) : null
}

export function deleteFile(docId: string): Promise<void> {
  return enqueue(async () => {
    const database = await getDB()
    await database.delete(FILES_STORE, docId)
  })
}

/** Every attached file, decrypted — for backups. */
export async function getAllFiles(): Promise<Record<string, StoredFile>> {
  const database = await getDB()
  const ids = (await database.getAllKeys(FILES_STORE)) as string[]
  const out: Record<string, StoredFile> = {}
  for (const id of ids) {
    out[id] = await open<StoredFile>(await database.get(FILES_STORE, id), sessionKey)
  }
  return out
}

/** Replace all attached files (restoring a backup). */
export function replaceAllFiles(files: Record<string, StoredFile>): Promise<void> {
  return enqueue(async () => {
    const sealed: [string, Stored<StoredFile>][] = []
    for (const [id, file] of Object.entries(files)) sealed.push([id, await seal(file, sessionKey)])
    const database = await getDB()
    const tx = database.transaction(FILES_STORE, 'readwrite')
    await tx.store.clear()
    for (const [id, value] of sealed) await tx.store.put(value, id)
    await tx.done
  })
}

// ─── Reset ───────────────────────────────────────────────────────────────────

export async function clearIDB(): Promise<void> {
  try {
    const database = await getDB()
    const tx = database.transaction([STORE_NAME, FILES_STORE], 'readwrite')
    await Promise.all([tx.objectStore(STORE_NAME).clear(), tx.objectStore(FILES_STORE).clear(), tx.done])
  } catch (err) {
    console.warn('IndexedDB clear failed', err)
  }
  removeLocalStorage()
  sessionKey = null
}

// ─── localStorage fallback (state only; files need IndexedDB) ───────────────

const LS_KEY = 'if-im-gone-state'

function removeLocalStorage(): void {
  try {
    localStorage.removeItem(LS_KEY)
  } catch {
    // ignore
  }
}

function saveToLocalStorage(state: unknown): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch (err) {
    console.error('localStorage save failed', err)
  }
}

function loadFromLocalStorage(): unknown {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

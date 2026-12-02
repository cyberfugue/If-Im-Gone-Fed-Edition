import type { AppState } from '@/types'
import { getAllFiles, type StoredFile } from '@/lib/db'
import { saveFile } from '@/lib/files'
import { validateBackupData, InvalidBackupError } from '@/lib/backupSchema'
import { encryptWithPassword, decryptWithPassword, isEncryptedEnvelope, type EncryptedEnvelope } from '@/lib/crypto'

export interface BackupData {
  version: string
  exportedAt: string
  appName: string
  data: Omit<AppState, 'isLoaded' | 'isSaving' | 'lastSaved'>
  /** Attached document files keyed by document id (added in 1.1.0; absent in older backups). */
  files?: Record<string, StoredFile>
}

export async function exportBackup(state: AppState): Promise<string> {
  const files = await getAllFiles()
  // Only include files whose document still exists.
  const docIds = new Set(state.documents.map(d => d.id))
  for (const id of Object.keys(files)) if (!docIds.has(id)) delete files[id]

  const backup: BackupData = {
    version: '1.1.0',
    exportedAt: new Date().toISOString(),
    appName: state.settings.appName,
    data: {
      settings: state.settings,
      contacts: state.contacts,
      documents: state.documents.map(d => ({ ...d, fileData: undefined })),
      accounts: state.accounts,
      financials: state.financials,
      tasks: state.tasks,
      properties: state.properties,
      employer: state.employer,
      letters: state.letters,
      endOfLife: state.endOfLife,
      incapacitated: state.incapacitated,
    },
    files,
  }
  return JSON.stringify(backup)
}

/**
 * Download a backup file. With a password the file is encrypted (AES-256-GCM,
 * PBKDF2 key with a random salt); without one it is plain, readable JSON.
 */
export async function downloadBackup(state: AppState, password?: string): Promise<boolean> {
  const json = await exportBackup(state)
  const body = password
    ? JSON.stringify(await encryptWithPassword(JSON.parse(json), password))
    : json
  const date = new Date().toISOString().split('T')[0]
  return saveFile(
    new Blob([body], { type: 'application/json' }),
    `if-im-gone-backup-${date}${password ? '-encrypted' : ''}.json`,
  )
}

export type ParsedBackup =
  | { encrypted: false; backup: BackupData }
  | { encrypted: true; envelope: EncryptedEnvelope }

/**
 * Parse and validate a backup file; encrypted files need `decryptBackup` with the
 * password. Throws InvalidBackupError (with readable problems) if it isn't usable.
 */
export function importBackup(json: string): ParsedBackup {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new InvalidBackupError(['This file can’t be read. It may be damaged, or it may not be a backup file.'])
  }
  if (isEncryptedEnvelope(parsed)) return { encrypted: true, envelope: parsed }
  return { encrypted: false, backup: validateBackupData(parsed) }
}

/**
 * Throws WrongPasswordError if the password is wrong or the file is damaged,
 * or InvalidBackupError if it decrypts but the contents aren't a valid backup.
 */
export async function decryptBackup(envelope: EncryptedEnvelope, password: string): Promise<BackupData> {
  return validateBackupData(await decryptWithPassword(envelope, password))
}

export function generateQRPackage(state: AppState): string {
  const essential = {
    spouseName: state.settings.spouseName,
    crisisContacts: state.contacts
      .filter(c => c.isBestInCrisis)
      .slice(0, 5)
      .map(c => ({ name: c.name, phone: c.phone, role: c.role })),
    criticalDocuments: state.documents
      .filter(d => d.importance === 'critical')
      .map(d => ({ name: d.name, location: d.physicalLocation })),
    bankAccount: state.accounts.find(a => a.type === 'bank')?.name ?? 'See Account Access',
    passwordManager: state.accounts.find(a => a.type === 'password_manager')?.recoveryInstructions ?? '',
    attorney: state.contacts.find(c => c.role === 'attorney')
      ? { name: state.contacts.find(c => c.role === 'attorney')!.name, phone: state.contacts.find(c => c.role === 'attorney')!.phone }
      : null,
  }
  return JSON.stringify(essential, null, 2)
}

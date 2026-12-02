import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type {
  AppState, AppSettings, Contact, Document, Account,
  FinancialItem, ChecklistTask, Property, Employer,
  Letter, EndOfLife, Incapacitated,
} from '@/types'
import { saveToIDB, loadFromIDB, unlockStored, changePasscode, isEncryptionEnabled, putFile, deleteFile, type StoredFile } from '@/lib/db'
import { requestPersistentStorage, type PersistenceStatus } from '@/lib/storage'
import type { EncryptedEnvelope } from '@/lib/crypto'
import { createInitialState } from '@/data/seed'
import { defaultTasks } from '@/data/checklist'
import { generateId } from '@/lib/utils'

type State = AppState & RuntimeState & Actions

/** Runtime-only flags; never persisted or exported. */
interface RuntimeState {
  /** Saved data is encrypted and waiting for the passcode. */
  isLocked: boolean
  /** A passcode is active, so data is encrypted on this device. */
  encryptionEnabled: boolean
  /** Whether the browser has promised not to evict our data (null = not checked yet). */
  storagePersistence: PersistenceStatus | null
}

interface Actions {
  // Lifecycle
  loadData: () => Promise<void>
  saveData: () => Promise<void>

  // Passcode / encryption at rest
  /** Throws WrongPasswordError if the passcode is wrong. */
  unlock: (passcode: string) => Promise<void>
  enablePasscode: (passcode: string) => Promise<void>
  disablePasscode: () => Promise<void>

  // Storage
  requestPersistence: () => Promise<PersistenceStatus>

  // Attached document files (stored outside the main state)
  attachFile: (docId: string, file: StoredFile) => Promise<void>
  removeFile: (docId: string) => Promise<void>

  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void

  // Contacts
  addContact: (contact: Omit<Contact, 'id' | 'updatedAt'>) => void
  updateContact: (id: string, updates: Partial<Contact>) => void
  deleteContact: (id: string) => void

  // Documents
  addDocument: (doc: Omit<Document, 'id' | 'updatedAt'>) => void
  updateDocument: (id: string, updates: Partial<Document>) => void
  deleteDocument: (id: string) => void

  // Accounts
  addAccount: (account: Omit<Account, 'id' | 'updatedAt'>) => void
  updateAccount: (id: string, updates: Partial<Account>) => void
  deleteAccount: (id: string) => void

  // Financials
  addFinancial: (item: Omit<FinancialItem, 'id' | 'updatedAt'>) => void
  updateFinancial: (id: string, updates: Partial<FinancialItem>) => void
  deleteFinancial: (id: string) => void

  // Tasks
  toggleTask: (id: string) => void
  addTask: (task: Omit<ChecklistTask, 'id'>) => void
  updateTask: (id: string, updates: Partial<ChecklistTask>) => void
  deleteTask: (id: string) => void

  // Properties
  addProperty: (prop: Omit<Property, 'id' | 'updatedAt'>) => void
  updateProperty: (id: string, updates: Partial<Property>) => void
  deleteProperty: (id: string) => void

  // Employer
  updateEmployer: (updates: Partial<Employer>) => void

  // Letters
  addLetter: (letter: Omit<Letter, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateLetter: (id: string, updates: Partial<Letter>) => void
  deleteLetter: (id: string) => void

  // End of Life
  updateEndOfLife: (updates: Partial<EndOfLife>) => void

  // Incapacitated
  updateIncapacitated: (updates: Partial<Incapacitated>) => void
}

let saveTimeout: ReturnType<typeof setTimeout> | null = null

function scheduleSave(get: () => State) {
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    get().saveData()
  }, 800)
}

const initial = createInitialState()

// Held outside the store so it isn't exposed to components or devtools snapshots.
let lockedEnvelope: EncryptedEnvelope | null = null

/** The persisted part of the state. */
function snapshot(state: State): Partial<AppState> {
  return {
    settings: state.settings,
    contacts: state.contacts,
    documents: state.documents,
    accounts: state.accounts,
    financials: state.financials,
    tasks: state.tasks,
    properties: state.properties,
    employer: state.employer,
    letters: state.letters,
    endOfLife: state.endOfLife,
    incapacitated: state.incapacitated,
  }
}

/**
 * Older versions kept attached files inline as `fileData` in the main state.
 * Move them to the separate files store, then drop them from the state.
 */
async function migrateInlineFiles(get: () => State, set: (fn: (s: State) => void) => void) {
  const inline = get().documents.filter(d => d.fileData)
  if (inline.length === 0) return
  try {
    for (const d of inline) {
      await putFile(d.id, { name: d.fileName ?? 'file', type: d.fileType ?? '', data: d.fileData! })
    }
  } catch (err) {
    console.warn('Could not move attached files; leaving them inline', err)
    return
  }
  const moved = new Set(inline.map(d => d.id))
  set(state => {
    for (const d of state.documents) if (moved.has(d.id)) d.fileData = undefined
  })
  await get().saveData()
}

/**
 * Keep built-in checklist steps current: refresh their wording from the app's
 * defaults (the UI never edits it), add steps introduced since the data was
 * saved, and keep each step's progress and notes. Custom steps follow, unchanged.
 */
function mergeTasks(saved: ChecklistTask[]): ChecklistTask[] {
  const byId = new Map(saved.map(t => [t.id, t]))
  const builtInIds = new Set(defaultTasks.map(d => d.id))
  const builtIn = defaultTasks.map(d => {
    const prev = byId.get(d.id)
    return prev
      ? { ...prev, title: d.title, description: d.description, phase: d.phase, category: d.category, isUrgent: d.isUrgent }
      : { ...d }
  })
  return [...builtIn, ...saved.filter(t => !builtInIds.has(t.id))]
}

function applySaved(state: State, saved: Partial<AppState>) {
  if (saved.settings) state.settings = { ...state.settings, ...saved.settings }
  if (saved.contacts) state.contacts = saved.contacts
  if (saved.documents) state.documents = saved.documents
  if (saved.accounts) state.accounts = saved.accounts
  if (saved.financials) state.financials = saved.financials
  if (saved.tasks) state.tasks = mergeTasks(saved.tasks)
  if (saved.properties) state.properties = saved.properties
  if (saved.employer) state.employer = { ...state.employer, ...saved.employer }
  if (saved.letters) state.letters = saved.letters
  if (saved.endOfLife) state.endOfLife = { ...state.endOfLife, ...saved.endOfLife }
  if (saved.incapacitated) state.incapacitated = { ...state.incapacitated, ...saved.incapacitated }
}

export const useStore = create<State>()(
  immer((set, get) => ({
    ...initial,
    isLoaded: false,
    isSaving: false,
    lastSaved: null,
    isLocked: false,
    encryptionEnabled: isEncryptionEnabled(),
    storagePersistence: null,

    // ── Lifecycle ──────────────────────────────────────────────────────

    loadData: async () => {
      try {
        const result = await loadFromIDB()
        if (result.kind === 'locked') {
          lockedEnvelope = result.envelope
          set(state => { state.isLocked = true; state.isLoaded = true })
        } else if (result.kind === 'plain') {
          set(state => { applySaved(state, result.data); state.isLoaded = true })
          await migrateInlineFiles(get, set)
        } else {
          set(state => { state.isLoaded = true })
        }
      } catch {
        set(state => { state.isLoaded = true })
      }
      get().requestPersistence()
    },

    requestPersistence: async () => {
      const status = await requestPersistentStorage()
      set(state => { state.storagePersistence = status })
      return status
    },

    attachFile: async (docId, file) => {
      await putFile(docId, file)
      get().updateDocument(docId, { fileName: file.name, fileType: file.type, fileData: undefined })
    },

    removeFile: async (docId) => {
      await deleteFile(docId)
      get().updateDocument(docId, { fileName: undefined, fileType: undefined, fileData: undefined })
    },

    unlock: async (passcode) => {
      if (!lockedEnvelope) return
      const saved = await unlockStored(lockedEnvelope, passcode)
      lockedEnvelope = null
      set(state => {
        applySaved(state, saved)
        state.isLocked = false
        state.encryptionEnabled = true
      })
      await migrateInlineFiles(get, set)
    },

    enablePasscode: async (passcode) => {
      await changePasscode(passcode, snapshot(get()))
      set(state => { state.encryptionEnabled = true; state.lastSaved = new Date().toISOString() })
    },

    disablePasscode: async () => {
      await changePasscode(null, snapshot(get()))
      set(state => { state.encryptionEnabled = false; state.lastSaved = new Date().toISOString() })
    },

    saveData: async () => {
      const state = get()
      // While locked the store holds seed defaults; saving would overwrite the
      // encrypted data, so never write until the user has unlocked.
      if (!state.isLoaded || state.isLocked) return
      set(s => { s.isSaving = true })
      await saveToIDB(snapshot(state))
      set(s => { s.isSaving = false; s.lastSaved = new Date().toISOString() })
    },

    // ── Settings ───────────────────────────────────────────────────────

    updateSettings: (updates) => {
      set(state => { Object.assign(state.settings, updates) })
      scheduleSave(get)
    },

    // ── Contacts ───────────────────────────────────────────────────────

    addContact: (contact) => {
      const now = new Date().toISOString()
      set(state => { state.contacts.push({ ...contact, id: generateId(), updatedAt: now }) })
      scheduleSave(get)
    },

    updateContact: (id, updates) => {
      set(state => {
        const i = state.contacts.findIndex(c => c.id === id)
        if (i !== -1) Object.assign(state.contacts[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteContact: (id) => {
      set(state => { state.contacts = state.contacts.filter(c => c.id !== id) })
      scheduleSave(get)
    },

    // ── Documents ──────────────────────────────────────────────────────

    addDocument: (doc) => {
      set(state => { state.documents.push({ ...doc, id: generateId(), updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    updateDocument: (id, updates) => {
      set(state => {
        const i = state.documents.findIndex(d => d.id === id)
        if (i !== -1) Object.assign(state.documents[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteDocument: (id) => {
      set(state => { state.documents = state.documents.filter(d => d.id !== id) })
      deleteFile(id).catch(err => console.warn('Could not delete attached file', err))
      scheduleSave(get)
    },

    // ── Accounts ───────────────────────────────────────────────────────

    addAccount: (account) => {
      set(state => { state.accounts.push({ ...account, id: generateId(), updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    updateAccount: (id, updates) => {
      set(state => {
        const i = state.accounts.findIndex(a => a.id === id)
        if (i !== -1) Object.assign(state.accounts[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteAccount: (id) => {
      set(state => { state.accounts = state.accounts.filter(a => a.id !== id) })
      scheduleSave(get)
    },

    // ── Financials ─────────────────────────────────────────────────────

    addFinancial: (item) => {
      set(state => { state.financials.push({ ...item, id: generateId(), updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    updateFinancial: (id, updates) => {
      set(state => {
        const i = state.financials.findIndex(f => f.id === id)
        if (i !== -1) Object.assign(state.financials[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteFinancial: (id) => {
      set(state => { state.financials = state.financials.filter(f => f.id !== id) })
      scheduleSave(get)
    },

    // ── Tasks ──────────────────────────────────────────────────────────

    toggleTask: (id) => {
      set(state => {
        const i = state.tasks.findIndex(t => t.id === id)
        if (i !== -1) {
          state.tasks[i].isCompleted = !state.tasks[i].isCompleted
          state.tasks[i].completedAt = state.tasks[i].isCompleted ? new Date().toISOString() : undefined
        }
      })
      scheduleSave(get)
    },

    addTask: (task) => {
      set(state => { state.tasks.push({ ...task, id: generateId() }) })
      scheduleSave(get)
    },

    updateTask: (id, updates) => {
      set(state => {
        const i = state.tasks.findIndex(t => t.id === id)
        if (i !== -1) Object.assign(state.tasks[i], updates)
      })
      scheduleSave(get)
    },

    deleteTask: (id) => {
      set(state => { state.tasks = state.tasks.filter(t => t.id !== id) })
      scheduleSave(get)
    },

    // ── Properties ─────────────────────────────────────────────────────

    addProperty: (prop) => {
      set(state => { state.properties.push({ ...prop, id: generateId(), updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    updateProperty: (id, updates) => {
      set(state => {
        const i = state.properties.findIndex(p => p.id === id)
        if (i !== -1) Object.assign(state.properties[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteProperty: (id) => {
      set(state => { state.properties = state.properties.filter(p => p.id !== id) })
      scheduleSave(get)
    },

    // ── Employer ───────────────────────────────────────────────────────

    updateEmployer: (updates) => {
      set(state => { Object.assign(state.employer, updates, { updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    // ── Letters ────────────────────────────────────────────────────────

    addLetter: (letter) => {
      const now = new Date().toISOString()
      set(state => { state.letters.push({ ...letter, id: generateId(), createdAt: now, updatedAt: now }) })
      scheduleSave(get)
    },

    updateLetter: (id, updates) => {
      set(state => {
        const i = state.letters.findIndex(l => l.id === id)
        if (i !== -1) Object.assign(state.letters[i], updates, { updatedAt: new Date().toISOString() })
      })
      scheduleSave(get)
    },

    deleteLetter: (id) => {
      set(state => { state.letters = state.letters.filter(l => l.id !== id) })
      scheduleSave(get)
    },

    // ── End of Life ────────────────────────────────────────────────────

    updateEndOfLife: (updates) => {
      set(state => { Object.assign(state.endOfLife, updates, { updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },

    // ── Incapacitated ──────────────────────────────────────────────────

    updateIncapacitated: (updates) => {
      set(state => { Object.assign(state.incapacitated, updates, { updatedAt: new Date().toISOString() }) })
      scheduleSave(get)
    },
  }))
)

// Convenience selectors
export const useSettings = () => useStore(s => s.settings)
export const useContacts = () => useStore(s => s.contacts)
export const useDocuments = () => useStore(s => s.documents)
export const useAccounts = () => useStore(s => s.accounts)
export const useFinancials = () => useStore(s => s.financials)
export const useTasks = () => useStore(s => s.tasks)
export const useProperties = () => useStore(s => s.properties)
export const useEmployer = () => useStore(s => s.employer)
export const useLetters = () => useStore(s => s.letters)
export const useEndOfLife = () => useStore(s => s.endOfLife)
export const useIncapacitated = () => useStore(s => s.incapacitated)

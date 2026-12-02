import { z } from 'zod'
import {
  AppSettingsSchema, ContactSchema, DocumentSchema, AccountSchema, FinancialItemSchema,
  ChecklistTaskSchema, PropertySchema, EmployerSchema, LetterSchema, EndOfLifeSchema,
  IncapacitatedSchema,
} from '@/types'
import type { BackupData } from '@/lib/backup'

// Validation for backup files before anything on the device is replaced.
//
// Each section uses the app's own Zod schemas, so a restored backup has exactly
// the shape the app expects; missing optional fields get their defaults (older
// backups stay restorable). `.passthrough()` keeps fields the schemas don't
// list, such as the runtime `isCustom` flag on documents or fields added by a
// newer version of the app.

const SUPPORTED_MAJOR = 1

const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/

const StoredFileSchema = z.object({
  name: z.string(),
  type: z.string(),
  data: z.string().refine(s => s.length % 4 === 0 && BASE64.test(s), 'is not valid file data'),
})

const list = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  z.array(schema.passthrough()).superRefine((items, ctx) => {
    const seen = new Set<string>()
    items.forEach((item, i) => {
      const id = (item as { id?: string }).id
      if (id === undefined) return
      if (seen.has(id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i, 'id'], message: 'is used by more than one item' })
      seen.add(id)
    })
  })

const BackupSchema = z.object({
  version: z.string().refine(v => Number(v.split('.')[0]) <= SUPPORTED_MAJOR, {
    message: 'is from a newer version of the app — update the app, then try again',
  }),
  exportedAt: z.string().optional(),
  appName: z.string().optional(),
  data: z.object({
    settings: AppSettingsSchema.passthrough().optional(),
    contacts: list(ContactSchema).optional(),
    documents: list(DocumentSchema).optional(),
    accounts: list(AccountSchema).optional(),
    financials: list(FinancialItemSchema).optional(),
    tasks: list(ChecklistTaskSchema).optional(),
    properties: list(PropertySchema).optional(),
    employer: EmployerSchema.passthrough().optional(),
    letters: list(LetterSchema).optional(),
    endOfLife: EndOfLifeSchema.passthrough().optional(),
    incapacitated: IncapacitatedSchema.passthrough().optional(),
  }),
  files: z.record(StoredFileSchema).optional(),
})

const SECTION_NAMES: Record<string, string> = {
  settings: 'Settings', contacts: 'Contacts', documents: 'Documents', accounts: 'Accounts',
  financials: 'Money items', tasks: 'Checklist tasks', properties: 'Property', employer: 'Employer & Benefits',
  letters: 'Letters', endOfLife: 'End-of-life wishes', incapacitated: 'If incapacitated', files: 'Attached files',
}

export class InvalidBackupError extends Error {
  constructor(public problems: string[]) {
    super(problems[0] ?? 'This backup file is not valid.')
    this.name = 'InvalidBackupError'
  }
}

/** Turn a Zod issue into something a non-technical person can act on. */
function describe(issue: z.ZodIssue, raw: unknown): string {
  const path = issue.path
  if (path.length === 0) return 'This file is not an If I’m Gone backup.'
  if (path[0] === 'version') return `This backup ${issue.message}.`
  if (path[0] !== 'data' && path[0] !== 'files') return 'This file is not an If I’m Gone backup.'

  const [, section, index, ...rest] = path[0] === 'data' ? path : ['', 'files', path[1], ...path.slice(2)]
  if (section === undefined) return 'The backup has no data section.'
  const sectionName = SECTION_NAMES[String(section)] ?? String(section)
  let where = sectionName
  if (typeof index === 'number') {
    const item = (raw as { data?: Record<string, unknown[]> })?.data?.[String(section)]?.[index] as
      { name?: string; title?: string; label?: string } | undefined
    const name = item?.name ?? item?.title ?? item?.label
    where += `, item ${index + 1}${name ? ` (“${String(name).slice(0, 40)}”)` : ''}`
  } else if (index !== undefined) {
    const fileName = section === 'files'
      ? (raw as { files?: Record<string, { name?: unknown }> })?.files?.[String(index)]?.name
      : undefined
    where += typeof fileName === 'string' ? ` (“${fileName.slice(0, 40)}”)` : ` “${String(index)}”`
  }
  const field = rest.filter(p => typeof p === 'string').join('.')
  const message = issue.code === z.ZodIssueCode.invalid_enum_value
    ? `has an unrecognised value “${String(issue.received)}”`
    : issue.code === z.ZodIssueCode.invalid_type
    ? (issue.received === 'undefined' ? 'is missing' : `should be ${issue.expected}, not ${issue.received}`)
    : issue.message.charAt(0).toLowerCase() + issue.message.slice(1)
  return `${where}${field ? `: ${field}` : ''} ${message}.`
}

/**
 * Validate a decoded backup file. Returns the cleaned backup (defaults filled in,
 * attached files for documents that don't exist dropped) or throws
 * InvalidBackupError listing what's wrong.
 */
export function validateBackupData(raw: unknown): BackupData {
  const looksLikeBackup = !!raw && typeof raw === 'object' && 'version' in raw && 'data' in raw
  if (!looksLikeBackup) throw new InvalidBackupError(['This file is not an If I’m Gone backup.'])
  const result = BackupSchema.safeParse(raw)
  if (!result.success) {
    const problems = [...new Set(result.error.issues.map(i => describe(i, raw)))]
    throw new InvalidBackupError(problems)
  }
  const backup = result.data as unknown as BackupData
  if (backup.files && backup.data.documents) {
    const docIds = new Set(backup.data.documents.map(d => d.id))
    for (const id of Object.keys(backup.files)) if (!docIds.has(id)) delete backup.files[id]
  }
  return backup
}

/** Counts shown before restoring, so the person knows what they're about to load. */
export function summarizeBackup(backup: BackupData): string[] {
  const d = backup.data
  const n = (count: number | undefined, one: string, many = `${one}s`) =>
    count ? `${count} ${count === 1 ? one : many}` : null
  return [
    n(d.contacts?.length, 'contact'),
    n(d.accounts?.length, 'account'),
    n(d.documents?.filter(x => x.physicalLocation || x.digitalLocation || x.isLocated).length, 'document location'),
    n(Object.keys(backup.files ?? {}).length, 'attached file'),
    n(d.financials?.length, 'money item'),
    n(d.properties?.length, 'property item', 'property items'),
    n(d.letters?.length, 'letter'),
  ].filter((x): x is string => x !== null)
}

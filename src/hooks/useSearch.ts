import { useMemo } from 'react'
import { useStore } from '@/store'
import type {
  SearchResult, Contact, Document, Account, FinancialItem, Letter, ChecklistTask,
  Property, Employer, EndOfLife, Incapacitated,
} from '@/types'
import { allLearnEntries } from '@/data/glossary'
import { roleLabel, accountTypeLabel, documentCategoryLabel, phaseLabel } from '@/lib/utils'

// How search works
// - The query is split into words; a result must contain every word (in any order).
// - List items (contacts, accounts, properties, …) match on their combined fields and
//   produce one result each.
// - Single-form pages (employer, end-of-life wishes, if incapacitated) produce one
//   result per matching field, titled with the field's on-screen label — so a
//   search for "pension" lands on "Pension Plan Name: …".
// - Passwords are never searched or shown.

const MAX_RESULTS = 50

type Fields<T> = [keyof T & string, string][]

const contactFields: Fields<Contact> = [
  ['name', 'Name'], ['organization', 'Organization'], ['relationship', 'Relationship'], ['phone', 'Phone'],
  ['email', 'Email'], ['address', 'Address'], ['notes', 'Notes'],
]
const documentFields: Fields<Document> = [
  ['name', 'Name'], ['physicalLocation', 'Location'], ['digitalLocation', 'Digital location'],
  ['fileName', 'Attached file'], ['notes', 'Notes'],
]
const accountFields: Fields<Account> = [
  ['name', 'Name'], ['institution', 'Institution'], ['website', 'Website'], ['username', 'Username'],
  ['loginMethod', 'Login method'], ['passwordManagerEntry', 'Password manager entry'],
  ['recoveryInstructions', 'Recovery'], ['twoFactorMethod', 'Two-factor'], ['trustedDevice', 'Trusted device'],
  ['notes', 'Notes'],
  // `password` and `securityHint` deliberately excluded.
]
const financialFields: Fields<FinancialItem> = [
  ['name', 'Name'], ['institution', 'Institution'], ['subtype', 'Type'], ['autopaySource', 'Autopay from'],
  ['actionRequired', 'Action'], ['contactInfo', 'Contact'], ['accountNumber', 'Account number'], ['notes', 'Notes'],
]
const letterFields: Fields<Letter> = [['title', 'Title'], ['recipient', 'To'], ['content', 'Letter']]
const taskFields: Fields<ChecklistTask> = [['title', 'Title'], ['description', 'Details']]
const propertyFields: Fields<Property> = [
  ['name', 'Name'], ['address', 'Address'], ['lenderName', 'Lender'], ['lenderPhone', 'Lender phone'],
  ['lenderWebsite', 'Lender website'], ['accountNumber', 'Account number'], ['insuranceCompany', 'Insurance company'],
  ['insurancePolicyNumber', 'Policy number'], ['insurancePhone', 'Insurance phone'], ['hoaName', 'HOA'],
  ['hoaPhone', 'HOA phone'], ['titleLocation', 'Title location'], ['keyLocation', 'Keys'],
  ['safeLocation', 'Safe location'], ['maintenanceNotes', 'Maintenance'], ['notes', 'Notes'],
]

// Labels match the ones shown on each page.
const employerFields: Fields<Employer> = [
  ['employerName', 'Employer Name'], ['hrContactName', 'HR Contact Name'], ['hrPhone', 'HR Phone'],
  ['hrEmail', 'HR Email'], ['supervisorName', 'Supervisor Name'], ['supervisorPhone', 'Supervisor Phone'],
  ['employeeId', 'Employee ID'], ['lastDayWorked', 'Last Day Worked'], ['finalPaycheckInfo', 'Final Paycheck Information'],
  ['lifeInsurancePolicyNumber', 'Life Insurance Policy Number'], ['lifeInsurancePhone', 'Life Insurance Claims Phone'],
  ['pensionPlanName', 'Pension Plan Name'], ['pensionContactPhone', 'Pension Contact Phone'], ['pensionNotes', 'Pension Notes'],
  ['retirementAccountInfo', 'Retirement Account Info'], ['healthContinuationInfo', 'Health Continuation Info'],
  ['survivorBenefitsInfo', 'Survivor Benefits Details'], ['equipmentReturnInfo', 'Equipment Return Instructions'],
  ['additionalBenefits', 'Additional Benefits'], ['notes', 'Notes'],
]
const endOfLifeFields: Fields<EndOfLife> = [
  ['dispositionDetails', 'Arrangement details'], ['funeralHomePreference', 'Preferred funeral home'],
  ['prearrangementDetails', 'Pre-arrangement details'], ['memorialStyle', 'Service style and tone'],
  ['preferredChurch', 'Preferred church or venue'], ['churchWishes', 'Church wishes / service notes'],
  ['readingRequests', 'Scripture reading requests'], ['musicRequests', 'Music and hymns'],
  ['donationsInLieuOf', 'Donations in lieu of flowers'], ['obituaryNotes', 'What to say about your life'],
  ['sentimentalItems', 'Who gets what — and why'], ['peopleToNotify', 'Who should be told'],
  ['graveLocationPreference', 'Grave location'], ['additionalWishes', 'Final wishes and additional notes'],
]
const incapacitatedFields: Fields<Incapacitated> = [
  ['medicalFacility', 'Medical Facility / Hospital'], ['primaryDoctor', 'Primary Doctor'], ['doctorPhone', 'Doctor Phone'],
  ['diagnoses', 'Current Diagnoses / Conditions'], ['medications', 'Current Medications'], ['allergies', 'Allergies'],
  ['emergencyDirective', 'Advance Healthcare Directive / Living Will'], ['healthcareProxy', 'Healthcare Proxy / Agent'],
  ['healthcareProxyPhone', 'Proxy Phone'], ['powerOfAttorney', 'Power of Attorney (Financial)'],
  ['powerOfAttorneyPhone', 'POA Phone'], ['incomeContinuity', 'Income continuity'],
  ['billsContinuity', 'Bills and autopay status'], ['caregivingInstructions', 'Preferences and instructions for my care'],
  ['petsInstructions', 'Pets / household instructions'], ['appointments', 'Upcoming appointments / commitments'],
  ['additionalNotes', 'Anything else important'],
]

function normalize(s: string): string {
  // Lowercase and strip accents so "cafe" finds "café".
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** A short excerpt of `value` around the first matching word. */
function snippet(value: string, words: string[], width = 70): string {
  const flat = value.replace(/\s+/g, ' ').trim()
  const hay = normalize(flat)
  const at = Math.min(...words.map(w => hay.indexOf(w)).filter(i => i >= 0), Infinity)
  if (!Number.isFinite(at) || flat.length <= width) return flat.slice(0, width) + (flat.length > width ? '…' : '')
  let start = Math.max(0, at - 20)
  // Start on a word boundary so the excerpt doesn't begin mid-word.
  if (start > 0) {
    const space = flat.lastIndexOf(' ', start)
    start = space >= 0 && at - space <= 40 ? space + 1 : start
  }
  return (start > 0 ? '…' : '') + flat.slice(start, start + width) + (start + width < flat.length ? '…' : '')
}

interface ItemMatch { titleMatched: boolean; detail?: string }

/**
 * Does `item` contain every word across `fields` (+ `extra` text like a role label)?
 * Returns where it matched so the result can show the relevant field.
 */
function matchItem<T>(item: T, fields: Fields<T>, words: string[], extra: string[] = []): ItemMatch | null {
  const values = fields.map(([k]) => text(item[k]))
  const all = normalize([...values, ...extra].join(' \u0000 '))
  if (!words.every(w => all.includes(w))) return null
  const title = normalize(values[0])
  const titleMatched = words.every(w => title.includes(w))
  if (titleMatched) return { titleMatched }
  // Show the first non-title field that contains a query word.
  for (let i = 1; i < fields.length; i++) {
    const v = values[i]
    if (v && words.some(w => normalize(v).includes(w))) return { titleMatched, detail: `${fields[i][1]}: ${snippet(v, words)}` }
  }
  return { titleMatched }
}

/** One result per field of a single-form page whose label + value contain every word. */
function matchForm<T>(
  form: T, fields: Fields<T>, words: string[],
  make: (key: string, label: string, value: string) => SearchResult,
): SearchResult[] {
  const out: SearchResult[] = []
  for (const [key, label] of fields) {
    const value = text(form[key]).trim()
    if (!value) continue
    const hay = normalize(`${label} ${value}`)
    if (words.every(w => hay.includes(w))) out.push(make(key, label, value))
  }
  return out
}

export function useSearch(query: string): SearchResult[] {
  const contacts = useStore(s => s.contacts)
  const documents = useStore(s => s.documents)
  const accounts = useStore(s => s.accounts)
  const financials = useStore(s => s.financials)
  const letters = useStore(s => s.letters)
  const tasks = useStore(s => s.tasks)
  const properties = useStore(s => s.properties)
  const employer = useStore(s => s.employer)
  const endOfLife = useStore(s => s.endOfLife)
  const incapacitated = useStore(s => s.incapacitated)

  return useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean)
    if (words.join('').length < 2) return []

    const strong: SearchResult[] = []  // title matches — listed first
    const weak: SearchResult[] = []
    const push = (m: ItemMatch, r: Omit<SearchResult, 'subtitle'> & { subtitle: string }) => {
      const result = { ...r, subtitle: m.detail ?? r.subtitle }
      ;(m.titleMatched ? strong : weak).push(result)
    }

    contacts.forEach(c => {
      const m = matchItem(c, contactFields, words, [roleLabel(c.role)])
      if (m) push(m, { id: c.id, type: 'contact', title: c.name, subtitle: [roleLabel(c.role), c.phone || c.email].filter(Boolean).join(' — '), route: '/people' })
    })

    documents.forEach(d => {
      const m = matchItem(d, documentFields, words, [documentCategoryLabel(d.category)])
      if (m) push(m, { id: d.id, type: 'document', title: d.name, subtitle: `${documentCategoryLabel(d.category)} — ${d.physicalLocation || 'Location not set'}`, route: '/documents' })
    })

    accounts.forEach(a => {
      const m = matchItem(a, accountFields, words, [accountTypeLabel(a.type)])
      if (m) push(m, { id: a.id, type: 'account', title: a.name, subtitle: [accountTypeLabel(a.type), a.institution].filter(Boolean).join(' — '), route: '/accounts' })
    })

    financials.forEach(f => {
      const m = matchItem(f, financialFields, words, [f.type === 'income' ? 'income' : 'bill expense'])
      if (m) push(m, { id: f.id, type: 'financial', title: f.name, subtitle: [f.type === 'income' ? 'Income' : 'Bill', f.institution].filter(Boolean).join(' — '), route: '/money' })
    })

    properties.forEach(p => {
      const m = matchItem(p, propertyFields, words, [p.type])
      if (m) push(m, { id: p.id, type: 'property', title: p.name, subtitle: p.address || 'House & Property', route: '/property' })
    })

    letters.forEach(l => {
      const m = matchItem(l, letterFields, words)
      if (m) push(m, { id: l.id, type: 'letter', title: l.title, subtitle: `To: ${l.recipient || 'Unknown'}`, route: '/letters' })
    })

    const taskRoute = (phase: string) => phase === '24h' ? '/crisis' : phase === '7d' ? '/week' : '/timeline'
    tasks.forEach(t => {
      const m = matchItem(t, taskFields, words)
      if (m) push(m, { id: t.id, type: 'task', title: t.title, subtitle: phaseLabel(t.phase), route: taskRoute(t.phase) })
    })

    const form = (type: SearchResult['type'], route: string) => (key: string, label: string, value: string): SearchResult =>
      ({ id: key, type, title: label, subtitle: snippet(value, words), route })

    weak.push(
      ...matchForm(employer, employerFields, words, form('employer', '/employer')),
      ...matchForm(endOfLife, endOfLifeFields, words, form('wishes', '/wishes')),
      ...matchForm(incapacitated, incapacitatedFields, words, form('incapacitated', '/incapacitated')),
    )
    // Disposition is a choice, not free text.
    if (endOfLife.disposition !== 'not_specified') {
      const choice = endOfLife.disposition === 'cremation' ? 'Cremation' : 'Burial'
      if (words.every(w => normalize(`disposition preference ${choice}`).includes(w))) {
        weak.push({ id: 'disposition', type: 'wishes', title: 'Disposition preference', subtitle: choice, route: '/wishes' })
      }
    }

    // Reference articles on the Learn page come after the person's own information.
    const learn: SearchResult[] = []
    for (const e of allLearnEntries) {
      const hay = normalize(`${e.title} ${e.body}`)
      if (words.every(w => hay.includes(w))) {
        learn.push({ id: e.id, type: 'learn', title: e.title, subtitle: snippet(e.body, words), route: `/learn#${e.id}` })
      }
    }

    return [...strong, ...weak, ...learn].slice(0, MAX_RESULTS)
  }, [query, contacts, documents, accounts, financials, letters, tasks, properties, employer, endOfLife, incapacitated])
}

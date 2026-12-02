import { z } from 'zod'

// ─── Settings ────────────────────────────────────────────────────────────────

export const VerseMode = z.enum(['normal', 'fewer', 'hidden'])
export type VerseMode = z.infer<typeof VerseMode>

export const FontScale = z.enum(['normal', 'large', 'xlarge'])
export type FontScale = z.infer<typeof FontScale>

/** Facts for the printable "How to open this" card. Locations only — never the passcode itself. */
export const AccessInfoSchema = z.object({
  appUrl: z.string().default(''),
  device: z.string().default(''),
  passcodeLocation: z.string().default(''),
  backupLocation: z.string().default(''),
  backupPasswordLocation: z.string().default(''),
  helperName: z.string().default(''),
  helperPhone: z.string().default(''),
  extraNotes: z.string().default(''),
  lastPrintedAt: z.string().optional(),
})
export type AccessInfo = z.infer<typeof AccessInfoSchema>

export const AppSettingsSchema = z.object({
  appName: z.string().default('If I\'m Gone'),
  ownerName: z.string().default('Paul'),
  spouseName: z.string().default(''),
  verseMode: VerseMode.default('normal'),
  darkMode: z.boolean().default(false),
  highContrast: z.boolean().default(false),
  fontScale: FontScale.default('normal'),
  paulMode: z.boolean().default(false),
  lastMaintenanceDate: z.string().optional(),
  lastBackupAt: z.string().optional(),
  maintenanceReminderDays: z.number().default(30),
  setupComplete: z.boolean().default(false),
  access: AccessInfoSchema.default({}),
})
export type AppSettings = z.infer<typeof AppSettingsSchema>

// ─── Contacts ────────────────────────────────────────────────────────────────

export const ContactRole = z.enum([
  'family', 'friend', 'attorney', 'accountant', 'executor',
  'coworker', 'neighbor', 'church', 'pastor', 'financial_advisor',
  'doctor', 'insurance', 'other',
])
export type ContactRole = z.infer<typeof ContactRole>

export const HelpType = z.enum([
  'crisis', 'emotional', 'finances', 'transportation', 'practical',
  'legal', 'medical', 'spiritual',
])
export type HelpType = z.infer<typeof HelpType>

export const ContactSchema = z.object({
  id: z.string(),
  name: z.string(),
  relationship: z.string().default(''),
  phone: z.string().default(''),
  email: z.string().default(''),
  address: z.string().default(''),
  role: ContactRole.default('other'),
  helpTypes: z.array(HelpType).default([]),
  notes: z.string().default(''),
  isBestInCrisis: z.boolean().default(false),
  priority: z.number().default(5),
  organization: z.string().default(''),
  updatedAt: z.string(),
})
export type Contact = z.infer<typeof ContactSchema>

// ─── Documents ───────────────────────────────────────────────────────────────

export const DocumentCategory = z.enum([
  'identity', 'legal', 'financial', 'insurance', 'property',
  'medical', 'tax', 'employment', 'military', 'other',
])
export type DocumentCategory = z.infer<typeof DocumentCategory>

export const DocumentSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: DocumentCategory.default('other'),
  physicalLocation: z.string().default(''),
  digitalLocation: z.string().default(''),
  fileName: z.string().optional(),
  fileData: z.string().optional(),
  fileType: z.string().optional(),
  notes: z.string().default(''),
  isLocated: z.boolean().default(false),
  isOriginalFound: z.boolean().default(false),
  importance: z.enum(['critical', 'important', 'helpful']).default('important'),
  updatedAt: z.string(),
})
export type Document = z.infer<typeof DocumentSchema>

// ─── Account Access ──────────────────────────────────────────────────────────

export const AccountType = z.enum([
  'bank', 'investment', 'retirement', 'email', 'apple_id', 'google',
  'phone_carrier', 'utility', 'mortgage_portal', 'insurance_portal',
  'government', 'domain', 'hosting', 'social_media', 'subscription',
  'password_manager', 'other',
])
export type AccountType = z.infer<typeof AccountType>

export const AccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: AccountType.default('other'),
  institution: z.string().default(''),
  website: z.string().default(''),
  appDeepLink: z.string().default(''),
  username: z.string().default(''),
  password: z.string().default(''),
  loginMethod: z.string().default(''),
  passwordManagerEntry: z.string().default(''),
  recoveryInstructions: z.string().default(''),
  securityHint: z.string().default(''),
  trustedDevice: z.string().default(''),
  twoFactorMethod: z.string().default(''),
  notes: z.string().default(''),
  lastVerified: z.string().optional(),
  updatedAt: z.string(),
})
export type Account = z.infer<typeof AccountSchema>

// ─── Financials ───────────────────────────────────────────────────────────────

export const FinancialItemType = z.enum(['income', 'expense'])
export type FinancialItemType = z.infer<typeof FinancialItemType>

export const Frequency = z.enum(['weekly', 'biweekly', 'monthly', 'quarterly', 'annual', 'one_time'])
export type Frequency = z.infer<typeof Frequency>

export const FinancialPriority = z.enum(['critical', 'high', 'medium', 'low'])
export type FinancialPriority = z.infer<typeof FinancialPriority>

export const FinancialItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: FinancialItemType,
  subtype: z.string().default(''),
  institution: z.string().default(''),
  amount: z.number().default(0),
  frequency: Frequency.default('monthly'),
  dueDay: z.number().optional(),
  isAutopay: z.boolean().default(false),
  autopaySource: z.string().default(''),
  priority: FinancialPriority.default('medium'),
  canWait: z.boolean().default(false),
  actionRequired: z.string().default(''),
  contactInfo: z.string().default(''),
  notes: z.string().default(''),
  accountNumber: z.string().default(''),
  updatedAt: z.string(),
})
export type FinancialItem = z.infer<typeof FinancialItemSchema>

// ─── Checklist Tasks ─────────────────────────────────────────────────────────

export const TaskPhase = z.enum(['24h', '7d', '30d', '90d', 'later'])
export type TaskPhase = z.infer<typeof TaskPhase>

export const ChecklistTaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  phase: TaskPhase,
  category: z.string().default(''),
  isCompleted: z.boolean().default(false),
  completedAt: z.string().optional(),
  isUrgent: z.boolean().default(false),
  notes: z.string().default(''),
  actionLink: z.string().optional(),
  isCustom: z.boolean().default(false),
})
export type ChecklistTask = z.infer<typeof ChecklistTaskSchema>

// ─── Property ─────────────────────────────────────────────────────────────────

export const PropertyType = z.enum(['home', 'vehicle', 'rental', 'land', 'other'])
export type PropertyType = z.infer<typeof PropertyType>

export const PropertySchema = z.object({
  id: z.string(),
  type: PropertyType.default('home'),
  name: z.string(),
  address: z.string().default(''),
  estimatedValue: z.number().optional(),
  mortgageBalance: z.number().optional(),
  monthlyPayment: z.number().optional(),
  lenderName: z.string().default(''),
  lenderPhone: z.string().default(''),
  lenderWebsite: z.string().default(''),
  accountNumber: z.string().default(''),
  insuranceCompany: z.string().default(''),
  insurancePolicyNumber: z.string().default(''),
  insurancePhone: z.string().default(''),
  insuranceAmount: z.number().optional(),
  hoaName: z.string().default(''),
  hoaFee: z.number().optional(),
  hoaPhone: z.string().default(''),
  titleLocation: z.string().default(''),
  keyLocation: z.string().default(''),
  safeLocation: z.string().default(''),
  maintenanceNotes: z.string().default(''),
  notes: z.string().default(''),
  updatedAt: z.string(),
})
export type Property = z.infer<typeof PropertySchema>

// ─── Employer / Benefits ─────────────────────────────────────────────────────

export const EmployerSchema = z.object({
  employerName: z.string().default('Federal Reserve Bank of Richmond'),
  hrPhone: z.string().default(''),
  hrEmail: z.string().default(''),
  hrContactName: z.string().default(''),
  supervisorName: z.string().default(''),
  supervisorPhone: z.string().default(''),
  employeeId: z.string().default(''),
  lastDayWorked: z.string().default(''),
  finalPaycheckInfo: z.string().default(''),
  ptoBalanceHours: z.number().optional(),
  pensionPlanName: z.string().default(''),
  pensionContactPhone: z.string().default(''),
  pensionNotes: z.string().default(''),
  lifeInsurancePolicyNumber: z.string().default(''),
  lifeInsuranceAmount: z.number().optional(),
  lifeInsurancePhone: z.string().default(''),
  healthContinuationInfo: z.string().default(''),
  survivorBenefitsInfo: z.string().default(''),
  retirementAccountInfo: z.string().default(''),
  equipmentReturnInfo: z.string().default(''),
  additionalBenefits: z.string().default(''),
  notes: z.string().default(''),
  updatedAt: z.string(),
})
export type Employer = z.infer<typeof EmployerSchema>

// ─── Letters & Legacy ────────────────────────────────────────────────────────

export const LetterCategory = z.enum([
  'wife', 'children', 'anniversary', 'blessing',
  'values', 'instructions', 'apology', 'gratitude', 'other',
])
export type LetterCategory = z.infer<typeof LetterCategory>

export const LetterSchema = z.object({
  id: z.string(),
  title: z.string(),
  recipient: z.string().default(''),
  category: LetterCategory.default('wife'),
  content: z.string().default(''),
  videoFileName: z.string().optional(),
  videoData: z.string().optional(),
  isPinned: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type Letter = z.infer<typeof LetterSchema>

// ─── End of Life Wishes ──────────────────────────────────────────────────────

export const EndOfLifeSchema = z.object({
  disposition: z.enum(['cremation', 'burial', 'not_specified']).default('not_specified'),
  dispositionDetails: z.string().default(''),
  memorialStyle: z.string().default(''),
  churchWishes: z.string().default(''),
  preferredChurch: z.string().default(''),
  musicRequests: z.string().default(''),
  readingRequests: z.string().default(''),
  donationsInLieuOf: z.string().default(''),
  obituaryNotes: z.string().default(''),
  sentimentalItems: z.string().default(''),
  peopleToNotify: z.string().default(''),
  funeralHomePreference: z.string().default(''),
  graveLocationPreference: z.string().default(''),
  prearrangementsExist: z.boolean().default(false),
  prearrangementDetails: z.string().default(''),
  additionalWishes: z.string().default(''),
  updatedAt: z.string(),
})
export type EndOfLife = z.infer<typeof EndOfLifeSchema>

// ─── Incapacitated Mode ──────────────────────────────────────────────────────

export const IncapacitatedSchema = z.object({
  medicalFacility: z.string().default(''),
  primaryDoctor: z.string().default(''),
  doctorPhone: z.string().default(''),
  diagnoses: z.string().default(''),
  medications: z.string().default(''),
  allergies: z.string().default(''),
  emergencyDirective: z.string().default(''),
  healthcareProxy: z.string().default(''),
  healthcareProxyPhone: z.string().default(''),
  powerOfAttorney: z.string().default(''),
  powerOfAttorneyPhone: z.string().default(''),
  incomeContinuity: z.string().default(''),
  billsContinuity: z.string().default(''),
  caregivingInstructions: z.string().default(''),
  petsInstructions: z.string().default(''),
  appointments: z.string().default(''),
  additionalNotes: z.string().default(''),
  updatedAt: z.string(),
})
export type Incapacitated = z.infer<typeof IncapacitatedSchema>

// ─── Bible Verse ─────────────────────────────────────────────────────────────

export type VerseTheme =
  | 'peace' | 'grief' | 'strength' | 'fear' | 'hope'
  | 'wisdom' | 'endurance' | 'love' | 'presence' | 'comfort'

export interface BibleVerse {
  text: string
  reference: string
  theme: VerseTheme
  context?: string
}

// ─── App State ────────────────────────────────────────────────────────────────

export interface AppState {
  settings: AppSettings
  contacts: Contact[]
  documents: Document[]
  accounts: Account[]
  financials: FinancialItem[]
  tasks: ChecklistTask[]
  properties: Property[]
  employer: Employer
  letters: Letter[]
  endOfLife: EndOfLife
  incapacitated: Incapacitated
  isLoaded: boolean
  isSaving: boolean
  lastSaved: string | null
}

// ─── Search Result ────────────────────────────────────────────────────────────

export interface SearchResult {
  id: string
  type: 'contact' | 'document' | 'account' | 'financial' | 'letter' | 'task'
    | 'property' | 'employer' | 'wishes' | 'incapacitated' | 'learn'
  title: string
  subtitle: string
  route: string
}

// ─── Overwhelm Route ──────────────────────────────────────────────────────────

export type OverwhelmNeed =
  | 'money' | 'people' | 'funeral' | 'documents'
  | 'house' | 'scared' | 'help_now' | 'next_step'

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

export function formatDate(iso: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function formatDateShort(iso: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime()
  const days = Math.floor(ms / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`
  if (days < 365) return `${Math.floor(days / 30)} months ago`
  return `${Math.floor(days / 365)} years ago`
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str
  return `${str.slice(0, max)}…`
}

export function completionPercent(items: { isCompleted?: boolean; isLocated?: boolean }[], field: 'isCompleted' | 'isLocated' = 'isCompleted'): number {
  if (items.length === 0) return 0
  const done = items.filter(i => i[field]).length
  return Math.round((done / items.length) * 100)
}

export function frequencyLabel(freq: string): string {
  const labels: Record<string, string> = {
    weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly',
    quarterly: 'Quarterly', annual: 'Annual', one_time: 'One-time',
  }
  return labels[freq] ?? freq
}

export function roleLabel(role: string): string {
  const labels: Record<string, string> = {
    family: 'Family', friend: 'Friend', attorney: 'Attorney',
    accountant: 'Accountant', executor: 'Executor', coworker: 'Coworker',
    neighbor: 'Neighbor', church: 'Church', pastor: 'Pastor',
    financial_advisor: 'Financial Advisor', doctor: 'Doctor',
    insurance: 'Insurance', other: 'Other',
  }
  return labels[role] ?? role
}

export function accountTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    bank: 'Bank Account', investment: 'Investment Account', retirement: 'Retirement Account',
    email: 'Email Account', apple_id: 'Apple ID', google: 'Google Account',
    phone_carrier: 'Phone Carrier', utility: 'Utility Portal', mortgage_portal: 'Mortgage Portal',
    insurance_portal: 'Insurance Portal', government: 'Government Account',
    domain: 'Domain / Website', hosting: 'Hosting Service', social_media: 'Social Media',
    subscription: 'Subscription Service', password_manager: 'Password Manager', other: 'Other',
  }
  return labels[type] ?? type
}

export function documentCategoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    identity: 'Identity', legal: 'Legal', financial: 'Financial',
    insurance: 'Insurance', property: 'Property', medical: 'Medical',
    tax: 'Tax', employment: 'Employment', military: 'Military', other: 'Other',
  }
  return labels[cat] ?? cat
}

export function phaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    '24h': 'First 24 Hours', '7d': 'First 7 Days',
    '30d': 'First 30 Days', '90d': 'First 90 Days', later: 'Later',
  }
  return labels[phase] ?? phase
}

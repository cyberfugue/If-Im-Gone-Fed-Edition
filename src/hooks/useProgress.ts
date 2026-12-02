import { useMemo } from 'react'
import { useStore } from '@/store'

export interface ProgressInfo {
  overall: number
  contacts: number
  documents: number
  accounts: number
  financials: number
  employer: number
  endOfLife: number
  letters: number
  missingCritical: string[]
}

export function useProgress(): ProgressInfo {
  const contacts = useStore(s => s.contacts)
  const documents = useStore(s => s.documents)
  const accounts = useStore(s => s.accounts)
  const financials = useStore(s => s.financials)
  const employer = useStore(s => s.employer)
  const endOfLife = useStore(s => s.endOfLife)
  const letters = useStore(s => s.letters)

  return useMemo(() => {
    const contactsScore = Math.min(contacts.length / 5, 1) * 100

    const docTotal = documents.length
    const docLocated = documents.filter(d => d.isLocated).length
    const documentsScore = docTotal > 0 ? (docLocated / docTotal) * 100 : 0

    const accTotal = accounts.length
    const accFilled = accounts.filter(a => a.institution || a.loginMethod || a.recoveryInstructions).length
    const accountsScore = accTotal > 0 ? (accFilled / accTotal) * 100 : 0

    const finTotal = financials.length
    const finFilled = financials.filter(f => f.amount > 0 || f.institution).length
    const financialsScore = finTotal > 0 ? (finFilled / finTotal) * 100 : 0

    const empFields = [employer.hrPhone, employer.hrEmail, employer.lifeInsurancePolicyNumber, employer.pensionPlanName]
    const employerScore = (empFields.filter(Boolean).length / empFields.length) * 100

    const eolFields = [endOfLife.disposition !== 'not_specified', endOfLife.memorialStyle, endOfLife.churchWishes]
    const endOfLifeScore = (eolFields.filter(Boolean).length / eolFields.length) * 100

    const lettersScore = Math.min(letters.length / 3, 1) * 100

    const overall = Math.round(
      contactsScore * 0.15 + documentsScore * 0.2 + accountsScore * 0.15 +
      financialsScore * 0.15 + employerScore * 0.15 + endOfLifeScore * 0.1 + lettersScore * 0.1
    )

    const missingCritical: string[] = []
    if (contacts.filter(c => c.isBestInCrisis).length === 0) missingCritical.push('No crisis contacts set')
    const critDocs = documents.filter(d => d.importance === 'critical' && !d.isLocated)
    if (critDocs.length > 0) missingCritical.push(`${critDocs.length} critical document location${critDocs.length > 1 ? 's' : ''} unknown`)
    if (!employer.hrPhone) missingCritical.push('Employer HR phone not set')
    if (!employer.lifeInsurancePolicyNumber) missingCritical.push('Life insurance policy number missing')
    if (accounts.filter(a => a.type === 'password_manager').length === 0) missingCritical.push('No password manager account documented')

    return {
      overall,
      contacts: Math.round(contactsScore),
      documents: Math.round(documentsScore),
      accounts: Math.round(accountsScore),
      financials: Math.round(financialsScore),
      employer: Math.round(employerScore),
      endOfLife: Math.round(endOfLifeScore),
      letters: Math.round(lettersScore),
      missingCritical,
    }
  }, [contacts, documents, accounts, financials, employer, endOfLife, letters])
}

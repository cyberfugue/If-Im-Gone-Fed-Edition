import { jsPDF } from 'jspdf'
import type { AppState } from '@/types'
import { saveFile } from '@/lib/files'

function addHeader(doc: jsPDF, title: string, subtitle?: string) {
  doc.setFillColor(120, 113, 108)
  doc.rect(0, 0, 220, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(title, 14, 12)
  if (subtitle) {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(subtitle, 14, 20)
  }
  doc.setTextColor(40, 40, 40)
  return 36
}

function addSection(doc: jsPDF, title: string, y: number): number {
  if (y > 260) { doc.addPage(); y = 20 }
  doc.setFillColor(245, 240, 235)
  doc.rect(10, y - 4, 190, 10, 'F')
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(92, 70, 57)
  doc.text(title.toUpperCase(), 14, y + 3)
  doc.setTextColor(40, 40, 40)
  doc.setFont('helvetica', 'normal')
  return y + 14
}

function addField(doc: jsPDF, label: string, value: string, y: number): number {
  if (y > 270) { doc.addPage(); y = 20 }
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(100, 90, 80)
  doc.text(label, 14, y)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(40, 40, 40)
  const lines = doc.splitTextToSize(value || '—', 160)
  doc.text(lines, 14, y + 5)
  return y + 6 + (lines.length * 4)
}

function addBullet(doc: jsPDF, text: string, y: number): number {
  if (y > 270) { doc.addPage(); y = 20 }
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(40, 40, 40)
  const lines = doc.splitTextToSize(`• ${text}`, 175)
  doc.text(lines, 16, y)
  return y + lines.length * 5 + 2
}

function addPageFooter(doc: jsPDF, pageNum: number, appName: string) {
  const total = doc.getNumberOfPages()
  doc.setFontSize(8)
  doc.setTextColor(150, 140, 130)
  doc.text(`${appName} — Private & Confidential`, 14, 290)
  doc.text(`Page ${pageNum} of ${total}`, 185, 290, { align: 'right' })
}

export async function generateEmergencyCard(state: AppState): Promise<boolean> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const { settings, contacts, documents, accounts, financials } = state
  const name = settings.spouseName || 'my spouse'
  let y = addHeader(doc, `${settings.appName}`, `Emergency Reference — For ${name}`)

  y = addSection(doc, 'First People to Call', y)
  const crisisContacts = contacts.filter(c => c.isBestInCrisis).slice(0, 6)
  if (crisisContacts.length === 0) {
    y = addBullet(doc, 'No crisis contacts listed yet — add them in the People section.', y)
  } else {
    for (const c of crisisContacts) {
      y = addField(doc, `${c.name} (${c.relationship || c.role})`, c.phone || c.email || 'No contact info listed', y)
    }
  }

  y = addSection(doc, 'Critical Documents — Where to Find Them', y)
  const critDocs = documents.filter(d => d.importance === 'critical').slice(0, 8)
  for (const d of critDocs) {
    y = addField(doc, d.name, d.physicalLocation || d.digitalLocation || 'Location not yet filled in', y)
  }

  y = addSection(doc, 'Access the Password Manager', y)
  const pm = accounts.find(a => a.type === 'password_manager')
  if (pm) {
    y = addField(doc, pm.name, pm.recoveryInstructions || pm.securityHint || 'See Account Access section in the app', y)
  } else {
    y = addBullet(doc, 'Add password manager details in the Account Access section.', y)
  }

  y = addSection(doc, 'Most Critical Bills (Do Not Miss)', y)
  const critical = financials.filter(f => f.type === 'expense' && f.priority === 'critical').slice(0, 6)
  for (const f of critical) {
    y = addField(doc, f.name, `${f.actionRequired || 'Keep current'}${f.isAutopay ? ' (Autopay)' : ''}`, y)
  }

  y = addSection(doc, 'Income Sources', y)
  const income = financials.filter(f => f.type === 'income').slice(0, 5)
  for (const f of income) {
    y = addField(doc, f.name, f.actionRequired || f.contactInfo || 'See Money section in app', y)
  }

  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    addPageFooter(doc, i, settings.appName)
  }

  return saveFile(doc.output('blob'), `${settings.appName.replace(/\s+/g, '-')}-emergency-reference.pdf`)
}

export async function generateFullBinder(state: AppState): Promise<boolean> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const { settings, contacts, documents, accounts, financials, properties, employer, endOfLife } = state
  const name = settings.spouseName || 'my spouse'

  let y = addHeader(doc, settings.appName, `Complete Continuity Binder — Prepared with love for ${name}`)
  doc.setFontSize(10)
  doc.setTextColor(100, 90, 80)
  doc.text([
    'This document contains private and sensitive information.',
    'Keep it secure. Update it regularly.',
    `Generated: ${new Date().toLocaleDateString()}`,
  ], 14, y)
  y += 22

  // Contacts
  doc.addPage()
  y = addHeader(doc, 'People Who Can Help', 'Important contacts and who to call for what')
  for (const c of contacts.slice(0, 20)) {
    y = addSection(doc, c.name, y)
    y = addField(doc, 'Role', `${c.role.replace('_', ' ')} — ${c.relationship}`, y)
    if (c.phone) y = addField(doc, 'Phone', c.phone, y)
    if (c.email) y = addField(doc, 'Email', c.email, y)
    if (c.notes) y = addField(doc, 'Notes', c.notes, y)
    if (c.isBestInCrisis) {
      doc.setFontSize(9)
      doc.setTextColor(180, 50, 50)
      doc.text('★ Best to call in a crisis', 14, y)
      doc.setTextColor(40, 40, 40)
      y += 6
    }
  }

  // Documents
  doc.addPage()
  y = addHeader(doc, 'Important Documents', 'Where to find everything')
  for (const d of documents) {
    if (y > 250) { doc.addPage(); y = 20 }
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(d.name, 14, y)
    y += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    if (d.physicalLocation) y = addField(doc, 'Physical location', d.physicalLocation, y)
    if (d.digitalLocation) y = addField(doc, 'Digital location', d.digitalLocation, y)
    if (d.notes) y = addField(doc, 'Notes', d.notes, y)
    doc.setTextColor(d.isLocated ? 50 : 180, d.isLocated ? 120 : 50, d.isLocated ? 50 : 50)
    doc.text(d.isLocated ? '✓ Location confirmed' : '⚠ Location not yet confirmed', 14, y)
    doc.setTextColor(40, 40, 40)
    y += 8
  }

  // Financials
  doc.addPage()
  y = addHeader(doc, 'Money & Finances', 'Income, expenses, and what to do')
  y = addSection(doc, 'Income Sources', y)
  for (const f of financials.filter(f => f.type === 'income')) {
    y = addField(doc, f.name, `${f.amount > 0 ? `$${f.amount.toLocaleString()}/${f.frequency}` : 'Amount TBD'} — ${f.actionRequired || 'See notes'}`, y)
  }
  y = addSection(doc, 'Critical Expenses', y)
  for (const f of financials.filter(f => f.type === 'expense' && f.priority === 'critical')) {
    y = addField(doc, f.name, `$${f.amount > 0 ? f.amount.toLocaleString() : '?'}/${f.frequency} ${f.isAutopay ? '(Autopay — confirm continues)' : '(Manual payment needed)'}`, y)
  }

  // Employer
  doc.addPage()
  y = addHeader(doc, 'Employer & Benefits', employer.employerName)
  y = addField(doc, 'HR Contact', `${employer.hrContactName} — ${employer.hrPhone} — ${employer.hrEmail}`, y)
  y = addField(doc, 'Supervisor', `${employer.supervisorName} — ${employer.supervisorPhone}`, y)
  y = addField(doc, 'Life Insurance', `Policy #${employer.lifeInsurancePolicyNumber} — ${employer.lifeInsurancePhone}`, y)
  y = addField(doc, 'Pension', employer.pensionNotes || employer.pensionPlanName || 'See employer HR', y)
  y = addField(doc, 'Survivor Benefits', employer.survivorBenefitsInfo || 'Contact HR immediately', y)
  y = addField(doc, 'Health Continuation', employer.healthContinuationInfo || 'Ask HR about COBRA options', y)

  // Properties
  if (properties.length > 0) {
    doc.addPage()
    y = addHeader(doc, 'House & Property', 'Home, vehicles, and other property')
    for (const p of properties) {
      y = addSection(doc, p.name, y)
      if (p.address) y = addField(doc, 'Address', p.address, y)
      if (p.lenderName) y = addField(doc, 'Mortgage Lender', `${p.lenderName} — ${p.lenderPhone}`, y)
      if (p.monthlyPayment) y = addField(doc, 'Monthly Payment', `$${p.monthlyPayment.toLocaleString()}`, y)
      if (p.insuranceCompany) y = addField(doc, 'Insurance', `${p.insuranceCompany} — ${p.insurancePhone}`, y)
      if (p.keyLocation) y = addField(doc, 'Keys Located', p.keyLocation, y)
    }
  }

  // End of Life
  doc.addPage()
  y = addHeader(doc, 'Final Wishes', 'What I want you to know')
  y = addField(doc, 'Arrangements', endOfLife.disposition !== 'not_specified' ? endOfLife.disposition : 'Not specified', y)
  if (endOfLife.memorialStyle) y = addField(doc, 'Memorial Style', endOfLife.memorialStyle, y)
  if (endOfLife.churchWishes) y = addField(doc, 'Church / Service Wishes', endOfLife.churchWishes, y)
  if (endOfLife.musicRequests) y = addField(doc, 'Music', endOfLife.musicRequests, y)
  if (endOfLife.donationsInLieuOf) y = addField(doc, 'Donations In Lieu Of Flowers', endOfLife.donationsInLieuOf, y)
  if (endOfLife.obituaryNotes) y = addField(doc, 'Obituary Notes', endOfLife.obituaryNotes, y)
  if (endOfLife.sentimentalItems) y = addField(doc, 'Sentimental Items', endOfLife.sentimentalItems, y)
  if (endOfLife.additionalWishes) y = addField(doc, 'Additional Wishes', endOfLife.additionalWishes, y)

  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    addPageFooter(doc, i, settings.appName)
  }

  return saveFile(doc.output('blob'), `${settings.appName.replace(/\s+/g, '-')}-full-binder.pdf`)
}

export async function generateLetter(title: string, content: string, recipient: string, appName: string): Promise<boolean> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let y = addHeader(doc, title, `To: ${recipient}`)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'italic')
  doc.setTextColor(100, 90, 80)
  doc.text(`Written with love,`, 14, y)
  y += 8
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(40, 40, 40)
  doc.setFontSize(11)
  const lines = doc.splitTextToSize(content, 182)
  for (const line of lines) {
    if (y > 270) { doc.addPage(); y = 20 }
    doc.text(line, 14, y)
    y += 6
  }
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    addPageFooter(doc, i, appName)
  }
  return saveFile(doc.output('blob'), `${title.replace(/\s+/g, '-').toLowerCase()}.pdf`)
}

// ─── "How to open this" card ─────────────────────────────────────────────────
// A one-page, large-print instruction sheet for the family, meant to be kept
// with the will. It says WHERE the passcode and backup are kept, never the
// passcode itself.

export interface AccessCardOptions {
  /** Whether a passcode currently protects the app. */
  passcodeEnabled: boolean
  /** Fallback when no address has been typed in (the current site). */
  defaultUrl: string
  /** Made from the iOS app: the app itself is the way in; a web address is optional. */
  nativeApp?: boolean
}

export async function generateAccessCard(state: AppState, opts: AccessCardOptions): Promise<boolean> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const { settings, contacts } = state
  const a = settings.access
  const appName = settings.appName || "If I'm Gone"
  const owner = settings.ownerName || 'Your loved one'
  const forName = settings.spouseName ? `For ${settings.spouseName}` : 'For my family'
  const url = (a.appUrl || opts.defaultUrl).replace(/\/$/, '')
  const blank = '(not filled in — ask the person who set this up)'

  let y = addHeader(doc, `How to open ${appName}`, `${forName} — prepared by ${owner}, ${new Date().toLocaleDateString()}`)

  const room = (needed = 12) => { if (y + needed > 270) { doc.addPage(); y = 20 } }
  const para = (text: string, size = 11, color: [number, number, number] = [40, 40, 40]) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text, 180)
    room(lines.length * size * 0.45)
    doc.text(lines, 14, y)
    y += lines.length * size * 0.45 + 3
  }
  const step = (n: number, title: string) => {
    room(24)
    y += 2
    doc.setFillColor(120, 113, 108)
    doc.circle(18, y - 1.5, 4, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(String(n), 18, y + 0.3, { align: 'center' })
    doc.setTextColor(60, 50, 45)
    doc.setFontSize(14)
    doc.text(title, 26, y)
    y += 8
  }
  const fact = (label: string, value: string) => {
    room(14)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(100, 90, 80)
    doc.text(label, 26, y)
    y += 5.5
    doc.setFont('helvetica', value ? 'bold' : 'italic')
    doc.setFontSize(value ? 12 : 10)
    doc.setTextColor(value ? 30 : 140, value ? 30 : 130, value ? 30 : 120)
    const lines = doc.splitTextToSize(value || blank, 165)
    doc.text(lines, 26, y)
    y += lines.length * 5.5 + 3
  }
  const indent = (text: string) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(40, 40, 40)
    const lines = doc.splitTextToSize(text, 165)
    room(lines.length * 5)
    doc.text(lines, 26, y)
    y += lines.length * 5 + 2
  }

  para(`${owner} kept the important information you will need in an app called “${appName}”: who to call, money and bills, accounts, where documents are, and personal wishes and letters. Here is how to open it. Take your time.`)

  step(1, 'Open the app')
  if (opts.nativeApp) {
    indent(`On ${a.device || 'the iPhone'}, tap the ${appName} app (a white dove icon).`)
  } else if (a.device) {
    indent(`On ${a.device}, tap the ${appName} icon (a white dove) on the Home Screen.`)
  }
  if (url) {
    indent(opts.nativeApp || a.device
      ? 'Or, on any phone, tablet or computer, open a web browser and go to:'
      : 'On any phone, tablet or computer, open a web browser and go to:')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(30, 30, 30)
    doc.text(url, 26, y + 2)
    y += 10
  }

  step(2, opts.passcodeEnabled ? 'Enter the passcode' : 'No passcode is needed')
  if (opts.passcodeEnabled) {
    indent('The app will ask for a passcode before it shows anything.')
    fact('The passcode is kept:', a.passcodeLocation)
  } else {
    indent(`When this sheet was printed, ${appName} did not ask for a passcode.`)
    if (a.passcodeLocation) fact('If it asks for one, the passcode is kept:', a.passcodeLocation)
  }

  step(3, 'If the app is empty, or the device is lost or broken')
  indent(opts.nativeApp
    ? `Everything can be restored from a backup file. Install ${appName} on another iPhone (the person who set it up can help)${url ? ', or open the address above on any device' : ''}, then choose Settings, “Import Backup”, and pick the backup file.`
    : `Everything can be restored from a backup file. Open the address above on any device, choose Settings, then “Import Backup”, and pick the backup file.`)
  fact('The backup file is kept:', a.backupLocation)
  fact('The backup’s password is kept:', a.backupPasswordLocation || (a.passcodeLocation ? `Probably the same place as the passcode: ${a.passcodeLocation}` : ''))

  step(4, 'If you would like help')
  const crisis = contacts.find(c => c.isBestInCrisis && c.phone)
  const helper = a.helperName
    ? `${a.helperName}${a.helperPhone ? ` — ${a.helperPhone}` : ''}`
    : crisis ? `${crisis.name} — ${crisis.phone}` : ''
  indent('You do not have to do this alone. Someone you trust can sit with you while you open it.')
  if (helper) fact('Call:', helper)

  if (a.extraNotes) {
    y += 2
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(60, 50, 45)
    doc.text('Also', 14, y)
    y += 6
    para(a.extraNotes)
  }

  // Footer
  doc.setDrawColor(220, 212, 204)
  doc.line(14, 276, 196, 276)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(120, 110, 100)
  doc.text(doc.splitTextToSize(
    'Keep this sheet with the will and other important papers. If the passcode, backup or their hiding places change, print a new copy and destroy this one.',
    182), 14, 282)

  return saveFile(doc.output('blob'), `${appName.replace(/[^\w]+/g, '-')}-how-to-open.pdf`)
}

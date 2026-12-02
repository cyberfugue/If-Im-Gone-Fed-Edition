import type { ChecklistTask } from '@/types'

function t(
  id: string,
  title: string,
  description: string,
  phase: ChecklistTask['phase'],
  category: string,
  isUrgent = false,
): ChecklistTask {
  return {
    id,
    title,
    description,
    phase,
    category,
    isCompleted: false,
    isUrgent,
    notes: '',
    isCustom: false,
  }
}

export const defaultTasks: ChecklistTask[] = [
  // ─── First 24 Hours ────────────────────────────────────────────────
  t('24h-1', 'Call or text close family members', 'Let the people closest to you know. You don\'t have to have all the answers.', '24h', 'family', true),
  t('24h-2', 'Call the funeral home to begin arrangements', 'You can ask a trusted friend or family member to help with this call.', '24h', 'funeral', true),
  t('24h-3', 'Let his employer know', 'Contact HR at the Federal Reserve Bank of Richmond. A brief message is enough for now.', '24h', 'employer', true),
  t('24h-4', 'Locate the will and any advance directives', 'Check the home safe, filing cabinet, or the document vault in this app.', '24h', 'documents', true),
  t('24h-5', 'Access emergency cash', 'Check joint accounts. Most banks allow surviving spouses immediate access.', '24h', 'finances', true),
  t('24h-6', 'Find someone to stay with you tonight', 'You should not be alone. Call a family member or close friend.', '24h', 'personal', true),
  t('24h-7', 'Notify your pastor or church', 'They want to help. Let them come to you.', '24h', 'spiritual', false),
  t('24h-8', 'Eat something and drink water', 'Your body needs care too. Accept help when offered.', '24h', 'personal', false),
  t('24h-9', 'Don\'t make any major financial decisions today', 'Nothing major needs to be decided in the next 24 hours. Let things wait.', '24h', 'finances', false),

  // ─── First 7 Days ──────────────────────────────────────────────────
  t('7d-1', 'Obtain certified copies of the death certificate', 'Order at least 10–15 copies. You\'ll need them for banks, insurance, and legal matters.', '7d', 'legal', true),
  t('7d-2', 'File life insurance claims', 'Contact each insurer with the policy numbers from this app. Through the Federal Reserve there may be group life, universal life and accident insurance — ask the Benefits Center about each one.', '7d', 'insurance', true),
  t('7d-3', 'Notify Social Security Administration', 'Call 1-800-772-1213. They need to know to stop payments and discuss survivor benefits.', '7d', 'government', true),
  t('7d-4', 'Notify bank and financial institutions', 'Bring a death certificate. Ask about transferring accounts to your name.', '7d', 'finances', true),
  t('7d-5', 'Review mortgage and rent — confirm auto-pay or next payment', 'Make sure housing payments continue without interruption.', '7d', 'housing', true),
  t('7d-6', 'Call the Federal Reserve Benefits Center', 'Call 1-877-377-2255 to report the death and start survivor benefits. Ask about the survivor pension (and any lump-sum option), his Thrift Plan balance, and what they need from you. Ask for your options in writing and note who you spoke with.', '7d', 'employer', true),
  t('7d-7', 'Plan or finalize memorial service', 'Work with your church and the funeral home. Accept offers of help.', '7d', 'funeral', false),
  t('7d-8', 'Gather important passwords', 'Check his password manager. Start from the Account Access section.', '7d', 'accounts', false),
  t('7d-9', 'Ask about survivor health coverage — and the deadline', 'Ask the Benefits Center whether you and the children can keep health coverage, what it will cost, and the deadline to choose. Some choices must be made within weeks, so ask early.', '7d', 'insurance', true),
  t('7d-10', 'Accept meal and household help from friends and family', 'You do not have to manage your home alone right now. Let people help.', '7d', 'personal', false),
  t('7d-11', 'Write or approve an obituary', 'The funeral home can help. Use the notes in the End of Life section.', '7d', 'funeral', false),
  t('7d-12', 'Arrange care for pets if needed', 'Ask a neighbor or family member to help if needed.', '7d', 'household', false),
  t('7d-13', 'Call Ayco SurvivorSupport for free financial guidance', 'The Federal Reserve has offered families free, confidential financial counseling through Ayco SurvivorSupport (1-800-235-3417). Ask the Benefits Center to confirm it’s available to you.', '7d', 'finances', false),

  // ─── First 30 Days ────────────────────────────────────────────────
  t('30d-1', 'Meet with an estate attorney', 'Find contact in the People section. Bring the will and death certificates. They can tell you whether probate is needed and which debts the estate should pay.', '30d', 'legal', true),
  t('30d-2', 'Transfer or close joint accounts', 'Your bank will guide you. Bring a death certificate and ID.', '30d', 'finances', true),
  t('30d-3', 'File for survivor benefits with Social Security', 'You may receive up to 100% of his benefit at your full retirement age, or a reduced amount from age 60. Children may qualify too. Call 1-800-772-1213; ssa.gov/myaccount shows estimates.', '30d', 'government', true),
  t('30d-4', 'Review all subscriptions and cancel unused ones', 'Check the Money section for a list. Cancel what you no longer need.', '30d', 'finances', false),
  t('30d-5', 'Update vehicle title and registration', 'Bring death certificate to the DMV. Check the Property section for vehicle info.', '30d', 'property', false),
  t('30d-6', 'Update home deed if needed', 'Your estate attorney can guide this. Don\'t rush.', '30d', 'property', false),
  t('30d-7', 'Review and update beneficiaries on your own accounts', 'This is important once the estate is settled.', '30d', 'finances', false),
  t('30d-8', 'Consider a grief counselor or support group', 'Grief takes time. Professional support is a sign of wisdom, not weakness.', '30d', 'personal', false),
  t('30d-9', 'Meet with a fee-only financial advisor', 'A fee-only advisor is paid by you, not by commissions, so their advice isn’t tied to selling products. See the People section. Begin to understand your new financial picture.', '30d', 'finances', false),
  t('30d-10', 'Review monthly budget', 'Use the Money section to see what income continues and what bills remain.', '30d', 'finances', false),
  t('30d-11', 'Choose your survivor pension or lump-sum option', 'Don’t decide on the first call. Get each option from the Benefits Center in writing and go over it with a financial counselor or fee-only advisor before choosing.', '30d', 'employer', true),
  t('30d-12', 'Don’t rush to pay off his debts', 'Debts only in his name are normally paid from the estate, not by you personally. Check with the estate attorney before paying any of them.', '30d', 'finances', false),
  t('30d-13', 'If there is rental property, check on it', 'Tell tenants who to contact and keep the mortgage and insurance current. Ask a CPA about taxes before deciding to keep or sell.', '30d', 'housing', false),

  // ─── First 90 Days ────────────────────────────────────────────────
  t('90d-1', 'File taxes (or request extension)', 'His final tax return may need to be filed. A CPA can help greatly.', '90d', 'taxes', false),
  t('90d-2', 'Update your own will and estate plan', 'With your attorney, update your own documents.', '90d', 'legal', false),
  t('90d-3', 'Review life insurance proceeds — do not rush investment decisions', 'Keep funds in savings while you settle. Big decisions can wait.', '90d', 'finances', false),
  t('90d-4', 'Review home maintenance schedule', 'See the Property section for a list of systems and contacts.', '90d', 'household', false),
  t('90d-5', 'Establish your own credit history if needed', 'If accounts were primarily in his name, begin building yours.', '90d', 'finances', false),
  t('90d-6', 'Continue or begin grief support', 'Grief doesn\'t end at 90 days. Give yourself grace and ongoing support.', '90d', 'personal', false),

  // ─── Later ────────────────────────────────────────────────────────
  t('later-1', 'Consider long-term housing plans', 'No rush. Make this decision from a place of peace, not fear.', 'later', 'housing', false),
  t('later-2', 'Review retirement planning with an advisor', 'Understand your long-term financial health with professional guidance.', 'later', 'finances', false),
  t('later-3', 'Update your own advance directives', 'Make sure your own healthcare wishes are documented.', 'later', 'legal', false),
]

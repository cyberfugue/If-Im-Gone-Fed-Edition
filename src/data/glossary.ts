// Plain-English reference shown on the Learn page (and searchable).
//
// Federal Reserve specifics were checked against Federal Reserve benefits
// materials in Nov 2026 (Benefits Center number, Thrift Plan terms, Ayco
// SurvivorSupport). Exact survivor-annuity amounts and deadlines are NOT stated
// here on purpose — they depend on the plan and the person, so the text tells
// the reader to ask the Benefits Center instead.

export interface LearnEntry {
  id: string
  title: string
  body: string
}

export const FED_BENEFITS_CENTER_PHONE = '1-877-377-2255'
export const AYCO_SURVIVOR_SUPPORT_PHONE = '1-800-235-3417'
export const SSA_PHONE = '1-800-772-1213'

/** "Words you may hear" */
export const glossary: LearnEntry[] = [
  {
    id: 'beneficiary',
    title: 'Beneficiary',
    body: 'The person named on an account or policy to receive the money when the owner dies. Life insurance and retirement accounts go straight to the named beneficiary, even if the will says something different — so the beneficiary form matters.',
  },
  {
    id: 'estate',
    title: 'Estate',
    body: 'Everything a person owned when they died: accounts, property, vehicles and belongings, minus what they owed. The executor named in the will looks after it, usually with help from an estate attorney.',
  },
  {
    id: 'probate',
    title: 'Probate',
    body: 'The court process for settling an estate under the will (or state law if there is no will). Not everything goes through probate: joint accounts, accounts with a named beneficiary, and life insurance usually pass directly. An estate attorney can tell you whether probate is needed and how long it may take.',
  },
  {
    id: 'executor',
    title: 'Executor',
    body: 'The person named in the will to settle the estate — gathering assets, paying valid debts and distributing what remains. If there is no will, the court appoints an administrator to do the same job.',
  },
  {
    id: 'death-certificate',
    title: 'Certified death certificate',
    body: 'The official record of a death, issued by the state. Banks, insurers, Social Security and the Federal Reserve Benefits Center may each need their own certified copy, so order 10 or more. The funeral home usually orders them for you.',
  },
  {
    id: 'joint-account',
    title: 'Joint account vs. individual account',
    body: 'A joint account (owned by both of you) usually becomes yours right away — the bank just needs a death certificate. An account only in his name usually goes to its named beneficiary, or through the estate if none was named.',
  },
  {
    id: 'survivor-annuity',
    title: 'Survivor annuity',
    body: 'A monthly payment from a pension to the surviving spouse (and sometimes children). For Federal Reserve Bank employees it comes from the Federal Reserve’s own Retirement Plan, not from the federal government. How much, and whether a lump sum is offered instead, depends on his service and the plan — the Federal Reserve Benefits Center will explain your options.',
  },
  {
    id: 'fed-thrift-plan',
    title: 'Federal Reserve Thrift Plan (not the TSP)',
    body: 'The Federal Reserve’s 401(k)-style savings plan. Reserve Bank employees get an automatic 1% contribution plus a match of up to 6% of pay (7% at the Board of Governors). It is separate from the federal government’s Thrift Savings Plan (TSP). The balance goes to the beneficiary he named for the plan.',
  },
  {
    id: 'tsp-fers',
    title: 'TSP and FERS',
    body: 'The Thrift Savings Plan (TSP) and the Federal Employees Retirement System (FERS) are for federal government employees and are run by other agencies. Federal Reserve Bank employees usually have the Federal Reserve’s own plans instead — so advice written about “FERS survivor benefits” may not apply. Check with the Benefits Center.',
  },
  {
    id: 'fee-only',
    title: 'Fee-only financial advisor',
    body: 'An advisor paid only by you — a flat or hourly fee — rather than by commissions on products they sell. That makes their advice easier to trust when large sums (like life insurance) arrive. Ask any advisor: “Are you fee-only, and are you a fiduciary?”',
  },
]

/** "Good to know" — guidance for the months after a death. */
export const goodToKnow: LearnEntry[] = [
  {
    id: 'no-big-decisions',
    title: 'Don’t make big decisions yet',
    body: 'Selling the house, moving, investing a lump sum or lending money can all wait. Keep any insurance money in a safe savings account while you grieve; nothing is lost by waiting a few months.',
  },
  {
    id: 'debts',
    title: 'Don’t rush to pay off his debts',
    body: 'Debts in his name alone are normally paid from his estate, not by you personally. You are usually only responsible if the debt was joint, you co-signed, or your state has special rules. Talk to the estate attorney before paying any debt that was only in his name — and be wary of collectors who say otherwise.',
  },
  {
    id: 'fed-benefits-center',
    title: 'The Federal Reserve Benefits Center',
    body: `Call ${FED_BENEFITS_CENTER_PHONE} to report the death and start survivor benefits. Ask about: the survivor pension (and any lump-sum option), his Thrift Plan balance, group life and accident insurance, and health coverage for you and the children — including any deadline to choose. Ask them to send your options in writing, and note who you spoke with.`,
  },
  {
    id: 'ayco',
    title: 'Free financial counseling (Ayco SurvivorSupport)',
    body: `The Federal Reserve has offered families free, confidential financial counseling through Ayco SurvivorSupport at ${AYCO_SURVIVOR_SUPPORT_PHONE}. Ask the Benefits Center to confirm it’s available to you. A counselor can help you understand your choices before you make them.`,
  },
  {
    id: 'social-security',
    title: 'Social Security survivor benefits',
    body: `As a surviving spouse you may receive up to 100% of his Social Security benefit at your full retirement age, or a reduced amount as early as age 60 (earlier if you are caring for his child under 16). Children may qualify too. Call ${SSA_PHONE}, and create an account at ssa.gov/myaccount to see estimates.`,
  },
  {
    id: 'life-insurance-tax',
    title: 'Life insurance is usually not taxed',
    body: 'Life insurance paid to you as beneficiary is generally not counted as taxable income. Interest it earns after you receive it can be. File each claim as soon as you have death certificates.',
  },
  {
    id: 'rental-property',
    title: 'If there is rental property',
    body: 'Tell the tenants who to contact, and keep the mortgage, insurance and repairs current. Inheriting property can change its tax picture, so talk to a CPA before deciding to keep, sell or transfer it.',
  },
]

export const allLearnEntries: LearnEntry[] = [...glossary, ...goodToKnow]

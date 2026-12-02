import { Link } from 'react-router-dom'
import { Briefcase, Phone, Mail, AlertCircle } from 'lucide-react'
import { useEmployer, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/EmptyState'
import { FED_BENEFITS_CENTER_PHONE, AYCO_SURVIVOR_SUPPORT_PHONE } from '@/data/glossary'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { getVerseByTheme } from '@/data/verses'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-3">{title}</h2>
      <Card>{children}</Card>
    </div>
  )
}

export function EmployerBenefits() {
  const employer = useEmployer()
  const update = useStore(s => s.updateEmployer)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employer & Benefits"
        subtitle={employer.employerName}
        icon={<Briefcase className="w-5 h-5" />}
      />

      <Card variant="critical">
        <div className="flex gap-2 items-start">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-700 dark:text-rose-400 text-sm">Call HR immediately</p>
            <p className="text-sm text-rose-600 dark:text-rose-300 mt-1 leading-relaxed">
              Contact HR as soon as possible after death or incapacitation. They initiate benefits, survivor claims, and the offboarding process.
            </p>
            {employer.hrPhone && (
              <a href={`tel:${employer.hrPhone}`} className="flex items-center gap-2 mt-2 text-sm font-medium text-rose-700 dark:text-rose-400 hover:text-rose-800">
                <Phone className="w-4 h-4" /> {employer.hrPhone}
              </a>
            )}
          </div>
        </div>
      </Card>

      {/* Federal Reserve-wide contacts (same for every Reserve Bank) */}
      <Card variant="info">
        <p className="font-semibold text-sm text-sky-800 dark:text-sky-300">Federal Reserve Benefits Center</p>
        <p className="text-sm text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">
          Handles survivor benefits for all Reserve Banks: the survivor pension, the Thrift Plan, group life insurance and health coverage. Ask for your options in writing.
        </p>
        <a href={`tel:${FED_BENEFITS_CENTER_PHONE}`} className="inline-flex items-center gap-2 mt-2 text-sm font-medium text-sky-700 dark:text-sky-300 hover:underline">
          <Phone className="w-4 h-4" /> {FED_BENEFITS_CENTER_PHONE}
        </a>
        <p className="text-xs text-stone-600 dark:text-stone-400 mt-3">
          Free financial counseling for families: Ayco SurvivorSupport,{' '}
          <a href={`tel:${AYCO_SURVIVOR_SUPPORT_PHONE}`} className="font-medium text-sky-700 dark:text-sky-300 hover:underline">{AYCO_SURVIVOR_SUPPORT_PHONE}</a>
          {' '}(ask the Benefits Center to confirm it’s available).{' '}
          <Link to="/learn#fed-benefits-center" className="font-medium text-sky-700 dark:text-sky-300 hover:underline">What to ask →</Link>
        </p>
      </Card>

      <BibleVerse verse={getVerseByTheme('endurance')} />

      {/* Employer info */}
      <Section title="Employer Contact">
        <div className="space-y-4">
          <Input label="Employer Name" value={employer.employerName} onChange={e => update({ employerName: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="HR Contact Name" value={employer.hrContactName} onChange={e => update({ hrContactName: e.target.value })} />
            <Input label="HR Phone" value={employer.hrPhone} onChange={e => update({ hrPhone: e.target.value })} type="tel" />
          </div>
          <Input label="HR Email" value={employer.hrEmail} onChange={e => update({ hrEmail: e.target.value })} type="email" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Supervisor Name" value={employer.supervisorName} onChange={e => update({ supervisorName: e.target.value })} />
            <Input label="Supervisor Phone" value={employer.supervisorPhone} onChange={e => update({ supervisorPhone: e.target.value })} type="tel" />
          </div>
          <Input label="Employee ID" value={employer.employeeId} onChange={e => update({ employeeId: e.target.value })} />
        </div>
      </Section>

      {/* Final Pay */}
      <Section title="Final Paycheck & PTO">
        <div className="space-y-4">
          <Textarea label="Final Paycheck Information" value={employer.finalPaycheckInfo} onChange={e => update({ finalPaycheckInfo: e.target.value })} rows={3} placeholder="How and when the final paycheck will be issued, direct deposit info, etc." />
          <Input label="PTO Balance (hours)" type="number" value={employer.ptoBalanceHours ?? ''} onChange={e => update({ ptoBalanceHours: parseFloat(e.target.value) || undefined })} />
        </div>
      </Section>

      {/* Life Insurance */}
      <Section title="Life Insurance (through employer)">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Policy Number" value={employer.lifeInsurancePolicyNumber} onChange={e => update({ lifeInsurancePolicyNumber: e.target.value })} />
            <Input label="Coverage Amount ($)" type="number" value={employer.lifeInsuranceAmount ?? ''} onChange={e => update({ lifeInsuranceAmount: parseFloat(e.target.value) || undefined })} />
          </div>
          <Input label="Claims Phone" value={employer.lifeInsurancePhone} onChange={e => update({ lifeInsurancePhone: e.target.value })} type="tel" />
        </div>
      </Section>

      {/* Pension */}
      <Section title="Pension & Retirement">
        <div className="space-y-4">
          <Input label="Pension Plan Name" value={employer.pensionPlanName} onChange={e => update({ pensionPlanName: e.target.value })} />
          <Input label="Pension Contact Phone" value={employer.pensionContactPhone} onChange={e => update({ pensionContactPhone: e.target.value })} type="tel" />
          <Textarea label="Pension Notes" value={employer.pensionNotes} onChange={e => update({ pensionNotes: e.target.value })} rows={3} placeholder="Survivor benefit details, contact information, what to expect..." />
          <Textarea label="Retirement Account Info" value={employer.retirementAccountInfo} onChange={e => update({ retirementAccountInfo: e.target.value })} rows={3} placeholder="Federal Reserve Thrift Plan (not the TSP), 401k, IRA, or other retirement accounts..." />
        </div>
      </Section>

      {/* Health */}
      <Section title="Health Insurance Continuation">
        <div className="space-y-4">
          <Textarea label="Health Continuation Info" value={employer.healthContinuationInfo} onChange={e => update({ healthContinuationInfo: e.target.value })} rows={3} placeholder="COBRA information, how long coverage continues, how to elect..." />
        </div>
      </Section>

      {/* Survivor Benefits */}
      <Section title="Survivor Benefits">
        <div className="space-y-4">
          <Textarea label="Survivor Benefits Details" value={employer.survivorBenefitsInfo} onChange={e => update({ survivorBenefitsInfo: e.target.value })} rows={4} />
        </div>
      </Section>

      {/* Equipment return */}
      <Section title="Equipment Return">
        <Textarea label="Equipment Return Instructions" value={employer.equipmentReturnInfo} onChange={e => update({ equipmentReturnInfo: e.target.value })} rows={3} />
      </Section>

      {/* Notes */}
      <Section title="Additional Notes">
        <Textarea label="" value={employer.notes} onChange={e => update({ notes: e.target.value })} rows={4} placeholder="Any additional information about benefits, policies, or contacts..." />
      </Section>

      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">What HR can help with</p>
        <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
          <li>• Final paycheck and PTO payout</li>
          <li>• Life insurance claim initiation</li>
          <li>• Pension survivor benefit election</li>
          <li>• Health insurance continuation (COBRA)</li>
          <li>• Retirement account beneficiary process</li>
          <li>• Equipment and credential return</li>
        </ul>
      </Card>
    </div>
  )
}

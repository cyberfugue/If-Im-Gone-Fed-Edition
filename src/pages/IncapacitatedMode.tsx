import { Activity, Phone, AlertCircle } from 'lucide-react'
import { useIncapacitated, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/EmptyState'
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

export function IncapacitatedMode() {
  const data = useIncapacitated()
  const update = useStore(s => s.updateIncapacitated)

  return (
    <div className="space-y-6">
      <PageHeader
        title="If I'm Incapacitated"
        subtitle="If I'm alive but unable to act"
        icon={<Activity className="w-5 h-5" />}
      />

      <Card variant="info">
        <div className="flex gap-2 items-start">
          <AlertCircle className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-sky-700 dark:text-sky-300 leading-relaxed">
            This section is for situations where I am alive but unable to manage my own affairs — due to accident, illness, surgery, or cognitive decline. Use this information to act on my behalf.
          </p>
        </div>
      </Card>

      <BibleVerse verse={getVerseByTheme('presence')} />

      {/* Medical */}
      <Section title="Medical Information">
        <div className="space-y-4">
          <Input label="Medical Facility / Hospital" value={data.medicalFacility} onChange={e => update({ medicalFacility: e.target.value })} placeholder="Where I am currently being cared for" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Primary Doctor" value={data.primaryDoctor} onChange={e => update({ primaryDoctor: e.target.value })} />
            <Input label="Doctor Phone" value={data.doctorPhone} onChange={e => update({ doctorPhone: e.target.value })} type="tel" />
          </div>
          <Textarea label="Current Diagnoses / Conditions" value={data.diagnoses} onChange={e => update({ diagnoses: e.target.value })} rows={3} placeholder="Medical conditions relevant to my current care..." />
          <Textarea label="Current Medications" value={data.medications} onChange={e => update({ medications: e.target.value })} rows={3} placeholder="Medication names, dosages, frequency, pharmacy info..." />
          <Textarea label="Allergies" value={data.allergies} onChange={e => update({ allergies: e.target.value })} rows={2} placeholder="Drug allergies, food allergies, reactions..." />
        </div>
      </Section>

      {/* Legal Authority */}
      <Section title="Who Can Act for Me Legally">
        <div className="space-y-4">
          <Textarea
            label="Advance Healthcare Directive / Living Will"
            value={data.emergencyDirective}
            onChange={e => update({ emergencyDirective: e.target.value })}
            rows={3}
            placeholder="Location of directive, key wishes regarding life-sustaining treatment..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Healthcare Proxy / Agent" value={data.healthcareProxy} onChange={e => update({ healthcareProxy: e.target.value })} placeholder="Name of person authorized to make medical decisions" />
            <Input label="Proxy Phone" value={data.healthcareProxyPhone} onChange={e => update({ healthcareProxyPhone: e.target.value })} type="tel" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Power of Attorney (Financial)" value={data.powerOfAttorney} onChange={e => update({ powerOfAttorney: e.target.value })} placeholder="Name of person authorized for finances" />
            <Input label="POA Phone" value={data.powerOfAttorneyPhone} onChange={e => update({ powerOfAttorneyPhone: e.target.value })} type="tel" />
          </div>
        </div>
      </Section>

      {/* Financial Continuity */}
      <Section title="Income & Bills While I'm Incapacitated">
        <div className="space-y-4">
          <Textarea
            label="Income continuity"
            value={data.incomeContinuity}
            onChange={e => update({ incomeContinuity: e.target.value })}
            rows={3}
            placeholder="Payroll continuity (sick leave, FMLA), disability insurance, what income continues and for how long..."
          />
          <Textarea
            label="Bills and autopay status"
            value={data.billsContinuity}
            onChange={e => update({ billsContinuity: e.target.value })}
            rows={3}
            placeholder="Which bills are on autopay, which need manual payment, account access instructions..."
          />
        </div>
      </Section>

      {/* Caregiving */}
      <Section title="Caregiving Instructions">
        <div className="space-y-4">
          <Textarea
            label="Preferences and instructions for my care"
            value={data.caregivingInstructions}
            onChange={e => update({ caregivingInstructions: e.target.value })}
            rows={4}
            placeholder="Medical preferences, comfort wishes, visitors, daily routines, anything my caregivers should know..."
          />
          <Textarea
            label="Pets / household instructions"
            value={data.petsInstructions}
            onChange={e => update({ petsInstructions: e.target.value })}
            rows={3}
            placeholder="Who cares for pets, feeding schedules, vet contact..."
          />
          <Textarea
            label="Upcoming appointments / commitments"
            value={data.appointments}
            onChange={e => update({ appointments: e.target.value })}
            rows={3}
            placeholder="Medical appointments, meetings, obligations that will need to be canceled or rescheduled..."
          />
        </div>
      </Section>

      {/* Additional */}
      <Section title="Additional Notes">
        <Textarea
          label="Anything else important"
          value={data.additionalNotes}
          onChange={e => update({ additionalNotes: e.target.value })}
          rows={4}
          placeholder="Other instructions, contacts to notify, things that matter..."
        />
      </Section>
    </div>
  )
}

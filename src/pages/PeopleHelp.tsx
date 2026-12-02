import { useState } from 'react'
import { Phone, Mail, Plus, Trash2, Edit2, ChevronDown, ChevronUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useContacts, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { Toggle } from '@/components/ui/Toggle'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { contextVerses } from '@/data/verses'
import { roleLabel } from '@/lib/utils'
import type { Contact, ContactRole, HelpType } from '@/types'

const helpTypeLabels: Record<HelpType, string> = {
  crisis: 'Crisis', emotional: 'Emotional', finances: 'Finances',
  transportation: 'Transportation', practical: 'Practical Help',
  legal: 'Legal', medical: 'Medical', spiritual: 'Spiritual',
}

const helpTypeColors: Record<HelpType, string> = {
  crisis: 'critical', emotional: 'warm', finances: 'info',
  transportation: 'default', practical: 'success',
  legal: 'warning', medical: 'info', spiritual: 'warm',
} as any

const helpTypes: HelpType[] = ['crisis', 'emotional', 'finances', 'transportation', 'practical', 'legal', 'medical', 'spiritual']

type ContactForm = Omit<Contact, 'id' | 'updatedAt'>

function ContactCard({ contact, onEdit }: { contact: Contact; onEdit: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const deleteContact = useStore(s => s.deleteContact)
  const updateContact = useStore(s => s.updateContact)

  return (
    <>
      <div className="rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900">
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 text-sm ${
              contact.isBestInCrisis ? 'bg-rose-600' : 'bg-stone-500 dark:bg-stone-600'
            }`}>
              {contact.name[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-stone-800 dark:text-stone-200">{contact.name}</p>
                {contact.isBestInCrisis && (
                  <Badge variant="critical" dot>Call first</Badge>
                )}
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                {roleLabel(contact.role)}{contact.relationship ? ` · ${contact.relationship}` : ''}
                {contact.organization ? ` · ${contact.organization}` : ''}
              </p>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {contact.helpTypes.map(h => (
                  <Badge key={h} variant={(helpTypeColors[h] as any) ?? 'default'} size="sm">{helpTypeLabels[h]}</Badge>
                ))}
              </div>
            </div>
            <button onClick={() => setExpanded(v => !v)} className="text-stone-300 hover:text-stone-500 flex-shrink-0">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex gap-2 mt-3">
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="flex-1 flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-xl py-2 text-sm font-medium hover:bg-emerald-100 dark:hover:bg-emerald-950/50 transition-colors">
                <Phone className="w-4 h-4" />
                {contact.phone}
              </a>
            )}
            {contact.email && !contact.phone && (
              <a href={`mailto:${contact.email}`} className="flex-1 flex items-center justify-center gap-2 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 rounded-xl py-2 text-sm font-medium hover:bg-sky-100 transition-colors">
                <Mail className="w-4 h-4" />
                {contact.email}
              </a>
            )}
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-stone-50 dark:border-stone-800"
            >
              <div className="px-4 py-3 space-y-2">
                {contact.address && <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Address:</strong> {contact.address}</p>}
                {contact.email && contact.phone && <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Email:</strong> {contact.email}</p>}
                {contact.notes && (
                  <div className="bg-stone-50 dark:bg-stone-800 rounded-xl p-3">
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">{contact.notes}</p>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1">
                  <Toggle
                    checked={contact.isBestInCrisis}
                    onChange={v => updateContact(contact.id, { isBestInCrisis: v })}
                    label="Best to call in a crisis"
                    size="sm"
                  />
                  <div className="flex gap-3">
                    <button onClick={onEdit} className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => setConfirmDelete(true)} className="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors">
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteContact(contact.id)}
        title="Remove contact?"
        message={`Remove ${contact.name} from your contacts?`}
        confirmLabel="Remove"
        danger
      />
    </>
  )
}

const defaultForm = (): ContactForm => ({
  name: '', relationship: '', phone: '', email: '', address: '',
  role: 'other', helpTypes: [], notes: '', isBestInCrisis: false,
  priority: 5, organization: '',
})

function ContactForm({
  open, onClose, onSave, initial, title,
}: {
  open: boolean
  onClose: () => void
  onSave: (form: ContactForm) => void
  initial: ContactForm
  title: string
}) {
  const [form, setForm] = useState<ContactForm>(initial)

  // Reset form when opened with new initial data
  const [prevOpen, setPrevOpen] = useState(false)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setForm(initial)
  }

  function toggleHelpType(h: HelpType) {
    setForm(f => ({
      ...f,
      helpTypes: f.helpTypes.includes(h) ? f.helpTypes.filter(x => x !== h) : [...f.helpTypes, h],
    }))
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="md"
      footer={
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { if (form.name) { onSave(form); onClose() } }} disabled={!form.name}>Save</Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input label="Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Relationship" value={form.relationship} onChange={e => setForm(f => ({ ...f, relationship: e.target.value }))} placeholder="e.g. Sister, Attorney" />
          <Select
            label="Role"
            value={form.role}
            onChange={e => setForm(f => ({ ...f, role: e.target.value as ContactRole }))}
            options={[
              { value: 'family', label: 'Family' }, { value: 'friend', label: 'Friend' },
              { value: 'attorney', label: 'Attorney' }, { value: 'accountant', label: 'Accountant' },
              { value: 'executor', label: 'Executor' }, { value: 'coworker', label: 'Coworker' },
              { value: 'neighbor', label: 'Neighbor' }, { value: 'church', label: 'Church' },
              { value: 'pastor', label: 'Pastor' }, { value: 'financial_advisor', label: 'Financial Advisor' },
              { value: 'doctor', label: 'Doctor' }, { value: 'insurance', label: 'Insurance' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>
        <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} type="tel" placeholder="+1 (555) 000-0000" />
        <Input label="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} type="email" />
        <Input label="Organization" value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} placeholder="Law firm, company, etc." />
        <Input label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />

        <div>
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">Good for:</p>
          <div className="flex flex-wrap gap-2">
            {helpTypes.map(h => (
              <button
                key={h}
                type="button"
                onClick={() => toggleHelpType(h)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  form.helpTypes.includes(h)
                    ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-800'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
              >
                {helpTypeLabels[h]}
              </button>
            ))}
          </div>
        </div>

        <Toggle
          checked={form.isBestInCrisis}
          onChange={v => setForm(f => ({ ...f, isBestInCrisis: v }))}
          label="Best to call in a crisis"
          description="Shows at top of crisis mode"
        />

        <Textarea label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="What they can help with, best time to call, etc." />
      </div>
    </Modal>
  )
}

export function PeopleHelp() {
  const contacts = useContacts()
  const addContact = useStore(s => s.addContact)
  const updateContact = useStore(s => s.updateContact)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'crisis'>('all')

  const visible = filter === 'crisis' ? contacts.filter(c => c.isBestInCrisis) : contacts
  const sorted = [...visible].sort((a, b) => {
    if (a.isBestInCrisis !== b.isBestInCrisis) return a.isBestInCrisis ? -1 : 1
    return a.name.localeCompare(b.name)
  })

  const editingContact = editId ? contacts.find(c => c.id === editId) : null

  function openAdd() { setEditId(null); setShowForm(true) }
  function openEdit(id: string) { setEditId(id); setShowForm(true) }

  function handleSave(form: ContactForm) {
    if (editId) {
      updateContact(editId, form)
    } else {
      addContact(form)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="People Who Help"
        subtitle="Who to call, and for what"
        icon={<span className="text-lg">👥</span>}
        action={<Button size="sm" onClick={openAdd} icon={<Plus className="w-4 h-4" />}>Add</Button>}
      />

      <BibleVerse verse={contextVerses.home} />

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'crisis'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-800'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-stone-700'
            }`}
          >
            {f === 'all' ? `All (${contacts.length})` : `Crisis First (${contacts.filter(c => c.isBestInCrisis).length})`}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={<span className="text-2xl">👥</span>}
          title="No contacts yet"
          description="Add the people who can help — family, friends, attorneys, advisors."
          action={<Button onClick={openAdd}>Add first contact</Button>}
        />
      ) : (
        <div className="space-y-3">
          {sorted.map(c => (
            <ContactCard key={c.id} contact={c} onEdit={() => openEdit(c.id)} />
          ))}
        </div>
      )}

      {/* Guidance */}
      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">Who should be here?</p>
        <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
          <li>• A trusted family member or friend for immediate help</li>
          <li>• An estate attorney (for will and legal matters)</li>
          <li>• An accountant or financial advisor</li>
          <li>• Your pastor or church contact</li>
          <li>• A neighbor or practical helper nearby</li>
        </ul>
      </Card>

      <ContactForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSave={handleSave}
        initial={editingContact
          ? { name: editingContact.name, relationship: editingContact.relationship, phone: editingContact.phone, email: editingContact.email, address: editingContact.address, role: editingContact.role, helpTypes: editingContact.helpTypes, notes: editingContact.notes, isBestInCrisis: editingContact.isBestInCrisis, priority: editingContact.priority, organization: editingContact.organization }
          : defaultForm()
        }
        title={editId ? 'Edit Contact' : 'Add Contact'}
      />
    </div>
  )
}

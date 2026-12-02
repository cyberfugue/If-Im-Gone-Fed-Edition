import { useState } from 'react'
import { Home, Car, Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProperties, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { formatCurrency } from '@/lib/utils'
import type { Property, PropertyType } from '@/types'

function PropertyCard({ property }: { property: Property }) {
  const [expanded, setExpanded] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const updateProperty = useStore(s => s.updateProperty)
  const deleteProperty = useStore(s => s.deleteProperty)
  const u = (k: keyof Property, v: any) => updateProperty(property.id, { [k]: v })

  const Icon = property.type === 'vehicle' ? Car : Home

  return (
    <>
      <Card>
        <button onClick={() => setExpanded(v => !v)} className="w-full flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 flex-shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-stone-800 dark:text-stone-200">{property.name}</p>
            <p className="text-xs text-stone-400 capitalize">{property.type}{property.address ? ` · ${property.address}` : ''}</p>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-stone-300" /> : <ChevronDown className="w-4 h-4 text-stone-300" />}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Property Name" value={property.name} onChange={e => u('name', e.target.value)} />
                  <Input label="Address" value={property.address} onChange={e => u('address', e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input label="Estimated Value ($)" type="number" value={property.estimatedValue ?? ''} onChange={e => u('estimatedValue', parseFloat(e.target.value) || undefined)} />
                  <Input label="Monthly Payment ($)" type="number" value={property.monthlyPayment ?? ''} onChange={e => u('monthlyPayment', parseFloat(e.target.value) || undefined)} />
                </div>

                <div className="border-t border-stone-50 dark:border-stone-800 pt-4">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Mortgage / Lender</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Lender Name" value={property.lenderName} onChange={e => u('lenderName', e.target.value)} />
                    <Input label="Lender Phone" value={property.lenderPhone} onChange={e => u('lenderPhone', e.target.value)} />
                  </div>
                  <Input label="Lender Website" value={property.lenderWebsite} onChange={e => u('lenderWebsite', e.target.value)} wrapperClassName="mt-4" />
                  <Input label="Account Number" value={property.accountNumber} onChange={e => u('accountNumber', e.target.value)} wrapperClassName="mt-4" />
                </div>

                <div className="border-t border-stone-50 dark:border-stone-800 pt-4">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Insurance</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Insurance Company" value={property.insuranceCompany} onChange={e => u('insuranceCompany', e.target.value)} />
                    <Input label="Insurance Phone" value={property.insurancePhone} onChange={e => u('insurancePhone', e.target.value)} />
                  </div>
                  <Input label="Policy Number" value={property.insurancePolicyNumber} onChange={e => u('insurancePolicyNumber', e.target.value)} wrapperClassName="mt-4" />
                </div>

                <div className="border-t border-stone-50 dark:border-stone-800 pt-4">
                  <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Access & Keys</p>
                  <div className="space-y-4">
                    <Input label="Keys Located" value={property.keyLocation} onChange={e => u('keyLocation', e.target.value)} placeholder="e.g. On hook by back door, in kitchen drawer" />
                    <Input label="Safe Location / Hint" value={property.safeLocation} onChange={e => u('safeLocation', e.target.value)} placeholder="e.g. Master bedroom closet, combination hint..." />
                    <Input label="Title Location" value={property.titleLocation} onChange={e => u('titleLocation', e.target.value)} placeholder="e.g. Home safe, filing cabinet" />
                  </div>
                </div>

                {property.hoaName || property.type === 'home' ? (
                  <div className="border-t border-stone-50 dark:border-stone-800 pt-4">
                    <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">HOA (if applicable)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input label="HOA Name" value={property.hoaName} onChange={e => u('hoaName', e.target.value)} />
                      <Input label="HOA Phone" value={property.hoaPhone} onChange={e => u('hoaPhone', e.target.value)} />
                    </div>
                    <Input label="HOA Monthly Fee ($)" type="number" value={property.hoaFee ?? ''} onChange={e => u('hoaFee', parseFloat(e.target.value) || undefined)} wrapperClassName="mt-4" />
                  </div>
                ) : null}

                <div className="border-t border-stone-50 dark:border-stone-800 pt-4">
                  <Textarea label="Maintenance Notes" value={property.maintenanceNotes} onChange={e => u('maintenanceNotes', e.target.value)} rows={3} placeholder="Plumber contact, HVAC service, pest control, lawn care, etc." />
                </div>

                <Textarea label="Additional Notes" value={property.notes} onChange={e => u('notes', e.target.value)} rows={2} />

                {property.id !== 'prop-home' && (
                  <button onClick={() => setConfirmDelete(true)} className="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors">
                    <Trash2 className="w-3 h-3" /> Remove this property
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteProperty(property.id)}
        title="Remove property?"
        message={`Remove "${property.name}" from your property records?`}
        confirmLabel="Remove"
        danger
      />
    </>
  )
}

export function PropertyCenter() {
  const properties = useProperties()
  const addProperty = useStore(s => s.addProperty)
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<PropertyType>('vehicle')

  function handleAdd() {
    if (!newName) return
    addProperty({
      type: newType, name: newName, address: '', lenderName: '', lenderPhone: '',
      lenderWebsite: '', accountNumber: '', insuranceCompany: '', insurancePolicyNumber: '',
      insurancePhone: '', hoaName: '', hoaPhone: '', titleLocation: '', keyLocation: '',
      safeLocation: '', maintenanceNotes: '', notes: '',
    })
    setNewName('')
    setShowAdd(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="House & Property"
        subtitle="Home, vehicles, and important locations"
        icon={<Home className="w-5 h-5" />}
        action={<Button size="sm" onClick={() => setShowAdd(true)} icon={<Plus className="w-4 h-4" />}>Add</Button>}
      />

      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">What to do first</p>
        <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
          <li>• Confirm the mortgage is in your name or set to autopay</li>
          <li>• Do NOT let home insurance lapse — call the company</li>
          <li>• You have time to make major housing decisions — don't rush</li>
          <li>• Vehicle titles will need to be transferred at the DMV</li>
        </ul>
      </Card>

      <div className="space-y-4">
        {properties.map(p => <PropertyCard key={p.id} property={p} />)}
      </div>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add Property or Vehicle"
        size="sm"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={!newName}>Add</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Select
            label="Type"
            value={newType}
            onChange={e => setNewType(e.target.value as PropertyType)}
            options={[
              { value: 'home', label: 'Home / Residence' }, { value: 'vehicle', label: 'Vehicle / Car' },
              { value: 'rental', label: 'Rental Property' }, { value: 'land', label: 'Land' }, { value: 'other', label: 'Other' },
            ]}
          />
          <Input label="Name" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Our Home, 2019 Honda Accord" />
        </div>
      </Modal>
    </div>
  )
}

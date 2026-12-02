import { Link } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, DollarSign, TrendingUp, TrendingDown, AlertCircle, Edit2, Trash2, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import { useFinancials, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { getVerseByTheme } from '@/data/verses'
import { formatCurrency, frequencyLabel } from '@/lib/utils'
import type { FinancialItem } from '@/types'

const priorityColors = {
  critical: 'critical' as const,
  high: 'warning' as const,
  medium: 'info' as const,
  low: 'muted' as const,
}

function nth(n: number) {
  if (n >= 11 && n <= 13) return 'th'
  const s = ['th', 'st', 'nd', 'rd']
  return s[n % 10] ?? 'th'
}

function FinancialRow({ item, onEdit }: { item: FinancialItem; onEdit: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const deleteFinancial = useStore(s => s.deleteFinancial)

  return (
    <>
      <div className="rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900">
        <button
          onClick={() => setExpanded(v => !v)}
          className="w-full flex items-center gap-3 p-4 text-left"
        >
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
            item.type === 'income'
              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600'
              : 'bg-rose-100 dark:bg-rose-950/40 text-rose-600'
          }`}>
            {item.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-medium text-sm text-stone-700 dark:text-stone-300">{item.name}</p>
              <Badge variant={priorityColors[item.priority]}>{item.priority}</Badge>
              {item.isAutopay && <Badge variant="success" dot>Autopay</Badge>}
              {item.canWait && <Badge variant="muted">Can Wait</Badge>}
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              {item.amount > 0 ? `${formatCurrency(item.amount)} / ${frequencyLabel(item.frequency)}` : `Amount not set — ${frequencyLabel(item.frequency)}`}
              {item.institution ? ` · ${item.institution}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {!item.isAutopay && item.type === 'expense' && item.priority === 'critical' && (
              <AlertCircle className="w-4 h-4 text-rose-500" />
            )}
            {expanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 pt-0 border-t border-stone-50 dark:border-stone-800 space-y-2">
                {item.dueDay && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Due:</strong> {item.dueDay}{nth(item.dueDay)} of each month</p>
                )}
                {item.isAutopay && item.autopaySource && (
                  <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl px-3 py-2">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <p className="text-xs text-emerald-700 dark:text-emerald-300"><strong>Autopay from:</strong> {item.autopaySource}</p>
                  </div>
                )}
                {item.actionRequired && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">What to do</p>
                    <p className="text-sm text-amber-800 dark:text-amber-300">{item.actionRequired}</p>
                  </div>
                )}
                {item.contactInfo && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Contact:</strong> {item.contactInfo}</p>
                )}
                {item.accountNumber && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Account #:</strong> {item.accountNumber}</p>
                )}
                {item.notes && (
                  <p className="text-xs text-stone-500 dark:text-stone-400">{item.notes}</p>
                )}
                <div className="flex gap-3 pt-1">
                  <button onClick={onEdit} className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteFinancial(item.id)}
        title="Remove this item?"
        message={`Remove "${item.name}" from your financial records?`}
        confirmLabel="Remove"
        danger
      />
    </>
  )
}

const defaultForm = (): Omit<FinancialItem, 'id' | 'updatedAt'> => ({
  name: '',
  type: 'expense',
  subtype: '',
  institution: '',
  amount: 0,
  frequency: 'monthly',
  dueDay: undefined,
  isAutopay: false,
  autopaySource: '',
  priority: 'medium',
  canWait: false,
  actionRequired: '',
  contactInfo: '',
  notes: '',
  accountNumber: '',
})

export function MoneyCenter() {
  const financials = useFinancials()
  const addFinancial = useStore(s => s.addFinancial)
  const updateFinancial = useStore(s => s.updateFinancial)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(defaultForm())
  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>('all')

  function openAdd() { setEditId(null); setForm(defaultForm()); setShowForm(true) }
  function openEdit(item: FinancialItem) {
    setEditId(item.id)
    setForm({
      name: item.name, type: item.type, subtype: item.subtype, institution: item.institution,
      amount: item.amount, frequency: item.frequency, dueDay: item.dueDay,
      isAutopay: item.isAutopay, autopaySource: item.autopaySource ?? '',
      priority: item.priority, canWait: item.canWait,
      actionRequired: item.actionRequired, contactInfo: item.contactInfo,
      notes: item.notes, accountNumber: item.accountNumber,
    })
    setShowForm(true)
  }

  function handleSave() {
    if (!form.name) return
    if (editId) {
      updateFinancial(editId, form)
    } else {
      addFinancial(form)
    }
    setShowForm(false)
    setEditId(null)
  }

  const income = financials.filter(f => f.type === 'income')
  const expenses = financials.filter(f => f.type === 'expense')
  const criticalExpenses = expenses.filter(f => f.priority === 'critical')
  const totalIncome = income.reduce((s, f) => s + (f.frequency === 'monthly' ? f.amount : f.frequency === 'annual' ? f.amount / 12 : 0), 0)
  const totalExpenses = expenses.filter(f => f.frequency === 'monthly').reduce((s, f) => s + f.amount, 0)

  const visible = activeTab === 'all' ? financials : financials.filter(f => f.type === activeTab)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Money & Finances"
        subtitle="Income, bills, and what to do first"
        icon={<DollarSign className="w-5 h-5" />}
        action={<Button size="sm" onClick={openAdd} icon={<Plus className="w-4 h-4" />}>Add</Button>}
      />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <Card variant="success" padding="sm">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Monthly Income</p>
          </div>
          <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
            {totalIncome > 0 ? formatCurrency(totalIncome) : '—'}
          </p>
          <p className="text-xs text-emerald-600/70 mt-0.5">{income.length} source{income.length !== 1 ? 's' : ''}</p>
        </Card>
        <Card variant="critical" padding="sm">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown className="w-4 h-4 text-rose-600" />
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">Monthly Bills</p>
          </div>
          <p className="text-xl font-bold text-rose-700 dark:text-rose-300">
            {totalExpenses > 0 ? formatCurrency(totalExpenses) : '—'}
          </p>
          <p className="text-xs text-rose-600/70 mt-0.5">{criticalExpenses.length} critical</p>
        </Card>
      </div>

      {/* Critical alert */}
      {criticalExpenses.filter(f => !f.isAutopay).length > 0 && (
        <Card variant="critical">
          <div className="flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-700 dark:text-rose-400 text-sm">Critical bills need manual payment</p>
              <ul className="mt-1 space-y-0.5">
                {criticalExpenses.filter(f => !f.isAutopay).map(f => (
                  <li key={f.id} className="text-xs text-rose-600 dark:text-rose-400">• {f.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-2 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-3">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          Keep paying the bills for your home, utilities and shared accounts. But don’t rush to pay off debts that were only in his name — they’re normally paid from his estate. Ask the estate attorney first.{' '}
          <Link to="/learn#debts" className="font-medium underline">Learn more</Link>
        </p>
      </div>

      <BibleVerse verse={getVerseByTheme('wisdom')} />

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-stone-100 dark:bg-stone-800 rounded-2xl">
        {(['all', 'income', 'expense'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all capitalize ${
              activeTab === tab
                ? 'bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 shadow-soft'
                : 'text-stone-500 hover:text-stone-600'
            }`}
          >
            {tab === 'all' ? 'All' : tab === 'income' ? 'Income' : 'Expenses'}
          </button>
        ))}
      </div>

      {/* Items */}
      <div className="space-y-2">
        {visible.length === 0 ? (
          <EmptyState
            icon={<DollarSign className="w-6 h-6" />}
            title="No financial items yet"
            description="Add income sources and bills so everything is organized."
            action={<Button size="sm" onClick={openAdd}>Add first item</Button>}
          />
        ) : (
          visible.map(item => <FinancialRow key={item.id} item={item} onEdit={() => openEdit(item)} />)
        )}
      </div>

      {/* Guidance */}
      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">Important guidance</p>
        <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
          <li>• Pay housing, utilities, and insurance first.</li>
          <li>• Credit cards can wait a billing cycle without major impact.</li>
          <li>• Do not make large investment decisions for at least 6 months.</li>
          <li>• Contact a financial advisor before any large withdrawals.</li>
        </ul>
      </Card>

      {/* Add / Edit modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editId ? 'Edit Financial Item' : 'Add Financial Item'}
        size="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name}>{editId ? 'Save Changes' : 'Add Item'}</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input label="Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Mortgage, Social Security" />
          <Select
            label="Type"
            value={form.type}
            onChange={e => setForm(f => ({ ...f, type: e.target.value as 'income' | 'expense' }))}
            options={[{ value: 'income', label: 'Income' }, { value: 'expense', label: 'Expense / Bill' }]}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Amount ($)" type="number" value={form.amount || ''} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} placeholder="0" />
            <Select
              label="Frequency"
              value={form.frequency}
              onChange={e => setForm(f => ({ ...f, frequency: e.target.value as any }))}
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'biweekly', label: 'Every 2 weeks' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'quarterly', label: 'Quarterly' },
                { value: 'annual', label: 'Annual' },
                { value: 'one_time', label: 'One-time' },
              ]}
            />
          </div>
          <Input
            label="Due day of month"
            type="number"
            value={form.dueDay ?? ''}
            onChange={e => {
              const v = parseInt(e.target.value)
              setForm(f => ({ ...f, dueDay: isNaN(v) ? undefined : Math.min(31, Math.max(1, v)) }))
            }}
            placeholder="e.g. 15"
          />
          <div className="space-y-3">
            <Toggle
              checked={form.isAutopay}
              onChange={v => setForm(f => ({ ...f, isAutopay: v }))}
              label="Set to autopay"
            />
            {form.isAutopay && (
              <Input
                label="Autopay source"
                value={form.autopaySource}
                onChange={e => setForm(f => ({ ...f, autopaySource: e.target.value }))}
                placeholder="e.g. Chase Checking ••••4523"
              />
            )}
          </div>
          <Select
            label="Priority"
            value={form.priority}
            onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))}
            options={[
              { value: 'critical', label: 'Critical — pay immediately' },
              { value: 'high', label: 'High — pay this month' },
              { value: 'medium', label: 'Medium — important' },
              { value: 'low', label: 'Low — can wait' },
            ]}
          />
          <Input label="Institution / Company" value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} placeholder="e.g. Chase Bank" />
          <Input label="Contact Info" value={form.contactInfo} onChange={e => setForm(f => ({ ...f, contactInfo: e.target.value }))} placeholder="Phone number or website" />
          <Textarea label="What to do (action instructions)" value={form.actionRequired} onChange={e => setForm(f => ({ ...f, actionRequired: e.target.value }))} rows={2} placeholder="e.g. Call HR to begin survivor benefit claim" />
          <Textarea label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
        </div>
      </Modal>
    </div>
  )
}

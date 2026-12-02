import { useState } from 'react'
import { Key, Plus, ChevronDown, ChevronUp, Trash2, Shield, AlertCircle, Eye, EyeOff, Edit2, Globe, Smartphone } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAccounts, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { getVerseByTheme } from '@/data/verses'
import { accountTypeLabel } from '@/lib/utils'
import type { Account, AccountType } from '@/types'

const typeGroups: { label: string; types: AccountType[] }[] = [
  { label: 'Financial', types: ['bank', 'investment', 'retirement'] },
  { label: 'Identity & Communications', types: ['email', 'apple_id', 'google', 'phone_carrier'] },
  { label: 'Home & Utilities', types: ['utility', 'mortgage_portal', 'insurance_portal'] },
  { label: 'Online & Digital', types: ['domain', 'hosting', 'social_media', 'subscription', 'government'] },
  { label: 'Security', types: ['password_manager'] },
  { label: 'Other', types: ['other'] },
]

function AccountCard({ account, onEdit }: { account: Account; onEdit: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const deleteAccount = useStore(s => s.deleteAccount)

  const typeGroup = typeGroups.find(g => g.types.includes(account.type))?.label ?? 'Other'

  return (
    <>
      <div className="rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900">
        <button onClick={() => setExpanded(v => !v)} className="w-full flex items-start gap-3 p-4 text-left">
          <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center flex-shrink-0 text-stone-500">
            <Key className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-stone-700 dark:text-stone-300">{account.name}</p>
            <p className="text-xs text-stone-400 mt-0.5">
              {accountTypeLabel(account.type)}{account.institution ? ` · ${account.institution}` : ''}
            </p>
            {account.username && (
              <p className="text-xs text-stone-400">Username: {account.username}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {account.password && <Key className="w-3.5 h-3.5 text-amber-500" aria-label="Has password" />}
            {account.recoveryInstructions && <Shield className="w-3.5 h-3.5 text-emerald-500" aria-label="Has recovery instructions" />}
            {expanded ? <ChevronUp className="w-4 h-4 text-stone-300" /> : <ChevronDown className="w-4 h-4 text-stone-300" />}
          </div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-stone-50 dark:border-stone-800"
            >
              <div className="px-4 py-3 space-y-3">
                {(account.website || account.appDeepLink) && (
                  <div className="flex flex-wrap gap-2">
                    {account.appDeepLink && (
                      <a
                        href={account.appDeepLink}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                      >
                        <Smartphone className="w-3.5 h-3.5" /> Open App
                      </a>
                    )}
                    {account.website && (
                      <a
                        href={account.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/60 transition-colors"
                      >
                        <Globe className="w-3.5 h-3.5" /> Website
                      </a>
                    )}
                  </div>
                )}
                {account.password && (
                  <div className="bg-stone-50 dark:bg-stone-800 rounded-xl p-3">
                    <p className="text-xs font-semibold text-stone-500 mb-1">Password</p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-stone-700 dark:text-stone-300 font-mono flex-1 break-all">
                        {showPassword ? account.password : '••••••••••••'}
                      </p>
                      <button
                        onClick={() => setShowPassword(v => !v)}
                        className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 flex-shrink-0 transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
                {account.loginMethod && (
                  <div className="bg-stone-50 dark:bg-stone-800 rounded-xl p-3">
                    <p className="text-xs font-semibold text-stone-500 mb-1">How to log in</p>
                    <p className="text-sm text-stone-700 dark:text-stone-300">{account.loginMethod}</p>
                  </div>
                )}
                {account.passwordManagerEntry && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-xl p-3">
                    <p className="text-xs font-semibold text-emerald-600 mb-1">Password Manager Entry</p>
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">{account.passwordManagerEntry}</p>
                  </div>
                )}
                {account.recoveryInstructions && (
                  <div className="bg-sky-50 dark:bg-sky-950/30 rounded-xl p-3">
                    <p className="text-xs font-semibold text-sky-600 mb-1">Recovery Instructions</p>
                    <p className="text-sm text-sky-700 dark:text-sky-300">{account.recoveryInstructions}</p>
                  </div>
                )}
                {account.securityHint && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Security hint:</strong> {account.securityHint}</p>
                )}
                {account.trustedDevice && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Trusted device:</strong> {account.trustedDevice}</p>
                )}
                {account.twoFactorMethod && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>Two-factor:</strong> {account.twoFactorMethod}</p>
                )}
                {account.notes && (
                  <p className="text-xs text-stone-500 dark:text-stone-400">{account.notes}</p>
                )}
                <div className="flex gap-3">
                  <button onClick={onEdit} className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => setConfirmDelete(true)} className="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors">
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
        onConfirm={() => deleteAccount(account.id)}
        title="Remove account?"
        message={`Remove "${account.name}" from your account list?`}
        confirmLabel="Remove"
        danger
      />
    </>
  )
}

const defaultForm = (): Omit<Account, 'id' | 'updatedAt'> => ({
  name: '', type: 'other', institution: '', website: '', appDeepLink: '', username: '',
  password: '', loginMethod: '', passwordManagerEntry: '', recoveryInstructions: '',
  securityHint: '', trustedDevice: '', twoFactorMethod: '', notes: '',
})

export function AccountAccess() {
  const accounts = useAccounts()
  const addAccount = useStore(s => s.addAccount)
  const updateAccount = useStore(s => s.updateAccount)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(defaultForm())

  const grouped = typeGroups.map(g => ({
    ...g,
    accounts: accounts.filter(a => g.types.includes(a.type)),
  })).filter(g => g.accounts.length > 0)

  function openAdd() { setEditId(null); setForm(defaultForm()); setShowForm(true) }
  function openEdit(account: Account) {
    setEditId(account.id)
    setForm({
      name: account.name, type: account.type, institution: account.institution,
      website: account.website, appDeepLink: account.appDeepLink ?? '',
      username: account.username, password: account.password,
      loginMethod: account.loginMethod, passwordManagerEntry: account.passwordManagerEntry,
      recoveryInstructions: account.recoveryInstructions, securityHint: account.securityHint,
      trustedDevice: account.trustedDevice, twoFactorMethod: account.twoFactorMethod,
      notes: account.notes,
    })
    setShowForm(true)
  }

  function handleSave() {
    if (!form.name) return
    if (editId) {
      updateAccount(editId, form)
    } else {
      addAccount(form)
    }
    setShowForm(false)
    setEditId(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account Access"
        subtitle="How to access important accounts"
        icon={<Key className="w-5 h-5" />}
        action={<Button size="sm" onClick={openAdd} icon={<Plus className="w-4 h-4" />}>Add</Button>}
      />

      {/* Security note */}
      <Card variant="info">
        <div className="flex gap-2 items-start">
          <Shield className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sky-700 dark:text-sky-400 text-sm">Stored privately on this device</p>
            <p className="text-sm text-sky-600 dark:text-sky-300 mt-1 leading-relaxed">
              All passwords and credentials are stored locally on this device only — never uploaded or shared. Passwords are hidden behind a reveal button.
            </p>
          </div>
        </div>
      </Card>

      {/* Start with password manager */}
      {!accounts.find(a => a.type === 'password_manager') && (
        <Card variant="warm">
          <div className="flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-700 dark:text-amber-400 text-sm">Add a password manager account first</p>
              <p className="text-sm text-amber-600 dark:text-amber-300 mt-1">
                If you use a password manager (like 1Password, Bitwarden, or LastPass), document how to access it. Everything else starts there.
              </p>
            </div>
          </div>
        </Card>
      )}

      <BibleVerse verse={getVerseByTheme('wisdom')} />

      {accounts.length === 0 ? (
        <EmptyState
          icon={<Key className="w-6 h-6" />}
          title="No accounts documented yet"
          description="Add the most important accounts — start with your password manager, then email and bank."
          action={<Button onClick={openAdd}>Add first account</Button>}
        />
      ) : (
        grouped.map(g => (
          <div key={g.label}>
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2 px-1">{g.label}</p>
            <div className="space-y-2">
              {g.accounts.map(a => <AccountCard key={a.id} account={a} onEdit={() => openEdit(a)} />)}
            </div>
          </div>
        ))
      )}

      {/* Add / Edit modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editId ? 'Edit Account' : 'Add Account'}
        subtitle="Login credentials and access information"
        size="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name}>{editId ? 'Save Changes' : 'Add Account'}</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input label="Account Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Chase Checking, Gmail, Apple ID" />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Type"
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value as AccountType }))}
              options={[
                { value: 'password_manager', label: 'Password Manager' },
                { value: 'bank', label: 'Bank Account' }, { value: 'investment', label: 'Investment' },
                { value: 'retirement', label: 'Retirement' }, { value: 'email', label: 'Email' },
                { value: 'apple_id', label: 'Apple ID' }, { value: 'google', label: 'Google' },
                { value: 'phone_carrier', label: 'Phone Carrier' }, { value: 'utility', label: 'Utility' },
                { value: 'mortgage_portal', label: 'Mortgage Portal' }, { value: 'insurance_portal', label: 'Insurance Portal' },
                { value: 'government', label: 'Government' }, { value: 'domain', label: 'Domain/Website' },
                { value: 'hosting', label: 'Hosting' }, { value: 'social_media', label: 'Social Media' },
                { value: 'subscription', label: 'Subscription' }, { value: 'other', label: 'Other' },
              ]}
            />
            <Input label="Institution" value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} placeholder="e.g. Chase, Apple" />
          </div>
          <Input label="Username / Email" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="Login username" />
          <Input label="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} type="text" placeholder="Password" />
          <Input label="Website" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="https://..." type="url" />
          <Input
            label="App link (opens the app on your phone)"
            value={form.appDeepLink}
            onChange={e => setForm(f => ({ ...f, appDeepLink: e.target.value }))}
            placeholder="e.g. chase:// or venmo://"
          />
          <Textarea
            label="How to log in"
            value={form.loginMethod}
            onChange={e => setForm(f => ({ ...f, loginMethod: e.target.value }))}
            rows={2}
            placeholder="e.g. Password is saved in Bitwarden under 'Chase Bank'. Use fingerprint on phone."
          />
          <Textarea
            label="Password Manager Entry Name"
            value={form.passwordManagerEntry}
            onChange={e => setForm(f => ({ ...f, passwordManagerEntry: e.target.value }))}
            rows={1}
            placeholder="e.g. 'Chase Checking' in Bitwarden"
          />
          <Textarea
            label="Recovery Instructions"
            value={form.recoveryInstructions}
            onChange={e => setForm(f => ({ ...f, recoveryInstructions: e.target.value }))}
            rows={3}
            placeholder="How to recover access if password is unknown..."
          />
          <Input label="Trusted Device" value={form.trustedDevice} onChange={e => setForm(f => ({ ...f, trustedDevice: e.target.value }))} placeholder="e.g. iPhone 15, iPad, home laptop" />
          <Input label="Two-Factor Method" value={form.twoFactorMethod} onChange={e => setForm(f => ({ ...f, twoFactorMethod: e.target.value }))} placeholder="e.g. Text to (555) 000-0000, Authenticator app" />
          <Textarea label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
        </div>
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { Settings as SettingsIcon, Download, Upload, Trash2, Sun, Moon, FileText, AlertCircle, Wrench, Lock, ShieldCheck, ShieldOff, KeyRound } from 'lucide-react'
import { useStore, useSettings } from '@/store'
import { Card } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { importBackup, decryptBackup, type BackupData } from '@/lib/backup'
import { InvalidBackupError, summarizeBackup } from '@/lib/backupSchema'
import { WrongPasswordError, isCryptoAvailable, type EncryptedEnvelope } from '@/lib/crypto'
import { BackupDialog } from '@/components/security/BackupDialog'
import { AccessCardSection } from '@/components/security/AccessCardSection'
import { useDataSafety, backupAgeText } from '@/components/security/DataSafetyCard'
import { isAppleMobile, isInstalledApp } from '@/lib/storage'
import { isNativeApp } from '@/lib/platform'
import { PasscodeDialog } from '@/components/security/PasscodeDialog'
import { generateEmergencyCard, generateFullBinder } from '@/lib/pdfLazy'
import { clearIDB, replaceAllFiles } from '@/lib/db'
import { createInitialState } from '@/data/seed'
import type { VerseMode, FontScale } from '@/types'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-wide mb-3">{title}</h2>
      <Card>{children}</Card>
    </div>
  )
}

export function Settings() {
  const settings = useSettings()
  const state = useStore(s => s)
  const updateSettings = useStore(s => s.updateSettings)
  const { toast } = useToast()
  const [confirmReset, setConfirmReset] = useState(false)

  const encryptionEnabled = useStore(s => s.encryptionEnabled)
  const enablePasscode = useStore(s => s.enablePasscode)
  const disablePasscode = useStore(s => s.disablePasscode)
  const [showBackup, setShowBackup] = useState(false)
  const storagePersistence = useStore(s => s.storagePersistence)
  const requestPersistence = useStore(s => s.requestPersistence)
  const safety = useDataSafety()

  async function askForPersistence() {
    const status = await requestPersistence()
    toast(status === 'persisted' ? 'Storage is now permanent' : 'The browser didn’t allow permanent storage', status === 'persisted' ? 'success' : 'info')
  }
  const [pendingImport, setPendingImport] = useState<EncryptedEnvelope | null>(null)
  const [pendingRestore, setPendingRestore] = useState<BackupData | null>(null)
  const [restoring, setRestoring] = useState(false)
  const [importProblems, setImportProblems] = useState<string[] | null>(null)

  function showImportError(err: unknown) {
    console.error('Import failed', err)
    setImportProblems(err instanceof InvalidBackupError
      ? err.problems
      : ['This file can’t be read. It may be damaged, or it may not be a backup file.'])
  }

  async function confirmRestore() {
    if (!pendingRestore) return
    setRestoring(true)
    await restore(pendingRestore)
    setRestoring(false)
    setPendingRestore(null)
  }
  const [passcodeDialog, setPasscodeDialog] = useState<'set' | 'change' | null>(null)
  const [confirmRemovePasscode, setConfirmRemovePasscode] = useState(false)

  async function restore(backup: BackupData) {
    // Older backups (before 1.1.0) carry no files; keep whatever is already attached here.
    if (backup.files) {
      try {
        await replaceAllFiles(backup.files)
      } catch (err) {
        console.error('Restoring attached files failed', err)
        toast('Could not restore attached files', 'error')
        return
      }
    }
    const d = backup.data
    useStore.setState(s => ({
      ...s,
      ...(d.settings && { settings: { ...s.settings, ...d.settings } }),
      ...(d.contacts && { contacts: d.contacts }),
      ...(d.documents && { documents: d.documents }),
      ...(d.accounts && { accounts: d.accounts }),
      ...(d.financials && { financials: d.financials }),
      ...(d.tasks && { tasks: d.tasks }),
      ...(d.properties && { properties: d.properties }),
      ...(d.employer && { employer: d.employer }),
      ...(d.letters && { letters: d.letters }),
      ...(d.endOfLife && { endOfLife: d.endOfLife }),
      ...(d.incapacitated && { incapacitated: d.incapacitated }),
    }))
    useStore.getState().saveData()
    toast('Backup restored successfully', 'success')
  }

  function handleImport() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      try {
        const parsed = importBackup(await file.text())
        if (parsed.encrypted) setPendingImport(parsed.envelope)
        else setPendingRestore(parsed.backup)
      } catch (err) {
        showImportError(err)
      }
    }
    input.click()
  }

  async function handleEncryptedImport(password: string) {
    if (!pendingImport) return
    try {
      const backup = await decryptBackup(pendingImport, password)
      setPendingImport(null)
      setPendingRestore(backup)
    } catch (err) {
      if (err instanceof WrongPasswordError) return 'That password isn’t right.'
      setPendingImport(null)
      showImportError(err)
    }
  }

  async function handleSetPasscode(passcode: string) {
    const changing = passcodeDialog === 'change'
    await enablePasscode(passcode)
    setPasscodeDialog(null)
    toast(changing
      ? 'Passcode changed — make a new “How to Open” card'
      : 'Passcode set — note where it’s kept under For Your Family', 'success')
  }

  async function handleRemovePasscode() {
    await disablePasscode()
    setConfirmRemovePasscode(false)
    toast('Passcode removed', 'info')
  }

  async function handleLockNow() {
    await useStore.getState().saveData()
    window.location.reload()
  }

  async function handleReset() {
    await clearIDB()
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="App preferences and data management"
        icon={<SettingsIcon className="w-5 h-5" />}
      />

      {/* About */}
      <Section title="About This App">
        <div className="space-y-4">
          <Input
            label="App Name"
            value={settings.appName}
            onChange={e => updateSettings({ appName: e.target.value })}
          />
          <Input
            label="Your Name (the person who prepared this)"
            value={settings.ownerName}
            onChange={e => updateSettings({ ownerName: e.target.value })}
            placeholder="e.g. Paul"
          />
          <Input
            label="Your Spouse's Name"
            value={settings.spouseName}
            onChange={e => updateSettings({ spouseName: e.target.value })}
            placeholder="e.g. Sarah"
          />
        </div>
      </Section>

      {/* Appearance */}
      <Section title="Appearance">
        <div className="space-y-4">
          <Toggle
            checked={settings.darkMode}
            onChange={v => updateSettings({ darkMode: v })}
            label="Dark Mode"
            description="Easier on the eyes at night"
          />
          <Toggle
            checked={settings.highContrast}
            onChange={v => updateSettings({ highContrast: v })}
            label="High Contrast"
            description="Stronger color difference for readability"
          />
          <Select
            label="Text Size"
            value={settings.fontScale}
            onChange={e => updateSettings({ fontScale: e.target.value as FontScale })}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'large', label: 'Large (easier to read)' },
              { value: 'xlarge', label: 'Extra Large' },
            ]}
          />
        </div>
      </Section>

      {/* Bible verses */}
      <Section title="Bible Verses">
        <div className="space-y-4">
          <Select
            label="Verse display"
            value={settings.verseMode}
            onChange={e => updateSettings({ verseMode: e.target.value as VerseMode })}
            options={[
              { value: 'normal', label: 'Show verses (recommended)' },
              { value: 'fewer', label: 'Show fewer verses' },
              { value: 'hidden', label: 'Hide all verses' },
            ]}
          />
          <p className="text-xs text-stone-400">
            Bible verses appear throughout the app as gentle comfort. They are optional and easy to disable.
          </p>
        </div>
      </Section>

      {/* Admin (Paul Mode) */}
      <Section title="Maintenance Mode">
        <div className="space-y-4">
          <Toggle
            checked={settings.paulMode}
            onChange={v => updateSettings({ paulMode: v })}
            label="Enable Paul Mode"
            description="Shows maintenance tools in the sidebar"
          />
          {settings.paulMode && (
            <div className="bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Paul Mode is active. You can access the maintenance dashboard from the sidebar.
              </p>
            </div>
          )}
        </div>
      </Section>

      {/* Security */}
      <Section title="Security">
        {!isCryptoAvailable() ? (
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Encryption isn’t available here. Open the app over https (or on localhost) to use a passcode.
          </p>
        ) : encryptionEnabled ? (
          <div className="space-y-3">
            <div className="flex gap-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl p-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Passcode is on. Everything saved on this device is encrypted, and the passcode is asked for each time the app opens.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" icon={<Lock className="w-4 h-4" />} onClick={handleLockNow}>Lock Now</Button>
              <Button variant="secondary" size="sm" icon={<KeyRound className="w-4 h-4" />} onClick={() => setPasscodeDialog('change')}>Change Passcode</Button>
              <Button variant="ghost" size="sm" icon={<ShieldOff className="w-4 h-4" />} onClick={() => setConfirmRemovePasscode(true)}>Remove Passcode</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300">Protect with a passcode</p>
            <p className="text-xs text-stone-400">
              Encrypts everything saved on this device, so passwords and account details can’t be read without the passcode.
            </p>
            <div className="flex gap-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-300">
                If the passcode is lost, the data cannot be recovered. Write it down and keep it with your will or other important papers, so your family can open this when they need it.
              </p>
            </div>
            <Button variant="secondary" icon={<Lock className="w-4 h-4" />} onClick={() => setPasscodeDialog('set')}>Set a Passcode</Button>
          </div>
        )}
      </Section>

      {/* How to open card */}
      <Section title="For Your Family">
        <AccessCardSection />
      </Section>

      {/* Export / Import */}
      <Section title="Backup & Export">
        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300">Data safety</p>
            <p className={`text-xs ${safety.backupOverdue ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'}`}>
              {backupAgeText(safety.days)}
            </p>
            <p className={`text-xs ${safety.atRisk ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'}`}>
              {storagePersistence === null
                ? 'Checking storage…'
                : isNativeApp()
                ? 'Saved inside the app on this device. It’s removed only if the app is deleted — keep a backup in case the phone is lost.'
                : !safety.atRisk
                ? 'This browser has agreed to keep the data permanently.'
                : isAppleMobile() && !isInstalledApp()
                ? 'Safari may delete this data after a few weeks without use. Add the app to your Home Screen (Share → Add to Home Screen) to prevent this.'
                : 'The browser may delete this data if space runs low or it goes unused. Keep a recent backup.'}
            </p>
            {safety.atRisk && storagePersistence !== 'unsupported' && (
              <Button variant="ghost" size="sm" onClick={askForPersistence}>Ask for permanent storage</Button>
            )}
          </div>

          <div className="border-t border-stone-50 dark:border-stone-800 pt-3">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Export Data</p>
            <p className="text-xs text-stone-400 mb-3">Save a copy of all your information to a file, protected with a password.</p>
            <Button
              variant="secondary"
              icon={<Download className="w-4 h-4" />}
              onClick={() => setShowBackup(true)}
            >
              Download Backup
            </Button>
          </div>

          <div className="border-t border-stone-50 dark:border-stone-800 pt-3">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Import Data</p>
            <p className="text-xs text-stone-400 mb-3">Restore from a previous backup file. Encrypted backups will ask for their password.</p>
            <Button variant="secondary" icon={<Upload className="w-4 h-4" />} onClick={handleImport}>
              Import Backup
            </Button>
          </div>

          <div className="border-t border-stone-50 dark:border-stone-800 pt-3">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">PDF Exports</p>
            <p className="text-xs text-stone-400 mb-3">Generate printable documents. PDFs are not encrypted — store printouts somewhere safe.</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<FileText className="w-4 h-4" />}
                onClick={() => generateEmergencyCard(state).catch(() => toast('Could not create the PDF. Check your internet connection and try again.', 'error'))}
              >
                Emergency Card
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<FileText className="w-4 h-4" />}
                onClick={() => generateFullBinder(state).catch(() => toast('Could not create the PDF. Check your internet connection and try again.', 'error'))}
              >
                Full Binder
              </Button>
            </div>
          </div>
        </div>
      </Section>

      {/* Danger zone */}
      <Section title="Danger Zone">
        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Resetting will erase all data. Back up first.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => setConfirmReset(true)}
          >
            Reset All Data
          </Button>
        </div>
      </Section>

      <div className="text-center py-2">
        <p className="text-xs text-stone-400">
          {settings.appName} — All data stored locally on this device{encryptionEnabled ? ', encrypted' : ''}.
        </p>
        <p className="text-xs text-stone-300 dark:text-stone-600 mt-0.5">Nothing is shared or uploaded.</p>
      </div>

      <Modal
        open={pendingRestore !== null}
        onClose={() => !restoring && setPendingRestore(null)}
        title="Restore this backup?"
        subtitle={pendingRestore?.exportedAt ? `Saved ${new Date(pendingRestore.exportedAt).toLocaleString()}` : undefined}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPendingRestore(null)} disabled={restoring}>Cancel</Button>
            <Button variant="danger" onClick={confirmRestore} loading={restoring}>Replace and Restore</Button>
          </div>
        }
      >
        <div className="space-y-3">
          {pendingRestore && summarizeBackup(pendingRestore).length > 0 && (
            <div>
              <p className="text-sm text-stone-700 dark:text-stone-300 mb-1">The backup contains:</p>
              <ul className="text-sm text-stone-600 dark:text-stone-400 list-disc pl-5 space-y-0.5">
                {summarizeBackup(pendingRestore).map(line => <li key={line}>{line}</li>)}
              </ul>
            </div>
          )}
          <div className="flex gap-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Everything currently in the app on this device will be replaced by the backup. If you’re not sure, download a backup of the current information first.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={importProblems !== null}
        onClose={() => setImportProblems(null)}
        title="This backup can’t be restored"
        size="sm"
        footer={<div className="flex justify-end"><Button onClick={() => setImportProblems(null)}>OK</Button></div>}
      >
        <div className="space-y-3">
          <p className="text-sm text-stone-700 dark:text-stone-300">Nothing on this device has been changed.</p>
          <ul className="text-sm text-stone-600 dark:text-stone-400 list-disc pl-5 space-y-1">
            {importProblems?.slice(0, 5).map(p => <li key={p}>{p}</li>)}
          </ul>
          {importProblems && importProblems.length > 5 && (
            <p className="text-xs text-stone-500">…and {importProblems.length - 5} more problem{importProblems.length - 5 === 1 ? '' : 's'}.</p>
          )}
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Try a different backup file. Backup files are named like “if-im-gone-backup-2026-01-31.json”.
          </p>
        </div>
      </Modal>

      <BackupDialog open={showBackup} onClose={() => setShowBackup(false)} />

      <PasscodeDialog
        open={pendingImport !== null}
        onClose={() => setPendingImport(null)}
        title="Encrypted Backup"
        subtitle="Enter the password this backup was saved with"
        submitLabel="Restore"
        onSubmit={handleEncryptedImport}
      />

      <PasscodeDialog
        open={passcodeDialog !== null}
        onClose={() => setPasscodeDialog(null)}
        title={passcodeDialog === 'change' ? 'Change Passcode' : 'Set a Passcode'}
        subtitle="Choose something you’ll remember and write it down"
        confirm
        submitLabel={passcodeDialog === 'change' ? 'Change Passcode' : 'Turn On'}
        onSubmit={handleSetPasscode}
      />

      <ConfirmDialog
        open={confirmRemovePasscode}
        onClose={() => setConfirmRemovePasscode(false)}
        onConfirm={handleRemovePasscode}
        title="Remove the passcode?"
        message="Your information will be saved on this device without encryption, and anyone using this browser could read it."
        confirmLabel="Remove passcode"
        danger
      />

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Reset all data?"
        message="This will permanently delete everything. This cannot be undone. Make sure you have a backup."
        confirmLabel="Yes, reset everything"
        danger
      />
    </div>
  )
}

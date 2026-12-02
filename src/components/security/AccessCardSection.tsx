import { Printer, AlertCircle } from 'lucide-react'
import { useStore, useSettings } from '@/store'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { generateAccessCard } from '@/lib/pdfLazy'
import { isNativeApp } from '@/lib/platform'
import { formatDateShort } from '@/lib/utils'
import type { AccessInfo } from '@/types'

/** Print the card with the current details; records when it was printed. */
export async function printAccessCard(): Promise<boolean> {
  const state = useStore.getState()
  const saved = await generateAccessCard(state, {
    passcodeEnabled: state.encryptionEnabled,
    defaultUrl: isNativeApp() ? '' : window.location.origin,
    nativeApp: isNativeApp(),
  })
  if (!saved) return false
  state.updateSettings({ access: { ...state.settings.access, lastPrintedAt: new Date().toISOString() } })
  return true
}

/** Settings section: details for the printable "How to open this" card. */
export function AccessCardSection() {
  const settings = useSettings()
  const encryptionEnabled = useStore(s => s.encryptionEnabled)
  const updateSettings = useStore(s => s.updateSettings)
  const { toast } = useToast()
  const a = settings.access

  const set = (patch: Partial<AccessInfo>) => updateSettings({ access: { ...a, ...patch } })

  async function print() {
    try {
      if (!(await printAccessCard())) return
      toast('Card ready — print it and keep it with the will', 'success')
    } catch (err) {
      console.error('Card failed', err)
      toast('Could not create the card', 'error')
    }
  }

  const missing = [
    encryptionEnabled && !a.passcodeLocation && 'where the passcode is kept',
    !a.backupLocation && 'where the backup file is kept',
  ].filter(Boolean) as string[]

  return (
    <div className="space-y-4">
      <p className="text-xs text-stone-500 dark:text-stone-400">
        A one-page sheet that tells your family how to open this app: the address, where the passcode is kept, and how to restore a backup. Print it and keep it with the will.
      </p>

      <div className="flex gap-2 bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800 dark:text-amber-300">
          Write <strong>where</strong> things are kept, not the passcode itself — this sheet may be seen by others.
        </p>
      </div>

      <Input
        id="access-url"
        label="App address"
        value={a.appUrl}
        onChange={e => set({ appUrl: e.target.value })}
        placeholder={isNativeApp() ? 'Optional, e.g. https://your-site.example.com' : window.location.origin}
        hint={isNativeApp()
          ? 'Optional: a web address where the same app also runs, so it can be opened on any device.'
          : 'Leave blank to use this site’s address.'}
      />
      <Input
        id="access-device"
        label="Which device it’s set up on"
        value={a.device}
        onChange={e => set({ device: e.target.value })}
        placeholder="e.g. Sarah’s iPhone"
      />
      {encryptionEnabled && (
        <Input
          id="access-passcode-location"
          label="Where the passcode is kept"
          value={a.passcodeLocation}
          onChange={e => set({ passcodeLocation: e.target.value })}
          placeholder="e.g. Sealed envelope in the fire safe, with the will"
        />
      )}
      <Input
        id="access-backup-location"
        label="Where the backup file is kept"
        value={a.backupLocation}
        onChange={e => set({ backupLocation: e.target.value })}
        placeholder="e.g. Blue USB drive in the fire safe"
      />
      <Input
        id="access-backup-password-location"
        label="Where the backup’s password is kept"
        value={a.backupPasswordLocation}
        onChange={e => set({ backupPasswordLocation: e.target.value })}
        placeholder="e.g. Same envelope as the passcode"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          id="access-helper-name"
          label="Someone who can help"
          value={a.helperName}
          onChange={e => set({ helperName: e.target.value })}
          placeholder="e.g. Brother Mike"
          hint="Leave blank to use your first crisis contact."
        />
        <Input
          id="access-helper-phone"
          label="Their phone"
          type="tel"
          value={a.helperPhone}
          onChange={e => set({ helperPhone: e.target.value })}
        />
      </div>
      <Textarea
        id="access-notes"
        label="Anything else they should know (optional)"
        value={a.extraNotes}
        onChange={e => set({ extraNotes: e.target.value })}
        maxLength={600}
        rows={2}
      />

      {missing.length > 0 && (
        <p className="text-xs text-amber-700 dark:text-amber-400">Still blank: {missing.join(' and ')}.</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" icon={<Printer className="w-4 h-4" />} onClick={print}>
          Download “How to Open” Card
        </Button>
        <p className="text-xs text-stone-500 dark:text-stone-400">
          {a.lastPrintedAt ? `Last made ${formatDateShort(a.lastPrintedAt)}. ` : ''}Make a new one whenever these details or the passcode change.
        </p>
      </div>
    </div>
  )
}

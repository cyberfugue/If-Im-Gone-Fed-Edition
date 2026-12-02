import { useState } from 'react'
import { Lock } from 'lucide-react'
import { useStore } from '@/store'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Modal'
import { WrongPasswordError } from '@/lib/crypto'
import { clearIDB } from '@/lib/db'

export function LockScreen() {
  const unlock = useStore(s => s.unlock)
  const appName = useStore(s => s.settings.appName)
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)
  const [confirmErase, setConfirmErase] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!passcode || busy) return
    setBusy(true)
    setError(undefined)
    try {
      await unlock(passcode)
    } catch (err) {
      setError(err instanceof WrongPasswordError ? 'That passcode isn’t right. Please try again.' : 'Could not unlock. Please try again.')
      setBusy(false)
    }
  }

  async function erase() {
    await clearIDB()
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-stone-950 flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white dark:bg-stone-900 rounded-3xl shadow-soft-lg p-6 space-y-5">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-stone-700 flex items-center justify-center text-white mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-semibold text-stone-800 dark:text-stone-200">{appName}</h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            This information is protected. Enter the passcode to open it.
          </p>
        </div>
        <Input
          id="unlock-passcode"
          type="password"
          label="Passcode"
          autoComplete="current-password"
          autoFocus
          value={passcode}
          onChange={e => setPasscode(e.target.value)}
          error={error}
        />
        <Button type="submit" fullWidth size="lg" loading={busy}>Unlock</Button>
        <p className="text-xs text-stone-400 text-center">
          The passcode is usually kept with the will or other important papers.
        </p>
        <div className="text-center">
          <button type="button" onClick={() => setConfirmErase(true)} className="text-xs text-stone-400 underline hover:text-rose-600">
            Forgot passcode? Erase and start over
          </button>
        </div>
      </form>
      <ConfirmDialog
        open={confirmErase}
        onClose={() => setConfirmErase(false)}
        onConfirm={erase}
        title="Erase everything on this device?"
        message="Without the passcode the saved information cannot be recovered. Erasing starts fresh; you can then restore from a backup file if you have one."
        confirmLabel="Erase and start over"
        danger
      />
    </div>
  )
}

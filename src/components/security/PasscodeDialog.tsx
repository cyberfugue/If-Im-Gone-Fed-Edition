import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export const MIN_PASSCODE_LENGTH = 6

interface PasscodeDialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  /** Ask twice and require a minimum length (for setting a new passcode). */
  confirm?: boolean
  submitLabel: string
  children?: React.ReactNode
  /** Extra footer action, e.g. "Download without a password". */
  secondaryAction?: React.ReactNode
  /** Resolve with an error message to show, or nothing on success. */
  onSubmit: (passcode: string) => Promise<string | void>
}

export function PasscodeDialog({
  open, onClose, title, subtitle, confirm = false, submitLabel, children, secondaryAction, onSubmit,
}: PasscodeDialogProps) {
  const [passcode, setPasscode] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) { setPasscode(''); setAgain(''); setError(undefined); setBusy(false) }
  }, [open])

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    if (busy) return
    if (confirm && passcode.length < MIN_PASSCODE_LENGTH) {
      setError(`Use at least ${MIN_PASSCODE_LENGTH} characters.`)
      return
    }
    if (confirm && passcode !== again) {
      setError('The two entries don’t match.')
      return
    }
    if (!passcode) { setError('Enter the passcode.'); return }
    setBusy(true)
    setError(undefined)
    try {
      const err = await onSubmit(passcode)
      if (err) setError(err)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={title}
      subtitle={subtitle}
      size="sm"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {secondaryAction}
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={() => submit()} loading={busy}>{submitLabel}</Button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {children}
        <Input
          id="passcode-input"
          type="password"
          label={confirm ? 'New passcode' : 'Passcode'}
          autoComplete={confirm ? 'new-password' : 'current-password'}
          autoFocus
          value={passcode}
          onChange={e => setPasscode(e.target.value)}
          error={!confirm ? error : undefined}
        />
        {confirm && (
          <Input
            id="passcode-confirm-input"
            type="password"
            label="Type it again"
            autoComplete="new-password"
            value={again}
            onChange={e => setAgain(e.target.value)}
            error={error}
          />
        )}
        {/* Lets Enter submit from either field */}
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Modal>
  )
}

import { ShieldCheck } from 'lucide-react'
import { useStore } from '@/store'
import { useToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { downloadBackup } from '@/lib/backup'
import { PasscodeDialog } from './PasscodeDialog'

interface BackupDialogProps {
  open: boolean
  onClose: () => void
}

/** Download a backup, encrypted with a password by default. */
export function BackupDialog({ open, onClose }: BackupDialogProps) {
  const { toast } = useToast()

  const attachedCount = useStore(s => s.documents.filter(d => d.fileName).length)

  async function download(password?: string) {
    let saved = false
    try {
      saved = await downloadBackup(useStore.getState(), password)
    } catch (err) {
      console.error('Backup failed', err)
      toast('Could not create the backup. Please try again.', 'error')
      return
    }
    // Closing the iOS share sheet without saving isn't a backup.
    if (!saved) { toast('Backup not saved', 'info'); return }
    useStore.getState().updateSettings({ lastBackupAt: new Date().toISOString() })
    toast(password ? 'Encrypted backup saved' : 'Unencrypted backup saved', 'success')
    onClose()
  }

  return (
    <PasscodeDialog
      open={open}
      onClose={onClose}
      title="Download Backup"
      subtitle="Protect the file with a password"
      confirm
      submitLabel="Download Encrypted"
      onSubmit={async pw => { await download(pw) }}
      secondaryAction={
        <Button variant="ghost" size="sm" onClick={() => download()} className="mr-auto text-stone-400">
          Skip password
        </Button>
      }
    >
      <div className="flex gap-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl p-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-800 dark:text-emerald-300">
          The backup holds passwords and account details. With a password, the file is unreadable
          without it. Write the password down somewhere your family can find it — it cannot be recovered.
        </p>
      </div>
      {attachedCount > 0 && (
        <p className="text-xs text-stone-500 dark:text-stone-400">
          Includes {attachedCount} attached file{attachedCount === 1 ? '' : 's'} from the Document Vault, so the backup may be large.
        </p>
      )}
    </PasscodeDialog>
  )
}

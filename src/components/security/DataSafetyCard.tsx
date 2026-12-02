import { useState } from 'react'
import { ShieldAlert, Download, Smartphone } from 'lucide-react'
import { useStore } from '@/store'
import { Button } from '@/components/ui/Button'
import { BackupDialog } from './BackupDialog'
import {
  BACKUP_REMINDER_DAYS, daysSince, isAtRiskOfEviction, isAppleMobile, isInstalledApp,
} from '@/lib/storage'

/** Whether there's anything to warn about: no recent backup, or data the browser may delete. */
export function useDataSafety() {
  const lastBackupAt = useStore(s => s.settings.lastBackupAt)
  const persistence = useStore(s => s.storagePersistence)
  const days = daysSince(lastBackupAt)
  const backupOverdue = days === null || days >= BACKUP_REMINDER_DAYS
  const atRisk = persistence !== null && isAtRiskOfEviction(persistence)
  return { days, backupOverdue, atRisk, needsAttention: backupOverdue || atRisk }
}

export function backupAgeText(days: number | null): string {
  if (days === null) return 'No backup has been made yet.'
  if (days === 0) return 'Last backup: today.'
  if (days === 1) return 'Last backup: yesterday.'
  return `Last backup: ${days} days ago.`
}

/** Reminder card; renders nothing when everything is fine. */
export function DataSafetyCard() {
  const { days, backupOverdue, atRisk, needsAttention } = useDataSafety()
  const [showBackup, setShowBackup] = useState(false)
  if (!needsAttention) return null

  const suggestHomeScreen = atRisk && isAppleMobile() && !isInstalledApp()

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-medium text-sm text-amber-900 dark:text-amber-200">Keep this plan safe</p>
          {atRisk && (
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Everything is saved only in this browser, and the browser may delete it if the app isn’t opened for a while.
            </p>
          )}
          {suggestHomeScreen && (
            <p className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
              <Smartphone className="w-3.5 h-3.5 flex-shrink-0 mt-px" />
              <span>On iPhone or iPad, tap Share → <strong>Add to Home Screen</strong> and open it from there — Safari won’t delete Home Screen apps’ data.</span>
            </p>
          )}
          {backupOverdue && (
            <p className="text-xs text-amber-800 dark:text-amber-300">
              {backupAgeText(days)} Save a backup file somewhere safe, such as a USB drive kept with your important papers.
            </p>
          )}
        </div>
      </div>
      <Button variant="warm" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => setShowBackup(true)}>
        Download Backup
      </Button>
      <BackupDialog open={showBackup} onClose={() => setShowBackup(false)} />
    </div>
  )
}

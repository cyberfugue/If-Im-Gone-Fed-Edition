import { useState } from 'react'
import { Wrench, CheckCircle, AlertCircle, Calendar, Download, RefreshCw, Star, ChevronRight, Printer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore, useSettings } from '@/store'
import { useProgress } from '@/hooks/useProgress'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/Progress'
import { PageHeader } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { generateQRPackage } from '@/lib/backup'
import { BackupDialog } from '@/components/security/BackupDialog'
import { DataSafetyCard } from '@/components/security/DataSafetyCard'
import { printAccessCard } from '@/components/security/AccessCardSection'
import { generateEmergencyCard, generateFullBinder } from '@/lib/pdfLazy'
import { formatDateShort, timeAgo } from '@/lib/utils'

const maintenanceItems = [
  { section: 'Contacts', route: '/people', description: 'Verify all phone numbers and emails are current' },
  { section: 'Documents', route: '/documents', description: 'Confirm all document locations are still accurate' },
  { section: 'Account Access', route: '/accounts', description: 'Verify login methods and recovery instructions' },
  { section: 'Money', route: '/money', description: 'Update account balances and bill amounts' },
  { section: 'Employer', route: '/employer', description: 'Update HR contacts and benefits information' },
  { section: 'Property', route: '/property', description: 'Update property values and insurance details' },
  { section: 'Letters', route: '/letters', description: 'Review and update personal letters' },
  { section: 'End of Life Wishes', route: '/wishes', description: 'Confirm wishes are still current' },
]

export function PaulMode() {
  const navigate = useNavigate()
  const settings = useSettings()
  const state = useStore(s => s)
  const updateSettings = useStore(s => s.updateSettings)
  const progress = useProgress()
  const { toast } = useToast()
  const [checkedItems, setCheckedItems] = useState<string[]>([])
  const [showBackup, setShowBackup] = useState(false)

  const daysSince = settings.lastMaintenanceDate
    ? Math.floor((Date.now() - new Date(settings.lastMaintenanceDate).getTime()) / 86400000)
    : null

  const isDue = daysSince === null || daysSince >= settings.maintenanceReminderDays

  function toggleCheck(section: string) {
    setCheckedItems(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    )
  }

  function completeMaintenance() {
    updateSettings({ lastMaintenanceDate: new Date().toISOString() })
    setCheckedItems([])
    toast('Maintenance session completed! Great work.', 'success')
  }

  function copyQRPackage() {
    const pkg = generateQRPackage(state)
    navigator.clipboard.writeText(pkg).then(() => toast('Emergency package copied to clipboard', 'success'))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paul Mode"
        subtitle="Monthly maintenance dashboard"
        icon={<Wrench className="w-5 h-5" />}
      />

      <DataSafetyCard />

      {/* Maintenance status */}
      <Card variant={isDue ? 'critical' : 'success'}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDue ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600' : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600'}`}>
            {isDue ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          </div>
          <div>
            <p className={`font-semibold ${isDue ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {isDue ? 'Maintenance recommended' : 'Up to date'}
            </p>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {settings.lastMaintenanceDate
                ? `Last reviewed ${formatDateShort(settings.lastMaintenanceDate)} (${timeAgo(settings.lastMaintenanceDate)})`
                : 'Never reviewed'}
            </p>
          </div>
        </div>
      </Card>

      {/* Progress overview */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-stone-800 dark:text-stone-200">Plan Readiness</h2>
          <Badge variant={progress.overall >= 80 ? 'success' : progress.overall >= 50 ? 'warning' : 'critical'}>
            {progress.overall}%
          </Badge>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Contacts', value: progress.contacts },
            { label: 'Documents', value: progress.documents },
            { label: 'Account Access', value: progress.accounts },
            { label: 'Finances', value: progress.financials },
            { label: 'Employer', value: progress.employer },
            { label: 'End of Life', value: progress.endOfLife },
            { label: 'Letters', value: progress.letters },
          ].map(({ label, value }) => (
            <ProgressBar
              key={label}
              value={value}
              label={label}
              showPercent
              size="sm"
              color={value >= 70 ? 'emerald' : value >= 40 ? 'amber' : 'rose'}
            />
          ))}
        </div>

        {progress.missingCritical.length > 0 && (
          <div className="mt-4 border-t border-stone-50 dark:border-stone-800 pt-4">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Critical items needing attention:
            </p>
            {progress.missingCritical.map((m, i) => (
              <p key={i} className="text-xs text-rose-500 dark:text-rose-400 ml-4">• {m}</p>
            ))}
          </div>
        )}
      </Card>

      {/* Maintenance checklist */}
      <div>
        <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-wide mb-3">Monthly Checklist</h2>
        <div className="space-y-2">
          {maintenanceItems.map(item => (
            <div
              key={item.section}
              className={`rounded-2xl border transition-all ${
                checkedItems.includes(item.section)
                  ? 'border-emerald-100 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/10'
                  : 'border-stone-100 bg-white dark:border-stone-800 dark:bg-stone-900'
              }`}
            >
              <div className="flex items-center gap-3 p-4">
                <button
                  onClick={() => toggleCheck(item.section)}
                  className="flex-shrink-0"
                >
                  {checkedItems.includes(item.section)
                    ? <CheckCircle className="w-5 h-5 text-emerald-500" />
                    : <div className="w-5 h-5 rounded-full border-2 border-stone-300 dark:border-stone-600" />
                  }
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${checkedItems.includes(item.section) ? 'line-through text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}>
                    {item.section}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">{item.description}</p>
                </div>
                <button
                  onClick={() => navigate(item.route)}
                  className="text-stone-300 hover:text-stone-500 flex-shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <Button
            fullWidth
            onClick={completeMaintenance}
            disabled={checkedItems.length < maintenanceItems.length}
            icon={<CheckCircle className="w-4 h-4" />}
          >
            {checkedItems.length === maintenanceItems.length
              ? 'Mark Maintenance Complete'
              : `${checkedItems.length}/${maintenanceItems.length} items checked`}
          </Button>
        </div>
      </div>

      {/* Quick export tools */}
      <div>
        <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-wide mb-3">Export & Share</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Backup JSON', icon: Download, action: () => setShowBackup(true) },
            { label: 'Emergency Card PDF', icon: RefreshCw, action: () => { generateEmergencyCard(state).catch(() => toast('Could not create the PDF. Check your internet connection and try again.', 'error')) } },
            { label: 'Full Binder PDF', icon: Star, action: () => { generateFullBinder(state).catch(() => toast('Could not create the PDF. Check your internet connection and try again.', 'error')) } },
            { label: 'Copy Emergency Package', icon: Calendar, action: copyQRPackage },
            { label: '“How to Open” Card', icon: Printer, action: () => { printAccessCard().then(saved => { if (saved) toast('Card ready', 'success') }, () => toast('Could not create the PDF. Check your internet connection and try again.', 'error')) } },
          ].map(({ label, icon: Icon, action }) => (
            <button
              key={label}
              onClick={action}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 hover:border-stone-200 dark:hover:border-stone-700 hover:shadow-soft transition-all text-center"
            >
              <Icon className="w-5 h-5 text-stone-500" />
              <p className="text-xs font-medium text-stone-600 dark:text-stone-400">{label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Reminder */}
      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">Monthly reminder</p>
        <ul className="space-y-1 text-sm text-amber-700 dark:text-amber-300">
          <li>• Verify all phone numbers are current</li>
          <li>• Confirm document locations haven't changed</li>
          <li>• Update any new accounts or financial changes</li>
          <li>• Add or update letters if life has changed</li>
          <li>• Download a fresh backup</li>
        </ul>
      </Card>
      <BackupDialog open={showBackup} onClose={() => setShowBackup(false)} />
    </div>
  )
}

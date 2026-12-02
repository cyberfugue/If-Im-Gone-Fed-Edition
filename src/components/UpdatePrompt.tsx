import { useEffect } from 'react'
import { RefreshCw } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useStore } from '@/store'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

const UPDATE_CHECK_MS = 60 * 60 * 1000

/** Registers the service worker; offers new versions instead of forcing a reload. */
export function UpdatePrompt() {
  const { toast } = useToast()
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Long-lived Home Screen apps rarely reload, so check for updates hourly.
      if (registration) setInterval(() => { registration.update().catch(() => {}) }, UPDATE_CHECK_MS)
    },
  })
  const encryptionEnabled = useStore(s => s.encryptionEnabled)

  useEffect(() => {
    if (offlineReady) {
      toast('Ready to work offline', 'info')
      setOfflineReady(false)
    }
  }, [offlineReady, setOfflineReady, toast])

  async function update() {
    // Flush any pending autosave before the page reloads.
    await useStore.getState().saveData()
    await updateServiceWorker(true)
  }

  if (!needRefresh) return null

  return (
    <div className="fixed bottom-20 sm:bottom-6 inset-x-0 z-[90] flex justify-center px-4 pointer-events-none">
      <div role="status" className="pointer-events-auto w-full max-w-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-soft-lg p-4 space-y-3">
        <div className="flex items-start gap-3">
          <RefreshCw className="w-5 h-5 text-stone-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-stone-800 dark:text-stone-200">A new version is available</p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Your information is kept.{encryptionEnabled ? ' You’ll need to enter your passcode again.' : ''}
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setNeedRefresh(false)}>Later</Button>
          <Button size="sm" onClick={update}>Update</Button>
        </div>
      </div>
    </div>
  )
}

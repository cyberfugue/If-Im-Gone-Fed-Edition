import { isNativeApp } from '@/lib/platform'

// Ask the browser to keep this app's data permanently.
//
// By default browsers may evict a site's IndexedDB under storage pressure, and
// Safari on iOS/macOS deletes it after ~7 days without a visit unless the app has
// been added to the Home Screen. A persistent-storage grant opts out of eviction.

export type PersistenceStatus = 'persisted' | 'not-persisted' | 'unsupported'

export async function requestPersistentStorage(): Promise<PersistenceStatus> {
  const storage = typeof navigator !== 'undefined' ? navigator.storage : undefined
  if (!storage?.persist || !storage.persisted) return 'unsupported'
  try {
    if (await storage.persisted()) return 'persisted'
    return (await storage.persist()) ? 'persisted' : 'not-persisted'
  } catch {
    return 'not-persisted'
  }
}

/** Running as an installed Home Screen / desktop app rather than a browser tab. */
export function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia?.('(display-mode: standalone)').matches === true
}

export function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false
  // iPadOS reports itself as a Mac; touch support tells them apart.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
}

/** True when the browser could still delete this app's data on its own. */
export function isAtRiskOfEviction(status: PersistenceStatus): boolean {
  if (status === 'persisted') return false
  // Inside the native iOS app the data lives in the app's own container, which
  // Safari's 7-day deletion doesn't touch; it goes only if the app is deleted.
  if (isNativeApp()) return false
  // iOS Home Screen apps are exempt from Safari's 7-day deletion.
  if (isAppleMobile() && isInstalledApp()) return false
  return true
}

export const BACKUP_REMINDER_DAYS = 30

export function daysSince(iso: string | undefined): number | null {
  if (!iso) return null
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  return Math.floor((Date.now() - t) / 86_400_000)
}

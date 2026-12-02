import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { ToastProvider } from '@/components/ui/Toast'
import { useStore } from '@/store'
import { LockScreen } from '@/components/security/LockScreen'
import { UpdatePrompt } from '@/components/UpdatePrompt'
import { isNativeApp } from '@/lib/platform'

import { Dashboard } from '@/pages/Dashboard'
import { FirstHours } from '@/pages/FirstHours'
import { FirstWeek } from '@/pages/FirstWeek'
import { Timeline } from '@/pages/Timeline'
import { MoneyCenter } from '@/pages/MoneyCenter'
import { AccountAccess } from '@/pages/AccountAccess'
import { DocumentVault } from '@/pages/DocumentVault'
import { EmployerBenefits } from '@/pages/EmployerBenefits'
import { PropertyCenter } from '@/pages/PropertyCenter'
import { PeopleHelp } from '@/pages/PeopleHelp'
import { LettersLegacy } from '@/pages/LettersLegacy'
import { IncapacitatedMode } from '@/pages/IncapacitatedMode'
import { EndOfLifeWishes } from '@/pages/EndOfLifeWishes'
import { OverwhelmMode } from '@/pages/OverwhelmMode'
import { Search } from '@/pages/Search'
import { Settings } from '@/pages/Settings'
import { PaulMode } from '@/pages/PaulMode'
import { Learn } from '@/pages/Learn'

function AppLoader({ children }: { children: React.ReactNode }) {
  const loadData = useStore(s => s.loadData)
  const isLoaded = useStore(s => s.isLoaded)
  const isLocked = useStore(s => s.isLocked)
  const settings = useStore(s => s.settings)

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [settings.darkMode])

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', settings.highContrast)
  }, [settings.highContrast])

  useEffect(() => {
    document.documentElement.style.fontSize = settings.fontScale === 'large' ? '18px' : settings.fontScale === 'xlarge' ? '20px' : ''
  }, [settings.fontScale])

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-warm-50 dark:bg-stone-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-stone-700 flex items-center justify-center text-white text-3xl mx-auto mb-4">
            🕊️
          </div>
          <p className="text-stone-500 text-sm">Loading your plan…</p>
        </div>
      </div>
    )
  }

  if (isLocked) return <LockScreen />

  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        {/* The iOS app is updated through the App Store, not a service worker. */}
        {!isNativeApp() && <UpdatePrompt />}
        <AppLoader>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/crisis" element={<FirstHours />} />
              <Route path="/week" element={<FirstWeek />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/money" element={<MoneyCenter />} />
              <Route path="/accounts" element={<AccountAccess />} />
              <Route path="/documents" element={<DocumentVault />} />
              <Route path="/employer" element={<EmployerBenefits />} />
              <Route path="/property" element={<PropertyCenter />} />
              <Route path="/people" element={<PeopleHelp />} />
              <Route path="/letters" element={<LettersLegacy />} />
              <Route path="/incapacitated" element={<IncapacitatedMode />} />
              <Route path="/wishes" element={<EndOfLifeWishes />} />
              <Route path="/overwhelmed" element={<OverwhelmMode />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/search" element={<Search />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/paul" element={<PaulMode />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AppLoader>
      </ToastProvider>
    </BrowserRouter>
  )
}

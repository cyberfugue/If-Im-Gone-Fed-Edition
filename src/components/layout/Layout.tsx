import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { MobileNav } from './MobileNav'
import { SaveIndicator } from '@/components/ui/SaveIndicator'
import { useSettings } from '@/store'

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const settings = useSettings()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className={`min-h-screen bg-warm-50 dark:bg-stone-950 flex ${settings.darkMode ? 'dark' : ''}`}>
      <Sidebar mobileOpen={sidebarOpen} onMobileClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-20 bg-white/95 dark:bg-stone-950/95 backdrop-blur-sm border-b border-stone-100 dark:border-stone-800 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <span className="font-semibold text-stone-700 dark:text-stone-300 text-sm">
            {settings.appName}
          </span>

          <div className="flex items-center gap-2">
            <SaveIndicator />
            <button
              onClick={() => navigate('/search')}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto pb-20 lg:pb-0">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="max-w-4xl mx-auto px-4 py-6 lg:px-8 lg:py-8"
          >
            <Outlet />
          </motion.div>
        </main>

        <MobileNav />
      </div>
    </div>
  )
}

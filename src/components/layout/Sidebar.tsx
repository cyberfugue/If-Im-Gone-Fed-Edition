import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, AlertTriangle, Calendar, Clock, DollarSign, Key, FileText,
  Briefcase, Users, Heart, Activity, Feather, Settings, Wrench, Search, BookOpen,
  ChevronRight, X, HelpCircle,
} from 'lucide-react'
import { useSettings } from '@/store'
import { useProgress } from '@/hooks/useProgress'
import { ProgressBar } from '@/components/ui/Progress'
import { cn } from '@/lib/utils'

const iconMap: Record<string, React.ElementType> = {
  Home, AlertTriangle, Calendar, Clock, DollarSign, Key, FileText,
  Briefcase, Users, Heart, Activity, Feather, Settings, Tool: Wrench, Search: Search, BookOpen,
}

interface SidebarSection {
  label: string
  items: Array<{ path: string; label: string; icon: string; badge?: string }>
}

const sections: SidebarSection[] = [
  {
    label: 'Crisis Guide',
    items: [
      { path: '/', label: 'Home', icon: 'Home' },
      { path: '/crisis', label: 'First 24 Hours', icon: 'AlertTriangle' },
      { path: '/week', label: 'First 7 Days', icon: 'Calendar' },
      { path: '/timeline', label: '30 & 90 Days', icon: 'Clock' },
    ],
  },
  {
    label: 'Essential Information',
    items: [
      { path: '/money', label: 'Money & Finances', icon: 'DollarSign' },
      { path: '/accounts', label: 'Account Access', icon: 'Key' },
      { path: '/documents', label: 'Documents', icon: 'FileText' },
      { path: '/employer', label: 'Employer & Benefits', icon: 'Briefcase' },
      { path: '/property', label: 'House & Property', icon: 'Home' },
      { path: '/learn', label: 'Learn', icon: 'BookOpen' },
    ],
  },
  {
    label: 'People & Legacy',
    items: [
      { path: '/people', label: 'People Who Help', icon: 'Users' },
      { path: '/letters', label: 'Letters & Legacy', icon: 'Heart' },
      { path: '/incapacitated', label: 'If Incapacitated', icon: 'Activity' },
      { path: '/wishes', label: 'End of Life Wishes', icon: 'Feather' },
    ],
  },
]

interface SidebarProps {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const settings = useSettings()
  const progress = useProgress()
  const navigate = useNavigate()

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Branding */}
      <div className="px-5 pt-6 pb-5 border-b border-stone-100 dark:border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-stone-700 flex items-center justify-center text-white text-lg">🕊️</div>
          <div>
            <h1 className="font-bold text-stone-800 dark:text-stone-200 text-sm leading-tight">{settings.appName}</h1>
            {settings.spouseName && (
              <p className="text-xs text-stone-400">For {settings.spouseName}</p>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <ProgressBar
            value={progress.overall}
            label={`${progress.overall}% complete`}
            showPercent={false}
            size="sm"
            color={progress.overall >= 70 ? 'emerald' : progress.overall >= 40 ? 'amber' : 'rose'}
          />
          <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
            {progress.missingCritical.length > 0
              ? `${progress.missingCritical.length} item${progress.missingCritical.length > 1 ? 's' : ''} still needed`
              : 'Looking good!'}
          </p>
        </div>
      </div>

      {/* Search button */}
      <div className="px-3 py-3">
        <button
          onClick={() => { navigate('/search'); onMobileClose?.() }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
        >
          <Search className="w-4 h-4" />
          Search everything…
        </button>
      </div>

      {/* Overwhelmed button */}
      <div className="px-3 pb-2">
        <button
          onClick={() => { navigate('/overwhelmed'); onMobileClose?.() }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors font-medium border border-amber-100 dark:border-amber-900/40"
        >
          <HelpCircle className="w-4 h-4" />
          I don't know where to start
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
        {sections.map(section => (
          <div key={section.label}>
            <p className="px-3 py-1 text-xs font-semibold text-stone-400 dark:text-stone-600 uppercase tracking-wider">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map(item => {
                const Icon = iconMap[item.icon] ?? Home
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onMobileClose}
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-150',
                      isActive
                        ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-900 font-medium'
                        : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800',
                    )}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="text-xs bg-rose-500 text-white px-1.5 py-0.5 rounded-full">{item.badge}</span>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom admin */}
      <div className="px-3 pb-5 border-t border-stone-100 dark:border-stone-800 pt-3 space-y-0.5">
        {[
          { path: '/settings', label: 'Settings', icon: Settings },
          ...(settings.paulMode ? [{ path: '/paul', label: 'Paul Mode', icon: Wrench }] : []),
        ].map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onMobileClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors',
                isActive
                  ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-900 font-medium'
                  : 'text-stone-500 dark:text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800',
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 flex-shrink-0 h-screen sticky top-0 bg-white dark:bg-stone-950 border-r border-stone-100 dark:border-stone-800">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-stone-950 lg:hidden"
            >
              <button
                onClick={onMobileClose}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

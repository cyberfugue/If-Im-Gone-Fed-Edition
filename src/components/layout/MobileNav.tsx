import { NavLink } from 'react-router-dom'
import { Home, AlertTriangle, DollarSign, Users, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { path: '/', label: 'Home', Icon: Home },
  { path: '/crisis', label: 'Crisis', Icon: AlertTriangle },
  { path: '/money', label: 'Money', Icon: DollarSign },
  { path: '/people', label: 'People', Icon: Users },
  { path: '/settings', label: 'Settings', Icon: Settings },
]

export function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-stone-950 border-t border-stone-100 dark:border-stone-800 safe-area-pb">
      <div className="flex">
        {items.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => cn(
              'flex-1 flex flex-col items-center justify-center py-2 gap-1 text-xs transition-colors min-h-[56px]',
              isActive
                ? 'text-stone-800 dark:text-stone-200'
                : 'text-stone-400 dark:text-stone-600',
            )}
          >
            {({ isActive }) => (
              <>
                <div className={cn(
                  'p-1.5 rounded-xl transition-colors',
                  isActive && 'bg-stone-100 dark:bg-stone-800',
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={cn('font-medium', isActive && 'text-stone-800 dark:text-stone-200')}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

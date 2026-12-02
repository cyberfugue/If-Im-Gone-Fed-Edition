import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'warm' | 'critical' | 'success' | 'info' | 'warning' | 'muted'
  size?: 'sm' | 'md'
  className?: string
  dot?: boolean
}

export function Badge({ children, variant = 'default', size = 'sm', className, dot }: BadgeProps) {
  const variants = {
    default: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300',
    warm: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    critical: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400',
    success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
    info: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-400',
    warning: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
    muted: 'bg-stone-50 text-stone-400 dark:bg-stone-900 dark:text-stone-600',
  }

  const dotColors = {
    default: 'bg-stone-400', warm: 'bg-amber-500', critical: 'bg-rose-500',
    success: 'bg-emerald-500', info: 'bg-sky-500', warning: 'bg-orange-500', muted: 'bg-stone-300',
  }

  const sizes = { sm: 'px-2 py-0.5 text-xs', md: 'px-2.5 py-1 text-sm' }

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full font-medium', variants[variant], sizes[size], className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotColors[variant])} />}
      {children}
    </span>
  )
}

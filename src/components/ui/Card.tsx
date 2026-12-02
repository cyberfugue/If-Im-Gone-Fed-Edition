import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  hoverable?: boolean
  variant?: 'default' | 'warm' | 'critical' | 'success' | 'info' | 'ghost'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function Card({ children, className, onClick, hoverable, variant = 'default', padding = 'md' }: CardProps) {
  const base = 'rounded-2xl transition-all duration-200'

  const variants = {
    default: 'bg-white dark:bg-stone-900 shadow-soft border border-stone-100 dark:border-stone-800',
    warm: 'bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50',
    critical: 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50',
    success: 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50',
    info: 'bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50',
    ghost: 'bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800',
  }

  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6',
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        base,
        variants[variant],
        paddings[padding],
        hoverable && 'hover:shadow-soft-lg cursor-pointer hover:-translate-y-0.5',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function CardHeader({ title, subtitle, icon, action, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between mb-4', className)}>
      <div className="flex items-center gap-3">
        {icon && (
          <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-400">
            {icon}
          </div>
        )}
        <div>
          <h3 className="font-semibold text-stone-800 dark:text-stone-200 leading-tight">{title}</h3>
          {subtitle && <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex-shrink-0 ml-2">{action}</div>}
    </div>
  )
}

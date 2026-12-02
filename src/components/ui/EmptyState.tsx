import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('flex flex-col items-center justify-center py-12 text-center px-4', className)}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-400 dark:text-stone-500 mb-4">
          {icon}
        </div>
      )}
      <h3 className="font-semibold text-stone-700 dark:text-stone-300 mb-1">{title}</h3>
      {description && <p className="text-sm text-stone-400 dark:text-stone-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  )
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  backButton?: React.ReactNode
  className?: string
}

export function PageHeader({ title, subtitle, icon, action, backButton, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-6', className)}>
      {backButton && <div className="mb-3">{backButton}</div>}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-400 flex-shrink-0">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold text-stone-800 dark:text-stone-100">{title}</h1>
            {subtitle && <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  )
}

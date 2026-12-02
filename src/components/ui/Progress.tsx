import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  showPercent?: boolean
  size?: 'sm' | 'md' | 'lg'
  color?: 'stone' | 'amber' | 'emerald' | 'rose' | 'sky'
  className?: string
}

export function ProgressBar({ value, max = 100, label, showPercent, size = 'md', color = 'amber', className }: ProgressBarProps) {
  const pct = Math.min(Math.max(0, (value / max) * 100), 100)

  const colors = {
    stone: 'bg-stone-600',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-500',
    rose: 'bg-rose-500',
    sky: 'bg-sky-500',
  }

  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' }

  return (
    <div className={cn('space-y-1', className)}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center">
          {label && <span className="text-xs text-stone-500 dark:text-stone-400">{label}</span>}
          {showPercent && <span className="text-xs font-medium text-stone-600 dark:text-stone-300">{Math.round(pct)}%</span>}
        </div>
      )}
      <div className={cn('w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden', heights[size])}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className={cn('h-full rounded-full', colors[color])}
        />
      </div>
    </div>
  )
}

interface CircularProgressProps {
  value: number
  size?: number
  strokeWidth?: number
  label?: string
  sublabel?: string
  color?: string
  /** Rendered on a dark panel: light label and faint track. */
  onDark?: boolean
}

export function CircularProgress({ value, size = 80, strokeWidth = 6, label, sublabel, color = '#d97706', onDark = false }: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * radius
  const offset = circ - (Math.min(value, 100) / 100) * circ

  return (
    <div className="relative inline-flex items-center justify-center flex-col">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={onDark ? 'rgba(255,255,255,0.2)' : '#e7e5e4'} strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          strokeLinecap="round"
        />
      </svg>
      {label && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-lg font-bold leading-none ${onDark ? 'text-white' : 'text-stone-700 dark:text-stone-200'}`}>{label}</span>
          {sublabel && <span className={`text-xs mt-0.5 ${onDark ? 'text-stone-300' : 'text-stone-500 dark:text-stone-400'}`}>{sublabel}</span>}
        </div>
      )}
    </div>
  )
}

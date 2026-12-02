import { cn } from '@/lib/utils'

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  size?: 'sm' | 'md'
}

export function Toggle({ checked, onChange, label, description, disabled, size = 'md' }: ToggleProps) {
  const sizes = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', on: 'translate-x-4', off: 'translate-x-0.5' },
    md: { track: 'w-11 h-6', thumb: 'w-5 h-5', on: 'translate-x-5', off: 'translate-x-0.5' },
  }

  const s = sizes[size]

  return (
    <label className={cn('flex items-center justify-between gap-3 cursor-pointer', disabled && 'opacity-50 cursor-not-allowed')}>
      {(label || description) && (
        <div>
          {label && <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{label}</p>}
          {description && <p className="text-xs text-stone-400 dark:text-stone-500">{description}</p>}
        </div>
      )}
      {/* A real <button> so it's keyboard-focusable, and the wrapping <label>
          forwards clicks on the text to it. */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative flex-shrink-0 rounded-full transition-colors duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2',
          s.track,
          checked ? 'bg-amber-500' : 'bg-stone-200 dark:bg-stone-700',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 rounded-full bg-white shadow-sm transition-transform duration-200',
            s.thumb,
            checked ? s.on : s.off,
          )}
        />
      </button>
    </label>
  )
}

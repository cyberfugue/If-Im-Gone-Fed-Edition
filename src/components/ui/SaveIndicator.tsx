import { Cloud, CloudOff } from 'lucide-react'
import { useStore } from '@/store'
import { timeAgo } from '@/lib/utils'

export function SaveIndicator() {
  const isSaving = useStore(s => s.isSaving)
  const lastSaved = useStore(s => s.lastSaved)

  if (isSaving) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-stone-400 animate-pulse-gentle">
        <Cloud className="w-3.5 h-3.5" />
        Saving…
      </span>
    )
  }

  if (!lastSaved) return null

  return (
    <span className="flex items-center gap-1.5 text-xs text-stone-400">
      <Cloud className="w-3.5 h-3.5" />
      Saved {timeAgo(lastSaved)}
    </span>
  )
}

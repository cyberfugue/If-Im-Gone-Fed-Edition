import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { useSettings } from '@/store'
import type { BibleVerse as BibleVerseType } from '@/types'

interface BibleVerseProps {
  verse: BibleVerseType | undefined
  className?: string
  minimal?: boolean
}

export function BibleVerse({ verse, className, minimal }: BibleVerseProps) {
  const { verseMode } = useSettings()

  if (!verse || verseMode === 'hidden') return null

  if (minimal) {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className={`text-xs italic text-stone-400 dark:text-stone-600 text-center ${className ?? ''}`}
      >
        "{verse.text}" — {verse.reference}
      </motion.p>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className={`rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 p-4 ${className ?? ''}`}
    >
      <div className="flex gap-3 items-start">
        <Quote className="w-4 h-4 text-amber-500/70 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-stone-600 dark:text-stone-300 italic leading-relaxed font-serif">
            {verse.text}
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-500 mt-1.5 font-medium not-italic">
            {verse.reference}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

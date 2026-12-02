import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BookOpen, ChevronDown, Phone } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader } from '@/components/ui/EmptyState'
import { Card } from '@/components/ui/Card'
import {
  glossary, goodToKnow, FED_BENEFITS_CENTER_PHONE, AYCO_SURVIVOR_SUPPORT_PHONE, SSA_PHONE,
  type LearnEntry,
} from '@/data/glossary'

function Entry({ entry, open, onToggle }: { entry: LearnEntry; open: boolean; onToggle: () => void }) {
  return (
    <div id={entry.id} className="scroll-mt-24 border-b border-stone-100 dark:border-stone-800 last:border-b-0">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 py-3.5 text-left"
      >
        <span className="font-medium text-sm text-stone-800 dark:text-stone-200">{entry.title}</span>
        <ChevronDown className={`w-4 h-4 text-stone-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-sm text-stone-600 dark:text-stone-300 leading-relaxed">{entry.body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Group({ title, entries, openId, setOpenId }: {
  title: string; entries: LearnEntry[]; openId: string | null; setOpenId: (id: string | null) => void
}) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-3">{title}</h2>
      <Card padding="sm">
        <div className="px-2">
          {entries.map(e => (
            <Entry key={e.id} entry={e} open={openId === e.id} onToggle={() => setOpenId(openId === e.id ? null : e.id)} />
          ))}
        </div>
      </Card>
    </div>
  )
}

const numbers = [
  { label: 'Federal Reserve Benefits Center', phone: FED_BENEFITS_CENTER_PHONE, note: 'Survivor pension, Thrift Plan, insurance, health coverage' },
  { label: 'Ayco SurvivorSupport', phone: AYCO_SURVIVOR_SUPPORT_PHONE, note: 'Free financial counseling — confirm eligibility' },
  { label: 'Social Security', phone: SSA_PHONE, note: 'Report the death; survivor benefits' },
]

export function Learn() {
  const { hash } = useLocation()
  const [openId, setOpenId] = useState<string | null>(null)

  // /learn#probate opens that entry and scrolls to it (used by search results).
  useEffect(() => {
    const id = decodeURIComponent(hash.replace('#', ''))
    if (!id) return
    setOpenId(id)
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [hash])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learn"
        subtitle="Plain-English explanations of words and steps you may come across"
        icon={<BookOpen className="w-5 h-5" />}
      />

      <Card variant="info">
        <h2 className="text-sm font-semibold text-sky-800 dark:text-sky-300 mb-3">Numbers worth knowing</h2>
        <ul className="space-y-3">
          {numbers.map(n => (
            <li key={n.phone} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-stone-800 dark:text-stone-200">{n.label}</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">{n.note}</p>
              </div>
              <a
                href={`tel:${n.phone}`}
                className="flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-300 hover:underline flex-shrink-0"
              >
                <Phone className="w-3.5 h-3.5" /> {n.phone}
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <Group title="Good to know" entries={goodToKnow} openId={openId} setOpenId={setOpenId} />
      <Group title="Words you may hear" entries={glossary} openId={openId} setOpenId={setOpenId} />

      <p className="text-xs text-stone-500 dark:text-stone-400 text-center px-4">
        This is general information, not legal or financial advice. Rules differ by state and plan — check with the Benefits Center, an estate attorney or a fee-only advisor before big decisions.
      </p>
    </div>
  )
}

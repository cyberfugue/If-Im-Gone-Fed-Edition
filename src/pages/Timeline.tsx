import { useState } from 'react'
import { CheckCircle, Circle, Clock, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTasks, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { getVerseByTheme } from '@/data/verses'
import { ProgressBar } from '@/components/ui/Progress'
import type { ChecklistTask } from '@/types'

const phases = [
  { key: '30d', label: 'First 30 Days', color: 'amber', dot: 'bg-amber-500' },
  { key: '90d', label: 'First 90 Days', color: 'sky', dot: 'bg-sky-500' },
  { key: 'later', label: 'Later (No Rush)', color: 'emerald', dot: 'bg-emerald-500' },
] as const

function TaskRow({ task }: { task: ChecklistTask }) {
  const [expanded, setExpanded] = useState(false)
  const toggleTask = useStore(s => s.toggleTask)

  return (
    <div className={`rounded-2xl border transition-all ${
      task.isCompleted ? 'border-emerald-100 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/10' : 'border-stone-100 bg-white dark:border-stone-800 dark:bg-stone-900'
    }`}>
      <div className="flex items-start gap-3 p-4">
        <button onClick={() => toggleTask(task.id)} className="mt-0.5 flex-shrink-0">
          {task.isCompleted ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-stone-300" />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`font-medium text-sm ${task.isCompleted ? 'line-through text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}>
            {task.title}
          </p>
          {task.description && (
            <button onClick={() => setExpanded(v => !v)} className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 mt-0.5">
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? 'Less' : 'Details'}
            </button>
          )}
          <AnimatePresence>
            {expanded && (
              <motion.p
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed bg-stone-50 dark:bg-stone-800 p-3 rounded-xl"
              >
                {task.description}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {task.category && (
          <Badge variant="muted" size="sm" className="flex-shrink-0">{task.category}</Badge>
        )}
      </div>
    </div>
  )
}

export function Timeline() {
  const tasks = useTasks()
  const [openPhase, setOpenPhase] = useState<string>('30d')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100">Looking Ahead</h1>
        <p className="text-stone-500 text-sm mt-1">Big decisions can wait. One thing at a time.</p>
      </div>

      <BibleVerse verse={getVerseByTheme('endurance')} />

      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-2">Take your time</p>
        <p className="text-sm text-amber-700 dark:text-amber-300 leading-relaxed">
          The items on this page are important but not urgent. Give yourself permission to grieve, rest, and recover before tackling these. Seek trusted advisors before major decisions.
        </p>
      </Card>

      {phases.map(phase => {
        const phaseTasks = tasks.filter(t => t.phase === phase.key)
        const done = phaseTasks.filter(t => t.isCompleted).length
        const isOpen = openPhase === phase.key

        return (
          <div key={phase.key}>
            <button
              onClick={() => setOpenPhase(isOpen ? '' : phase.key)}
              className="w-full flex items-center gap-3 mb-3"
            >
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${phase.dot}`} />
              <h2 className="font-semibold text-stone-700 dark:text-stone-300 flex-1 text-left">{phase.label}</h2>
              <Badge variant="default" size="sm">{done}/{phaseTasks.length}</Badge>
              {isOpen ? <ChevronUp className="w-4 h-4 text-stone-300" /> : <ChevronDown className="w-4 h-4 text-stone-300" />}
            </button>

            <ProgressBar
              value={done}
              max={Math.max(phaseTasks.length, 1)}
              size="sm"
              color={done === phaseTasks.length ? 'emerald' : 'amber'}
              className="mb-3"
            />

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-2"
                >
                  {phaseTasks.map(t => <TaskRow key={t.id} task={t} />)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

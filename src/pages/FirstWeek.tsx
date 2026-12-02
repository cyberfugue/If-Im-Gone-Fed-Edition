import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, Circle, ChevronDown, ChevronUp, AlertCircle, ChevronRight } from 'lucide-react'
import { useTasks, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { ProgressBar } from '@/components/ui/Progress'
import { getVerseByTheme } from '@/data/verses'
import type { ChecklistTask } from '@/types'

const categoryColors: Record<string, string> = {
  legal: 'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
  insurance: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  finances: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  government: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
  employer: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
  funeral: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300',
  personal: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  household: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  accounts: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  spiritual: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  housing: 'bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
}

function TaskItem({ task }: { task: ChecklistTask }) {
  const [expanded, setExpanded] = useState(false)
  const toggleTask = useStore(s => s.toggleTask)

  return (
    <div
      className={`rounded-2xl border transition-all ${
        task.isCompleted
          ? 'border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-950/10'
          : 'border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900'
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <button
          onClick={() => toggleTask(task.id)}
          className="mt-0.5 flex-shrink-0 focus:outline-none"
          aria-label={task.isCompleted ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.isCompleted
            ? <CheckCircle className="w-5 h-5 text-emerald-500" />
            : <Circle className="w-5 h-5 text-stone-300 dark:text-stone-600 hover:text-stone-500 transition-colors" />
          }
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <p className={`font-medium text-sm ${task.isCompleted ? 'line-through text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}>
              {task.title}
            </p>
            {task.isUrgent && !task.isCompleted && (
              <span className="text-xs bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 px-1.5 py-0.5 rounded-full font-medium">Urgent</span>
            )}
            {task.category && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${categoryColors[task.category] ?? 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}`}>
                {task.category}
              </span>
            )}
          </div>
          {task.description && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 transition-colors"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? 'Less' : 'Details'}
            </button>
          )}
          {expanded && task.description && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed bg-stone-50 dark:bg-stone-800 p-3 rounded-xl"
            >
              {task.description}
            </motion.p>
          )}
          {task.notes && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 italic">{task.notes}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export function FirstWeek() {
  const tasks = useTasks()
  const navigate = useNavigate()

  const phaseTasks = tasks.filter(t => t.phase === '7d')
  const completed = phaseTasks.filter(t => t.isCompleted).length
  const urgent = phaseTasks.filter(t => t.isUrgent && !t.isCompleted)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100">First 7 Days</h1>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
          One step at a time. Big decisions can wait.
        </p>
      </div>

      {/* Progress */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-stone-700 dark:text-stone-300">This week</h2>
          <Badge variant={completed === phaseTasks.length ? 'success' : 'default'}>
            {completed}/{phaseTasks.length} done
          </Badge>
        </div>
        <ProgressBar
          value={completed}
          max={Math.max(phaseTasks.length, 1)}
          color={completed === phaseTasks.length ? 'emerald' : 'amber'}
        />
        {urgent.length > 0 && (
          <p className="text-xs text-rose-600 dark:text-rose-400 mt-2 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {urgent.length} urgent item{urgent.length > 1 ? 's' : ''} still need{urgent.length === 1 ? 's' : ''} attention
          </p>
        )}
      </Card>

      <div className="rounded-2xl bg-warm-100 dark:bg-stone-800 p-4">
        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
          <strong>This week is hard.</strong> You don't have to do all of these at once. Focus on the urgent ones first, and let trusted people help you with the rest.
        </p>
      </div>

      <BibleVerse verse={getVerseByTheme('strength')} />

      {/* Task list */}
      <div className="space-y-2">
        {phaseTasks.map(task => <TaskItem key={task.id} task={task} />)}
      </div>

      {/* Link to longer-term timeline */}
      <button
        onClick={() => navigate('/timeline')}
        className="w-full flex items-center justify-between p-4 rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-200 dark:hover:border-stone-700 transition-colors text-left"
      >
        <div>
          <p className="font-medium text-sm text-stone-700 dark:text-stone-300">Looking further ahead</p>
          <p className="text-xs text-stone-400 mt-0.5">30-day and 90-day tasks — when you're ready</p>
        </div>
        <ChevronRight className="w-4 h-4 text-stone-300 flex-shrink-0" />
      </button>
    </div>
  )
}

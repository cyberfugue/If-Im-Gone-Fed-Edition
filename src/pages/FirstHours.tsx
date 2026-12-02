import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Phone, Heart, Building2, FileText, CreditCard, Users, Droplets, Wind, CheckCircle, Circle } from 'lucide-react'
import { useTasks, useStore, useContacts } from '@/store'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { contextVerses } from '@/data/verses'

interface CrisisAction {
  id: string
  icon: React.ElementType
  label: string
  sublabel: string
  color: string
  bg: string
  action?: () => void
  href?: string
  taskId?: string
}

export function FirstHours() {
  const tasks = useTasks()
  const toggleTask = useStore(s => s.toggleTask)
  const contacts = useContacts()
  const navigate = useNavigate()
  const [breatheActive, setBreatheActive] = useState(false)

  const phase24Tasks = tasks.filter(t => t.phase === '24h')
  const crisisContacts = contacts.filter(c => c.isBestInCrisis).slice(0, 3)
  const firstContact = crisisContacts[0]

  const actions: CrisisAction[] = [
    {
      id: 'family',
      icon: Users,
      label: 'Call Family',
      sublabel: firstContact ? firstContact.name : 'Your most trusted person',
      color: 'text-sky-700 dark:text-sky-300',
      bg: 'bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-900',
      href: firstContact?.phone ? `tel:${firstContact.phone}` : undefined,
      action: !firstContact?.phone ? () => navigate('/people') : undefined,
    },
    {
      id: 'funeral',
      icon: Building2,
      label: 'Call Funeral Home',
      sublabel: 'See End of Life Wishes',
      color: 'text-stone-700 dark:text-stone-200',
      bg: 'bg-stone-100 border-stone-200 dark:bg-stone-800 dark:border-stone-700',
      action: () => navigate('/wishes'),
    },
    {
      id: 'employer',
      icon: Building2,
      label: 'Notify His Employer',
      sublabel: 'Federal Reserve Bank HR',
      color: 'text-amber-700 dark:text-amber-300',
      bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900',
      action: () => navigate('/employer'),
    },
    {
      id: 'documents',
      icon: FileText,
      label: 'Find the Will',
      sublabel: 'Check the Documents section',
      color: 'text-emerald-700 dark:text-emerald-300',
      bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900',
    },
    {
      id: 'bank',
      icon: CreditCard,
      label: 'Access Bank Funds',
      sublabel: 'Joint accounts are accessible',
      color: 'text-purple-700 dark:text-purple-300',
      bg: 'bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-900',
    },
    {
      id: 'helper',
      icon: Heart,
      label: 'Call a Trusted Helper',
      sublabel: 'You should not be alone',
      color: 'text-rose-700 dark:text-rose-300',
      bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-800 to-rose-950 text-white p-6">
        <p className="text-rose-200 text-sm mb-1">Right now</p>
        <h1 className="text-2xl font-bold mb-2">You are not alone.</h1>
        <p className="text-rose-100 text-sm leading-relaxed">
          These are the only things that matter in the next 24 hours. Everything else can wait.
        </p>
      </div>

      <BibleVerse verse={contextVerses.crisis} />

      {/* Breathe reminder */}
      <motion.button
        onClick={() => setBreatheActive(v => !v)}
        whileTap={{ scale: 0.97 }}
        className="w-full p-4 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 flex items-center gap-4 text-left"
      >
        <motion.div
          animate={breatheActive ? { scale: [1, 1.15, 1] } : {}}
          transition={breatheActive ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : {}}
          className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-950/40 flex items-center justify-center flex-shrink-0"
        >
          <Wind className="w-6 h-6 text-sky-500" />
        </motion.div>
        <div>
          <p className="font-semibold text-stone-700 dark:text-stone-300">Sit down and breathe</p>
          <p className="text-sm text-stone-400">{breatheActive ? 'Breathing slowly… 4 seconds in, 4 seconds out' : 'Tap to start a breathing reminder'}</p>
        </div>
      </motion.button>

      {/* Big action buttons */}
      <div>
        <h2 className="text-sm font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wide mb-3">Do these things</h2>
        <div className="grid grid-cols-2 gap-3">
          {actions.map(action => {
            const Icon = action.icon
            const tileClass = `flex flex-col items-center text-center gap-2 p-4 rounded-2xl border ${action.bg} transition-all cursor-pointer min-h-[100px] justify-center`
            const inner = (
              <>
                <div className={`w-10 h-10 rounded-xl bg-white/70 dark:bg-white/10 flex items-center justify-center ${action.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className={`font-semibold text-sm ${action.color}`}>{action.label}</p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 leading-tight">{action.sublabel}</p>
                </div>
              </>
            )
            return action.href ? (
              <motion.a key={action.id} href={action.href} whileTap={{ scale: 0.96 }} className={tileClass}>
                {inner}
              </motion.a>
            ) : (
              <motion.button key={action.id} onClick={action.action} whileTap={{ scale: 0.96 }} className={tileClass}>
                {inner}
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Water reminder */}
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/40">
        <Droplets className="w-5 h-5 text-sky-500 flex-shrink-0" />
        <p className="text-sm text-sky-700 dark:text-sky-300">
          <strong>Drink water.</strong> Eat something small. Your body needs care right now too.
        </p>
      </div>

      {/* Checklist */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wide">Checklist</h2>
          <span className="text-xs text-stone-400">
            {phase24Tasks.filter(t => t.isCompleted).length}/{phase24Tasks.length} done
          </span>
        </div>
        <div className="space-y-2">
          {phase24Tasks.map(task => (
            <button
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className="w-full flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 text-left hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
            >
              <div className="mt-0.5 flex-shrink-0">
                {task.isCompleted
                  ? <CheckCircle className="w-5 h-5 text-emerald-500" />
                  : <Circle className="w-5 h-5 text-stone-300" />
                }
              </div>
              <div className="flex-1">
                <p className={`font-medium text-sm ${task.isCompleted ? 'line-through text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}>
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-xs text-stone-400 mt-1 leading-relaxed">{task.description}</p>
                )}
              </div>
              {task.isUrgent && !task.isCompleted && (
                <span className="text-xs bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 px-2 py-0.5 rounded-full font-medium flex-shrink-0">Urgent</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-stone-50 dark:bg-stone-800 p-4 text-center">
        <p className="text-sm text-stone-500 dark:text-stone-400 italic">
          "You don't have to have all the answers today. Just take the next step."
        </p>
      </div>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle, ChevronRight, Heart, Clock,
  Users, FileText, DollarSign, Key, HelpCircle,
  CheckCircle, Circle, AlertCircle,
} from 'lucide-react'
import { useStore, useSettings, useTasks, useContacts, useDocuments } from '@/store'
import { useProgress } from '@/hooks/useProgress'
import { Card } from '@/components/ui/Card'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { CircularProgress, ProgressBar } from '@/components/ui/Progress'
import { Badge } from '@/components/ui/Badge'
import { contextVerses } from '@/data/verses'
import { formatDateShort } from '@/lib/utils'
import { DataSafetyCard } from '@/components/security/DataSafetyCard'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export function Dashboard() {
  const navigate = useNavigate()
  const settings = useSettings()
  const tasks = useTasks()
  const contacts = useContacts()
  const documents = useDocuments()
  const progress = useProgress()

  const spouseName = settings.spouseName || 'there'
  const ownerName = settings.ownerName || 'Your husband'

  const urgentTasks = tasks.filter(t => t.phase === '24h' && !t.isCompleted && t.isUrgent)
  const nextTasks = tasks.filter(t => t.phase === '24h' && !t.isCompleted).slice(0, 3)
  const crisisContacts = contacts.filter(c => c.isBestInCrisis).slice(0, 3)
  const critDocs = documents.filter(d => d.importance === 'critical').slice(0, 4)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">

      {/* Hero greeting */}
      <motion.div variants={item}>
        <div className="hc-on-dark rounded-3xl bg-gradient-to-br from-stone-700 to-stone-900 text-white p-6 shadow-soft-lg">
          <p className="text-stone-300 text-sm mb-1">{greeting}, {spouseName}</p>
          <h1 className="text-2xl font-bold leading-snug mb-3">
            {ownerName} prepared this for you.
          </h1>
          <p className="text-stone-300 text-sm leading-relaxed">
            You do not need to do everything today. Take one step at a time. Everything you need is here.
          </p>

          <div className="mt-5 flex items-center gap-4">
            <CircularProgress
              value={progress.overall}
              size={64}
              strokeWidth={5}
              label={`${progress.overall}%`}
              sublabel="ready"
              onDark
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-white mb-1">Plan Readiness</p>
              <p className="text-xs text-stone-400">
                {progress.missingCritical.length > 0
                  ? `${progress.missingCritical.length} item${progress.missingCritical.length > 1 ? 's' : ''} still need attention`
                  : 'All critical items documented'}
              </p>
              {progress.missingCritical.slice(0, 2).map((m, i) => (
                <p key={i} className="text-xs text-amber-400 mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" /> {m}
                </p>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Emergency button */}
      <motion.div variants={item}>
        <button
          onClick={() => navigate('/crisis')}
          className="w-full flex items-center justify-between gap-4 bg-rose-700 hover:bg-rose-800 text-white p-5 rounded-2xl shadow-soft transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="font-bold text-base">First 24 Hours Guide</p>
              <p className="text-rose-200 text-sm">Step-by-step for right now</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-300" />
        </button>
      </motion.div>

      {/* "I don't know where to start" */}
      <motion.div variants={item}>
        <button
          onClick={() => navigate('/overwhelmed')}
          className="w-full flex items-center justify-between gap-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 p-4 rounded-2xl transition-all hover:bg-amber-100 dark:hover:bg-amber-950/50 active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="font-medium text-sm">I don't know where to start</p>
          </div>
          <ChevronRight className="w-4 h-4 text-amber-500" />
        </button>
      </motion.div>

      {/* Bible verse */}
      <motion.div variants={item}>
        <BibleVerse verse={contextVerses.home} />
      </motion.div>

      {/* Next steps */}
      {nextTasks.length > 0 && (
        <motion.div variants={item}>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-stone-800 dark:text-stone-200">Most important right now</h2>
              <Badge variant="warm">{urgentTasks.length} urgent</Badge>
            </div>
            <div className="space-y-3">
              {nextTasks.map(task => (
                <button
                  key={task.id}
                  onClick={() => navigate('/crisis')}
                  className="w-full flex items-start gap-3 text-left hover:bg-stone-50 dark:hover:bg-stone-800/50 -mx-1 px-1 py-2 rounded-xl transition-colors"
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {task.isCompleted
                      ? <CheckCircle className="w-5 h-5 text-emerald-500" />
                      : <Circle className="w-5 h-5 text-stone-300" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.isCompleted ? 'line-through text-stone-400' : 'text-stone-700 dark:text-stone-300'}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-stone-400 mt-0.5 line-clamp-1">{task.description}</p>
                  </div>
                  {task.isUrgent && !task.isCompleted && (
                    <Badge variant="critical" dot size="sm">Urgent</Badge>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => navigate('/crisis')}
              className="mt-4 text-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 flex items-center gap-1 transition-colors"
            >
              See full checklist <ChevronRight className="w-3 h-3" />
            </button>
          </Card>
        </motion.div>
      )}

      {/* Quick access grid */}
      <motion.div variants={item}>
        <h2 className="font-semibold text-stone-700 dark:text-stone-300 mb-3 text-sm uppercase tracking-wide">Quick Access</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Users, label: 'People to Call', path: '/people', color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-950/30', border: 'border-sky-100 dark:border-sky-900/40', sub: `${contacts.length} contacts` },
            { icon: FileText, label: 'Documents', path: '/documents', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-100 dark:border-emerald-900/40', sub: `${documents.filter(d => d.isLocated).length}/${documents.length} located` },
            { icon: DollarSign, label: 'Money', path: '/money', color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-100 dark:border-amber-900/40', sub: 'Bills & income' },
            { icon: Key, label: 'Account Access', path: '/accounts', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-100 dark:border-purple-900/40', sub: 'Passwords & recovery' },
            { icon: Heart, label: 'Letters', path: '/letters', color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-100 dark:border-rose-900/40', sub: 'Personal messages' },
            { icon: Clock, label: 'Timeline', path: '/timeline', color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950/30', border: 'border-teal-100 dark:border-teal-900/40', sub: 'Coming weeks' },
          ].map(({ icon: Icon, label, path, color, bg, border, sub }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-start gap-2 p-4 rounded-2xl border ${bg} ${border} hover:shadow-soft transition-all active:scale-[0.97] text-left`}
            >
              <Icon className={`w-5 h-5 ${color}`} />
              <div>
                <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">{label}</p>
                <p className="text-xs text-stone-400 mt-0.5">{sub}</p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Crisis contacts */}
      {crisisContacts.length > 0 && (
        <motion.div variants={item}>
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-stone-800 dark:text-stone-200">Call first</h2>
              <button onClick={() => navigate('/people')} className="text-xs text-stone-400 hover:text-stone-600 flex items-center gap-0.5">
                All people <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-2">
              {crisisContacts.map(c => (
                <a
                  key={c.id}
                  href={`tel:${c.phone}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 font-semibold text-sm flex-shrink-0">
                    {c.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{c.name}</p>
                    <p className="text-xs text-stone-400">{c.phone || c.email || c.relationship}</p>
                  </div>
                  {c.phone && (
                    <span className="text-xs text-sky-600 dark:text-sky-400 font-medium">Call</span>
                  )}
                </a>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Progress breakdown */}
      <motion.div variants={item}>
        <Card>
          <h2 className="font-semibold text-stone-800 dark:text-stone-200 mb-4">Plan completeness</h2>
          <div className="space-y-3">
            {[
              { label: 'Contacts', value: progress.contacts },
              { label: 'Documents', value: progress.documents },
              { label: 'Account Access', value: progress.accounts },
              { label: 'Finances', value: progress.financials },
              { label: 'Employer Info', value: progress.employer },
              { label: 'Letters', value: progress.letters },
            ].map(({ label, value }) => (
              <ProgressBar
                key={label}
                value={value}
                label={label}
                showPercent
                size="sm"
                color={value >= 70 ? 'emerald' : value >= 40 ? 'amber' : 'rose'}
              />
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Backup / storage reminder (only when something needs attention) */}
      <motion.div variants={item}>
        <DataSafetyCard />
      </motion.div>

      <motion.div variants={item} className="text-center pb-4">
        <p className="text-xs text-stone-400">All information is stored privately on this device.</p>
        <p className="text-xs text-stone-400">Nothing is sent anywhere.</p>
      </motion.div>
    </motion.div>
  )
}

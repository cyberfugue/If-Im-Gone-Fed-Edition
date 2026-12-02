import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { contextVerses } from '@/data/verses'
import { useSettings } from '@/store'
import type { OverwhelmNeed } from '@/types'

interface Need {
  id: OverwhelmNeed
  label: string
  emoji: string
}

const needs: Need[] = [
  { id: 'money', label: 'I need to understand money and bills', emoji: '💰' },
  { id: 'people', label: 'I need someone to call', emoji: '📞' },
  { id: 'funeral', label: 'I need to handle the funeral', emoji: '🕊️' },
  { id: 'documents', label: 'I need to find important documents', emoji: '📋' },
  { id: 'house', label: 'I need help with the house', emoji: '🏠' },
  { id: 'scared', label: "I'm scared and overwhelmed", emoji: '🙏' },
  { id: 'help_now', label: 'I need help right now', emoji: '🆘' },
  { id: 'next_step', label: 'Just tell me one next step', emoji: '👣' },
]

const routes: Record<OverwhelmNeed, string> = {
  money: '/money',
  people: '/people',
  funeral: '/wishes',
  documents: '/documents',
  house: '/property',
  scared: '/crisis',
  help_now: '/crisis',
  next_step: '/week',
}

const guidance: Record<OverwhelmNeed, { title: string; steps: string[]; verse?: boolean }> = {
  money: {
    title: "Here's what matters most about money right now",
    steps: [
      "Keep housing payments current. Everything else can wait a billing cycle.",
      "Do not make any large financial decisions for at least 30 days.",
      "Call his employer's HR to start the survivor benefit process.",
      "Contact Social Security at 1-800-772-1213 about survivor benefits.",
      "Your bank can help you access joint accounts with a death certificate.",
    ],
  },
  people: {
    title: "You should not be alone right now",
    steps: [
      "Call the person marked 'best in crisis' in the People section.",
      "Call your pastor or church family.",
      "Let someone come to you — accept the offer to be present.",
      "You don't have to explain everything. Just say 'I need someone here.'",
    ],
    verse: true,
  },
  funeral: {
    title: "One step at a time for the funeral",
    steps: [
      "You don't have to decide everything today.",
      "Call a funeral home to begin — they will guide you through every step.",
      "Check the End of Life Wishes section for his preferences.",
      "Let family and church friends help carry this.",
      "The obituary can be written together with people who loved him.",
    ],
  },
  documents: {
    title: "Finding the most important documents",
    steps: [
      "Start with the will — check the home safe, filing cabinet, or attorney.",
      "You'll need the marriage certificate for most survivor claims.",
      "Life insurance policy number is needed to file a claim.",
      "Social Security cards are needed for government benefits.",
      "Obtain 10-15 certified death certificates from the funeral home.",
    ],
  },
  house: {
    title: "The house is okay right now",
    steps: [
      "Your home is safe. You don't need to make any decisions today.",
      "Confirm the mortgage payment is current or on autopay.",
      "Don't let homeowner insurance lapse — call the company if needed.",
      "The House & Property section has all the utility and lender contacts.",
      "Big decisions about housing can wait for months — there's no rush.",
    ],
  },
  scared: {
    title: "It is okay to be scared. You are not alone.",
    steps: [
      "Take one breath. You don't have to do everything today.",
      "Call someone who loves you. Let them come.",
      "You are stronger than you know right now.",
      "The app will guide you. Everything is organized for you.",
      "God is present in this moment, even when it doesn't feel like it.",
    ],
    verse: true,
  },
  help_now: {
    title: "Here's what you need to do right now",
    steps: [
      "Call the first person on your crisis contacts list.",
      "If someone is with you — stay with them. You should not be alone.",
      "Go to the First 24 Hours section for the most immediate steps.",
      "Everything else can wait. Right now, people matter more than paperwork.",
    ],
    verse: true,
  },
  next_step: {
    title: "The one next step",
    steps: [
      "Open the First 24 Hours section.",
      "Look at the first unchecked item on the list.",
      "Do only that one thing.",
      "Then come back here. One step at a time.",
    ],
  },
}

export function OverwhelmMode() {
  const navigate = useNavigate()
  const settings = useSettings()
  const [selected, setSelected] = useState<OverwhelmNeed | null>(null)

  const info = selected ? guidance[selected] : null

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center pt-4">
        <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7 text-amber-600" />
        </div>
        <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-200 mb-2">
          You can do this.
        </h1>
        <p className="text-stone-500 dark:text-stone-400 leading-relaxed">
          Tell me what you need right now, and I'll show you exactly where to go.
        </p>
      </div>

      <BibleVerse verse={contextVerses.overwhelmed} />

      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div
            key="choices"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2"
          >
            <p className="text-sm font-semibold text-stone-500 text-center">What do you need right now?</p>
            {needs.map(need => (
              <motion.button
                key={need.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(need.id)}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 hover:border-amber-200 dark:hover:border-amber-800 hover:shadow-soft text-left transition-all"
              >
                <span className="text-2xl">{need.emoji}</span>
                <span className="flex-1 font-medium text-stone-700 dark:text-stone-300">{need.label}</span>
                <ChevronRight className="w-4 h-4 text-stone-300 flex-shrink-0" />
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="guidance"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <button
              onClick={() => setSelected(null)}
              className="flex items-center gap-1 text-sm text-stone-400 hover:text-stone-600 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-100 dark:border-stone-800 p-6">
              <h2 className="text-lg font-bold text-stone-800 dark:text-stone-200 mb-4 leading-tight">
                {info?.title}
              </h2>
              <ol className="space-y-3">
                {info?.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            {info?.verse && (
              <BibleVerse verse={contextVerses.grief} />
            )}

            <button
              onClick={() => navigate(routes[selected])}
              className="w-full flex items-center justify-center gap-2 bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 font-medium py-3.5 rounded-2xl hover:bg-stone-700 dark:hover:bg-stone-300 transition-colors"
            >
              Go to the {needs.find(n => n.id === selected)?.label.replace("I need to ", "").replace("I'm ", "").replace("I need ", "")} section
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center pb-4">
        <p className="text-xs text-stone-400 italic">
          "{settings.ownerName || 'Your husband'} prepared all of this for you. You are not alone."
        </p>
      </div>
    </div>
  )
}

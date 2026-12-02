import { useState } from 'react'
import { Heart, Plus, Pin, Download, Trash2, Edit3, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useLetters, useStore, useSettings } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { BibleVerse } from '@/components/ui/BibleVerse'
import { useToast } from '@/components/ui/Toast'
import { contextVerses } from '@/data/verses'
import { generateLetter } from '@/lib/pdfLazy'
import { formatDateShort } from '@/lib/utils'
import type { Letter, LetterCategory } from '@/types'

const categoryLabels: Record<LetterCategory, string> = {
  wife: 'To My Wife', children: 'To My Children', anniversary: 'Anniversary',
  blessing: 'Blessing', values: 'Values & Legacy', instructions: 'Practical Instructions',
  apology: 'Forgiveness & Apology', gratitude: 'Gratitude', other: 'Other',
}

const categoryColors: Record<LetterCategory, string> = {
  wife: 'critical', children: 'info', anniversary: 'warm', blessing: 'success',
  values: 'warning', instructions: 'default', apology: 'info', gratitude: 'warm', other: 'muted',
} as any

function LetterCard({ letter, onEdit, onDelete }: { letter: Letter; onEdit: () => void; onDelete: () => void }) {
  const settings = useSettings()
  const { toast } = useToast()
  const downloadPdf = () => {
    generateLetter(letter.title, letter.content, letter.recipient, settings.appName)
      .catch(() => toast('Could not create the PDF. Check your internet connection and try again.', 'error'))
  }
  const [reading, setReading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <>
      <div className="rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden">
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <Badge variant={(categoryColors[letter.category] as any) ?? 'default'} size="sm">
                  {categoryLabels[letter.category]}
                </Badge>
                {letter.isPinned && <Pin className="w-3.5 h-3.5 text-amber-500" />}
              </div>
              <h3 className="font-semibold text-stone-800 dark:text-stone-200 leading-tight">{letter.title}</h3>
              {letter.recipient && (
                <p className="text-xs text-stone-400 mt-0.5">To: {letter.recipient}</p>
              )}
            </div>
          </div>

          {letter.content && (
            <p className="text-sm text-stone-500 dark:text-stone-400 line-clamp-2 font-serif italic leading-relaxed">
              {letter.content.substring(0, 140)}{letter.content.length > 140 ? '…' : ''}
            </p>
          )}

          <div className="flex items-center justify-between mt-4">
            <p className="text-xs text-stone-400">{formatDateShort(letter.updatedAt)}</p>
            <div className="flex gap-2">
              <button
                onClick={downloadPdf}
                className="text-xs text-stone-400 hover:text-stone-600 flex items-center gap-1 transition-colors"
              >
                <Download className="w-3 h-3" /> PDF
              </button>
              <button onClick={onEdit} className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                <Edit3 className="w-3 h-3" /> Edit
              </button>
              <button onClick={() => setConfirmDelete(true)} className="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors">
                <Trash2 className="w-3 h-3" /> Delete
              </button>
              <button onClick={() => setReading(true)} className="text-xs text-amber-600 hover:text-amber-700 flex items-center gap-1 font-medium transition-colors">
                Read <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Read modal */}
      <Modal open={reading} onClose={() => setReading(false)} title={letter.title} subtitle={letter.recipient ? `To: ${letter.recipient}` : undefined} size="lg">
        <div className="prose prose-stone max-w-none">
          <p className="text-base text-stone-700 dark:text-stone-300 leading-relaxed font-serif whitespace-pre-wrap">
            {letter.content || 'This letter has no content yet.'}
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={downloadPdf}
            icon={<Download className="w-4 h-4" />}
          >
            Download PDF
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={onDelete}
        title="Delete letter?"
        message={`Delete "${letter.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </>
  )
}

const defaultForm = (): Omit<Letter, 'id' | 'createdAt' | 'updatedAt'> => ({
  title: '', recipient: '', category: 'wife', content: '', isPinned: false,
})

export function LettersLegacy() {
  const letters = useLetters()
  const addLetter = useStore(s => s.addLetter)
  const updateLetter = useStore(s => s.updateLetter)
  const deleteLetter = useStore(s => s.deleteLetter)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(defaultForm())

  function openAdd() {
    setEditId(null)
    setForm(defaultForm())
    setShowForm(true)
  }

  function openEdit(letter: Letter) {
    setEditId(letter.id)
    setForm({ title: letter.title, recipient: letter.recipient, category: letter.category, content: letter.content, isPinned: letter.isPinned })
    setShowForm(true)
  }

  function handleSave() {
    if (!form.title) return
    if (editId) {
      updateLetter(editId, form)
    } else {
      addLetter(form)
    }
    setShowForm(false)
    setEditId(null)
  }

  const sorted = [...letters].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Letters & Legacy"
        subtitle="Words that will matter most"
        icon={<Heart className="w-5 h-5" />}
        action={<Button size="sm" onClick={openAdd} icon={<Plus className="w-4 h-4" />}>Write</Button>}
      />

      <BibleVerse verse={contextVerses.letters} />

      {/* Prompt cards */}
      {letters.length === 0 && (
        <div className="grid grid-cols-1 gap-3">
          {[
            { icon: '❤️', title: 'Letter to your wife', desc: 'Tell her what she meant to you. What you want her to know. What you\'re most proud of together.', cat: 'wife' as const },
            { icon: '🙏', title: 'What I believe', desc: 'Your faith, values, and what matters most in life.', cat: 'values' as const },
            { icon: '📋', title: 'Practical instructions', desc: 'Things that aren\'t obvious — preferences, things to know, wisdom for navigating this.', cat: 'instructions' as const },
          ].map(p => (
            <button
              key={p.cat}
              onClick={() => { setForm({ ...defaultForm(), title: p.title, category: p.cat }); setShowForm(true) }}
              className="flex items-start gap-3 p-4 rounded-2xl border border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors text-left"
            >
              <span className="text-2xl flex-shrink-0">{p.icon}</span>
              <div>
                <p className="font-medium text-stone-700 dark:text-stone-300">{p.title}</p>
                <p className="text-sm text-stone-400 mt-0.5 leading-relaxed">{p.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-300 flex-shrink-0 mt-1 ml-auto" />
            </button>
          ))}
        </div>
      )}

      {sorted.length > 0 && (
        <div className="space-y-3">
          {sorted.map(l => (
            <LetterCard
              key={l.id}
              letter={l}
              onEdit={() => openEdit(l)}
              onDelete={() => deleteLetter(l.id)}
            />
          ))}
          <Button variant="secondary" onClick={openAdd} icon={<Plus className="w-4 h-4" />} fullWidth>
            Write another letter
          </Button>
        </div>
      )}

      {/* Write / Edit modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editId ? 'Edit Letter' : 'Write a Letter'}
        size="lg"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title} icon={<Heart className="w-4 h-4" />}>Save Letter</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Type"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value as LetterCategory }))}
              options={Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))}
            />
            <Input label="To (recipient)" value={form.recipient} onChange={e => setForm(f => ({ ...f, recipient: e.target.value }))} placeholder="e.g. My love, Sarah" />
          </div>
          <Input label="Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. What I Want You to Know" />
          <Textarea
            label="Letter"
            value={form.content}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            rows={16}
            placeholder="Write from the heart. Take your time. This is for her."
            className="font-serif text-base leading-relaxed"
          />
        </div>
      </Modal>
    </div>
  )
}

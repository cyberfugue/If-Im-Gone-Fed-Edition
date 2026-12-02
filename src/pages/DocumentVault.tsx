import { useState, useRef } from 'react'
import { FileText, CheckCircle, Circle, Plus, ChevronDown, ChevronUp, Trash2, AlertCircle, FolderOpen, Edit2, Paperclip, X, Download } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDocuments, useStore } from '@/store'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { EmptyState, PageHeader } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/Progress'
import { documentCategoryLabel } from '@/lib/utils'
import { getFile } from '@/lib/db'
import { saveFile } from '@/lib/files'
import type { Document, DocumentCategory } from '@/types'

const importanceColors = { critical: 'critical', important: 'warning', helpful: 'muted' } as const

const MAX_FILE_BYTES = 10 * 1024 * 1024

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const categoryGroups: { label: string; categories: DocumentCategory[] }[] = [
  { label: 'Identity', categories: ['identity'] },
  { label: 'Legal', categories: ['legal'] },
  { label: 'Financial & Insurance', categories: ['financial', 'insurance'] },
  { label: 'Property', categories: ['property'] },
  { label: 'Medical & Tax', categories: ['medical', 'tax', 'employment', 'military', 'other'] },
]

function DocumentRow({ doc, onEdit }: { doc: Document; onEdit: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const updateDocument = useStore(s => s.updateDocument)
  const attachFile = useStore(s => s.attachFile)
  const removeFile = useStore(s => s.removeFile)
  const deleteDocument = useStore(s => s.deleteDocument)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_FILE_BYTES) {
      setFileError('File must be under 10 MB.')
      e.target.value = ''
      return
    }
    setFileError(null)
    e.target.value = ''
    try {
      const base64 = await readFileAsBase64(file)
      await attachFile(doc.id, { name: file.name, type: file.type, data: base64 })
    } catch (err) {
      console.error('Attach failed', err)
      setFileError('Could not save this file on the device. It may be too large for the space available.')
    }
  }

  async function removeAttachment() {
    try {
      await removeFile(doc.id)
    } catch {
      setFileError('Could not remove the file. Please try again.')
    }
  }

  async function saveAttachment() {
    setFileError(null)
    try {
      const file = await getFile(doc.id)
      if (!file) {
        setFileError('This file isn’t stored on this device (it may have come from an older backup). Attach it again.')
        return
      }
      const bytes = Uint8Array.from(atob(file.data), c => c.charCodeAt(0))
      await saveFile(new Blob([bytes], { type: file.type || 'application/octet-stream' }), file.name)
    } catch (err) {
      console.error('Open file failed', err)
      setFileError('Could not open the file.')
    }
  }

  return (
    <>
      <div className={`rounded-2xl border transition-all ${
        doc.isLocated
          ? 'border-emerald-100 dark:border-emerald-900/30 bg-white dark:bg-stone-900'
          : doc.importance === 'critical'
          ? 'border-rose-100 dark:border-rose-900/30 bg-white dark:bg-stone-900'
          : 'border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-900'
      }`}>
        <button onClick={() => setExpanded(v => !v)} className="w-full flex items-start gap-3 p-4 text-left">
          <div className="mt-0.5 flex-shrink-0">
            {doc.isLocated
              ? <CheckCircle className="w-5 h-5 text-emerald-500" />
              : doc.importance === 'critical'
              ? <AlertCircle className="w-5 h-5 text-rose-400" />
              : <Circle className="w-5 h-5 text-stone-300" />
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-medium text-sm text-stone-700 dark:text-stone-300">{doc.name}</p>
              <Badge variant={importanceColors[doc.importance]}>{doc.importance}</Badge>
              <Badge variant="default" size="sm">{documentCategoryLabel(doc.category)}</Badge>
            </div>
            <p className="text-xs text-stone-400 mt-0.5 leading-relaxed">
              {doc.physicalLocation ? doc.physicalLocation : doc.isLocated ? 'Location confirmed' : 'Location not yet noted'}
            </p>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-stone-300 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-stone-300 flex-shrink-0" />}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-stone-50 dark:border-stone-800"
            >
              <div className="px-4 py-3 space-y-3">
                <Input
                  label="Physical Location"
                  value={doc.physicalLocation}
                  onChange={e => updateDocument(doc.id, { physicalLocation: e.target.value })}
                  placeholder="e.g. Home safe, top shelf of filing cabinet"
                />
                <Input
                  label="Digital Location"
                  value={doc.digitalLocation}
                  onChange={e => updateDocument(doc.id, { digitalLocation: e.target.value })}
                  placeholder="e.g. iCloud folder, password manager attachment"
                />
                {doc.notes && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 rounded-xl p-3">
                    <p className="text-xs text-amber-700 dark:text-amber-300">{doc.notes}</p>
                  </div>
                )}
                {/* File attachment */}
                <div>
                  {doc.fileName ? (
                    <div className="flex items-center gap-2 bg-stone-50 dark:bg-stone-800 rounded-xl px-3 py-2">
                      <Paperclip className="w-4 h-4 text-stone-400 flex-shrink-0" />
                      <span className="text-sm text-stone-700 dark:text-stone-300 truncate flex-1 min-w-0">{doc.fileName}</span>
                      <button
                        onClick={saveAttachment}
                        className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors flex-shrink-0"
                      >
                        <Download className="w-3 h-3" /> Save
                      </button>
                      <button onClick={removeAttachment} aria-label="Remove attached file" className="text-stone-300 hover:text-rose-400 transition-colors flex-shrink-0 ml-1">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png,.heic,.gif,.doc,.docx,.txt"
                        onChange={handleFileChange}
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-sky-500 transition-colors"
                      >
                        <Paperclip className="w-3.5 h-3.5" /> Attach a file
                      </button>
                    </div>
                  )}
                  {fileError && <p className="text-xs text-rose-500 mt-1">{fileError}</p>}
                </div>

                <div className="flex items-center justify-between">
                  <Toggle
                    checked={doc.isLocated}
                    onChange={v => updateDocument(doc.id, { isLocated: v })}
                    label="Location confirmed"
                    size="sm"
                  />
                  <div className="flex gap-3">
                    <button onClick={onEdit} className="text-xs text-sky-500 hover:text-sky-600 flex items-center gap-1 transition-colors">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    {(doc as any).isCustom && (
                      <button onClick={() => setConfirmDelete(true)} className="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors">
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteDocument(doc.id)}
        title="Remove document?"
        message={`Remove "${doc.name}" from your documents list?`}
        confirmLabel="Remove"
        danger
      />
    </>
  )
}

type DocForm = Omit<Document, 'id' | 'updatedAt'>

const defaultForm = (): DocForm => ({
  name: '', category: 'other', physicalLocation: '', digitalLocation: '',
  notes: '', isLocated: false, isOriginalFound: false, importance: 'important',
})

export function DocumentVault() {
  const documents = useDocuments()
  const addDocument = useStore(s => s.addDocument)
  const updateDocument = useStore(s => s.updateDocument)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(defaultForm())
  const [filter, setFilter] = useState<'all' | 'missing'>('all')

  const located = documents.filter(d => d.isLocated).length
  const criticalMissing = documents.filter(d => d.importance === 'critical' && !d.isLocated)
  const visible = filter === 'missing' ? documents.filter(d => !d.isLocated) : documents

  function openAdd() { setEditId(null); setForm(defaultForm()); setShowForm(true) }
  function openEdit(doc: Document) {
    setEditId(doc.id)
    setForm({
      name: doc.name, category: doc.category, physicalLocation: doc.physicalLocation,
      digitalLocation: doc.digitalLocation, notes: doc.notes,
      isLocated: doc.isLocated, isOriginalFound: doc.isOriginalFound, importance: doc.importance,
    })
    setShowForm(true)
  }

  function handleSave() {
    if (!form.name) return
    if (editId) {
      updateDocument(editId, form)
    } else {
      addDocument({ ...form, isCustom: true } as any)
    }
    setShowForm(false)
    setEditId(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        subtitle="Where to find everything important"
        icon={<FileText className="w-5 h-5" />}
        action={<Button size="sm" onClick={openAdd} icon={<Plus className="w-4 h-4" />}>Add</Button>}
      />

      {/* Progress */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="font-semibold text-stone-700 dark:text-stone-300">Locations confirmed</p>
          <Badge variant={located === documents.length ? 'success' : 'warning'}>{located}/{documents.length}</Badge>
        </div>
        <ProgressBar value={located} max={Math.max(documents.length, 1)} color={located === documents.length ? 'emerald' : 'amber'} />
        {criticalMissing.length > 0 && (
          <div className="mt-3 space-y-1">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Critical documents without location:
            </p>
            {criticalMissing.map(d => (
              <p key={d.id} className="text-xs text-rose-500 ml-4">• {d.name}</p>
            ))}
          </div>
        )}
      </Card>

      {/* Guidance */}
      <Card variant="warm">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-400 mb-1">How to use this section</p>
        <p className="text-sm text-amber-700 dark:text-amber-300 leading-relaxed">
          Note where physical or digital copies are located — or attach a scanned copy directly. Files are stored privately on this device only, never uploaded anywhere.
        </p>
      </Card>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'missing'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-800'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-500 hover:text-stone-700'
            }`}
          >
            {f === 'all' ? `All (${documents.length})` : `Need Location (${documents.filter(d => !d.isLocated).length})`}
          </button>
        ))}
      </div>

      {/* Document list */}
      {visible.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="w-6 h-6" />}
          title="All locations confirmed"
          description="Every document has a noted location. Great work."
        />
      ) : (
        <div className="space-y-2">
          {visible.map(doc => <DocumentRow key={doc.id} doc={doc} onEdit={() => openEdit(doc)} />)}
        </div>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editId ? 'Edit Document' : 'Add Document'}
        size="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name}>{editId ? 'Save Changes' : 'Add Document'}</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input label="Document Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Category"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value as DocumentCategory }))}
              options={[
                { value: 'identity', label: 'Identity' }, { value: 'legal', label: 'Legal' },
                { value: 'financial', label: 'Financial' }, { value: 'insurance', label: 'Insurance' },
                { value: 'property', label: 'Property' }, { value: 'medical', label: 'Medical' },
                { value: 'tax', label: 'Tax' }, { value: 'employment', label: 'Employment' },
                { value: 'military', label: 'Military' }, { value: 'other', label: 'Other' },
              ]}
            />
            <Select
              label="Importance"
              value={form.importance}
              onChange={e => setForm(f => ({ ...f, importance: e.target.value as any }))}
              options={[
                { value: 'critical', label: 'Critical' },
                { value: 'important', label: 'Important' },
                { value: 'helpful', label: 'Helpful' },
              ]}
            />
          </div>
          <Input label="Physical Location" value={form.physicalLocation} onChange={e => setForm(f => ({ ...f, physicalLocation: e.target.value }))} placeholder="e.g. Home safe, filing cabinet" />
          <Input label="Digital Location" value={form.digitalLocation} onChange={e => setForm(f => ({ ...f, digitalLocation: e.target.value }))} placeholder="e.g. iCloud, Google Drive folder" />
          <Textarea label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
        </div>
      </Modal>
    </div>
  )
}

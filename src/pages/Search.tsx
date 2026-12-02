import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, FileText, DollarSign, Key, Heart, CheckCircle, User, Home, Briefcase, Feather, Activity, BookOpen } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import type { SearchResult } from '@/types'

const typeIcons: Record<SearchResult['type'], React.ElementType> = {
  contact: User,
  document: FileText,
  account: Key,
  financial: DollarSign,
  letter: Heart,
  task: CheckCircle,
  property: Home,
  employer: Briefcase,
  wishes: Feather,
  incapacitated: Activity,
  learn: BookOpen,
}

const typeLabels: Record<SearchResult['type'], string> = {
  contact: 'Contact',
  document: 'Document',
  account: 'Account',
  financial: 'Money',
  letter: 'Letter',
  task: 'Checklist',
  property: 'Property',
  employer: 'Employer',
  wishes: 'Wishes',
  incapacitated: 'If incapacitated',
  learn: 'Learn',
}

const typeBadgeColors: Record<SearchResult['type'], string> = {
  contact: 'bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
  document: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  account: 'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
  financial: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  letter: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  task: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300',
  property: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
  employer: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  wishes: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
  incapacitated: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  learn: 'bg-lime-100 text-lime-800 dark:bg-lime-950/50 dark:text-lime-300',
}

export function Search() {
  const [query, setQuery] = useState('')
  const results = useSearch(query)
  const navigate = useNavigate()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100">Search</h1>

      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search names, phone numbers, policies, wishes…"
          className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-colors"
          autoFocus
        />
      </div>

      {query.length >= 2 && results.length === 0 && (
        <div className="text-center py-10 text-stone-400">
          <p className="text-sm">No results for “{query}”</p>
          <p className="text-xs mt-1">Try fewer or different words.</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-stone-400">{results.length} result{results.length !== 1 ? 's' : ''}</p>
          {results.map(result => {
            const Icon = typeIcons[result.type]
            return (
              <button
                key={`${result.type}-${result.id}`}
                onClick={() => navigate(result.route)}
                className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-100 dark:border-stone-800 hover:border-stone-200 dark:hover:border-stone-700 hover:shadow-soft text-left transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-stone-700 dark:text-stone-300 truncate">{result.title}</p>
                  <p className="text-xs text-stone-400 truncate">{result.subtitle}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${typeBadgeColors[result.type]}`}>
                  {typeLabels[result.type]}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {!query && (
        <div className="text-center py-10">
          <SearchIcon className="w-8 h-8 text-stone-200 dark:text-stone-700 mx-auto mb-3" />
          <p className="text-sm text-stone-400">Search across all your information</p>
          <p className="text-xs text-stone-300 dark:text-stone-600 mt-1">Contacts, documents, accounts, money, property, employer benefits, wishes, letters and checklists</p>
        </div>
      )}
    </div>
  )
}

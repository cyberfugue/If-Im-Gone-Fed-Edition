import type { AppState } from '@/types'
import type { AccessCardOptions } from '@/lib/pdf'

// The PDF code (jsPDF and its helpers) is large and only needed when someone
// exports a PDF, so it's loaded on first use instead of with the app. The
// service worker precaches the chunk, so this still works offline.
//
// Import PDF functions from here, not from '@/lib/pdf' — a static import of
// '@/lib/pdf' anywhere pulls jsPDF back into the main bundle.

const load = () => import('@/lib/pdf')

export async function generateEmergencyCard(state: AppState): Promise<boolean> {
  return (await load()).generateEmergencyCard(state)
}

export async function generateFullBinder(state: AppState): Promise<boolean> {
  return (await load()).generateFullBinder(state)
}

export async function generateLetter(title: string, content: string, recipient: string, appName: string): Promise<boolean> {
  return (await load()).generateLetter(title, content, recipient, appName)
}

export async function generateAccessCard(state: AppState, opts: AccessCardOptions): Promise<boolean> {
  return (await load()).generateAccessCard(state, opts)
}

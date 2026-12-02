# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server at http://localhost:5173
npm run build      # tsc type-check then vite production build (output: dist/)
npm run lint       # TypeScript type-check only (no ESLint configured)
npm run preview    # serve the production build locally
npm run ios:sync   # build + copy dist/ into the iOS project (then build in Xcode / Codemagic)
```

There are no tests. `npm run lint` (`tsc --noEmit`) is the only automated correctness check — always run it (or `npm run build`) after making changes.

## Architecture Overview

**Local-first SPA.** No backend, no auth, no network after load. All data lives in IndexedDB with a localStorage fallback. The app is fully static and can be deployed as-is to any static host or saved as an iOS home-screen app.

### Data flow

```
src/data/seed.ts          ← initial pre-seeded state (Federal Reserve employee defaults)
src/store/index.ts        ← single Zustand+Immer store, 800ms debounced autosave
src/lib/db.ts             ← IndexedDB via `idb`, localStorage fallback
src/types/index.ts        ← all Zod schemas + inferred TypeScript types
```

`loadData()` is called once on mount (in `AppLoader` inside `App.tsx`). It merges saved IDB state over the seed defaults. Checklist tasks are special: `mergeTasks()` refreshes the wording of built-in tasks from `src/data/checklist.ts`, adds new built-in tasks, and keeps each task's `isCompleted` / `notes` — so edit checklist wording there and existing users get it. Never reuse or renumber a task id. Every mutation calls `scheduleSave(get)` which debounces to `saveData()` 800ms later. `clearIDB()` clears **both** IDB and localStorage — important for the Settings reset flow.

### Store selectors

Convenience hooks are exported from the store alongside `useStore`:

```ts
useSettings()       useContacts()     useDocuments()
useAccounts()       useFinancials()   useTasks()
useProperties()     useLetters()      useEmployer()
useEndOfLife()      useIncapacitated()
```

Use these in components rather than `useStore(s => s.someArray)` directly.

### Routing

18 routes, all children of a single `<Layout />` outlet in `App.tsx`:

| Path | Page | Notes |
|---|---|---|
| `/` | Dashboard | Readiness overview |
| `/crisis` | FirstHours | 24h checklist + action tiles |
| `/week` | FirstWeek | 7-day tasks only; links to `/timeline` |
| `/timeline` | Timeline | 30d / 90d / later tasks |
| `/overwhelmed` | OverwhelmMode | "I don't know where to start" guide |
| `/money` | MoneyCenter | Income + expenses |
| `/accounts` | AccountAccess | Passwords + recovery |
| `/documents` | DocumentVault | Document locations |
| `/employer` | EmployerBenefits | HR / benefits (pre-seeded for FRB) |
| `/property` | PropertyCenter | Home + vehicles |
| `/people` | PeopleHelp | Contacts |
| `/letters` | LettersLegacy | Personal letters + PDF export |
| `/incapacitated` | IncapacitatedMode | Disability/illness scenario |
| `/wishes` | EndOfLifeWishes | Funeral preferences |
| `/learn` | Learn | Glossary + "good to know" guidance + key Fed phone numbers (`src/data/glossary.ts`); `/learn#<id>` opens an entry |
| `/search` | Search | Searches all data types |
| `/settings` | Settings | Preferences + backup/restore |
| `/paul` | PaulMode | Monthly maintenance dashboard (hidden unless `paulMode` setting is on) |

Unknown routes redirect to `/`.

### Page transition animation

`Layout.tsx` uses `useLocation()` (React Router) as the `key` on a `motion.div` wrapping `<Outlet />`. This re-triggers the fade-in animation on every route change. Do not replace this with `window.location`.

### Edit pattern

All list pages (Contacts, Accounts, Financials, Documents, Letters) follow the same pattern:

1. Card component accepts an `onEdit: () => void` prop
2. Parent holds `showForm`, `editId`, and `form` state
3. `openAdd()` clears `editId` and resets form; `openEdit(item)` populates form from item
4. `handleSave()` routes to `addX(form)` or `updateX(editId, form)` based on `editId !== null`
5. A single `<Modal>` renders for both add and edit — title and save button label update dynamically

Properties and inline-edit pages (EmployerBenefits, IncapacitatedMode, EndOfLifeWishes, PropertyCenter) write directly to the store on every field change instead of using a modal form.

### Bible verse system

`src/data/verses.ts` exports 38 verses across 10 themes. `getVerseByTheme(theme)` and `getVerseForPage(page)` both return `BibleVerse | undefined`. The `<BibleVerse verse={...} />` component safely handles `undefined` (returns null). The `verseMode` setting (`'normal' | 'fewer' | 'hidden'`) is read inside the component — callers don't need to guard against it.

### Progress / readiness score

`src/hooks/useProgress.ts` computes a weighted overall readiness percentage (0–100) from: contacts (15%), documents (20%), accounts (15%), financials (15%), employer (15%), end-of-life (10%), letters (10%). It also returns `missingCritical: string[]` for dashboard alerts. Task completion is intentionally excluded from the score — the score measures preparation quality, not recovery progress.

### Search

`src/hooks/useSearch.ts` searches contacts, documents, accounts, financials, properties, letters and tasks (one result per item), plus the single-form pages — employer, end-of-life wishes, if incapacitated — where each matching field becomes its own result titled with the field's on-screen label. Learn entries are also searched (listed last, routed to `/learn#<id>`). Every query word must match (any order, accent- and case-insensitive); title matches rank first; max 50 results. Searchable fields are listed explicitly per type — **never add `password`** (or `securityHint`). When adding a field to one of these types or relabelling it on its page, update the field list there too. Task results route by phase: `24h` → `/crisis`, `7d` → `/week`, all others → `/timeline`.

### PDF and backup

- `src/lib/pdf.ts` — `generateEmergencyCard(state)`, `generateFullBinder(state)`, `generateLetter(title, content, recipient, appName)`, `generateAccessCard(state, { passcodeEnabled, defaultUrl })` using jsPDF. Triggers browser download directly. **Components must import these from `@/lib/pdfLazy`** (async wrappers that `import()` the PDF chunk on first use) — a static import of `@/lib/pdf` pulls ~370 KB of jsPDF back into the main bundle. Handle the returned promise's rejection with a toast (chunk can fail to load offline before it's cached).
- **"How to Open" card:** one-page large-print sheet for the family (app address, where the passcode / backup / backup password are kept, who can help). Details live in `settings.access` (`AccessInfoSchema`) and are edited in Settings → For Your Family (`src/components/security/AccessCardSection.tsx`; `printAccessCard()` is also used by Paul Mode). It stores **locations only — never the passcode itself**.
- `src/lib/backup.ts` — `exportBackup` (async; backup format 1.1.0 includes attached files under `files`) / `downloadBackup(state, password?)` (JSON, encrypted when a password is given), `importBackup` (returns `{ encrypted, ... }`; encrypted files go through `decryptBackup`), `generateQRPackage` (compact emergency JSON). Import is validated by `src/lib/backupSchema.ts` (the app's Zod schemas with `.passthrough()`, duplicate-id and base64 checks, readable `InvalidBackupError.problems`) before anything changes; Settings then shows a confirm dialog with `summarizeBackup()` counts and uses `useStore.setState()` to replace arrays wholesale — not additive. If you add a field to a schema, give it a `.default()` or old backups will stop restoring. Use `<BackupDialog>` rather than calling `downloadBackup` directly so users are offered encryption.

### Encryption

- `src/lib/crypto.ts` — Web Crypto: PBKDF2-SHA-256 (600k iterations, random salt) → AES-256-GCM (random IV). Output is a self-describing `EncryptedEnvelope` (`format: 'if-im-gone-encrypted'`). Wrong password throws `WrongPasswordError`.
- **At rest (optional passcode):** `src/lib/db.ts` keeps the derived key in module memory only. When set, `saveToIDB` writes an envelope instead of plain state; saves are serialized. `loadFromIDB` returns `{ kind: 'empty' | 'plain' | 'locked' }`.
- Store runtime flags `isLocked` / `encryptionEnabled` (not persisted) and actions `unlock`, `enablePasscode`, `disablePasscode`. `saveData` is a no-op while locked — otherwise seed defaults would overwrite the encrypted data. `AppLoader` renders `<LockScreen>` while locked.
- `changePasscode(newPasscode | null, state)` re-seals the state **and every attached file** in one transaction. All IDB writes go through a single queue.
- UI lives in `src/components/security/` (`LockScreen`, `PasscodeDialog`, `BackupDialog`, `DataSafetyCard`). PDF exports are intentionally not encrypted.

### Attached files

Document Vault files live in a separate IDB object store (`files`, keyed by document id, DB version 2), **not** in the main state — so autosave doesn't rewrite them. `Document.fileName` / `fileType` stay in state as the marker; `fileData` is legacy only and is migrated out on load (`migrateInlineFiles` in the store). Use the store's `attachFile` / `removeFile` and `getFile` from `@/lib/db`. `deleteDocument` also deletes the file.

### Data safety

`src/lib/storage.ts` requests `navigator.storage.persist()` on load (store field `storagePersistence`) and knows iOS Home Screen apps are exempt from Safari's 7-day eviction. `settings.lastBackupAt` is set by `BackupDialog`. `<DataSafetyCard>` (Dashboard bottom, Paul Mode) appears only when there's no backup in 30 days or storage may be evicted.

### Offline / installable (PWA)

`vite-plugin-pwa` (configured in `vite.config.ts`) generates a Workbox service worker that precaches the built app shell, plus `manifest.webmanifest`. Deep links fall back to `index.html` offline. `registerType: 'prompt'`: `src/components/UpdatePrompt.tsx` registers the SW, checks for updates hourly, and shows an Update / Later banner — it flushes `saveData()` before reloading. Never switch to auto-reload: it would interrupt saves and re-lock passcode users. Icons: `public/apple-touch-icon.png`, `pwa-192.png`, `pwa-512.png`, `pwa-maskable-512.png`. The SW is only active in production builds (`npm run build && npm run preview`), not `npm run dev`.

### iOS app (Capacitor) and Codemagic

The same app is wrapped as a native iOS app with Capacitor 8 (`capacitor.config.ts`, `ios/` — Swift Package Manager, no CocoaPods). Codemagic builds and uploads to TestFlight via `codemagic.yaml`; setup steps are in `IOS.md`. Rules:

- **Never use `<a download>` / `doc.save()`** — WKWebView ignores downloads. Hand every generated file to `saveFile(blob, name)` from `src/lib/files.ts`: a normal download on the web, the iOS share sheet in the app. It resolves `false` if the person cancels the share sheet — don't record a backup/print as done in that case.
- `isNativeApp()` (`src/lib/platform.ts`) gates platform differences: no service worker / `UpdatePrompt` in the app (updates come via TestFlight/App Store), storage isn't "at risk", and the How to Open card says "open the app" instead of a web address.
- `ios/App/App/public` is generated by `cap sync` and git-ignored. After changing native config or plugins, run `npx cap sync ios` and commit the `ios/` changes (e.g. `Package.swift`).
- Icon/splash sources live in `assets/`; regenerate with `npx @capacitor/assets generate --ios`.

### Federal Reserve facts

Fed-specific phone numbers live as constants in `src/data/glossary.ts` (`FED_BENEFITS_CENTER_PHONE`, `AYCO_SURVIVOR_SUPPORT_PHONE`, `SSA_PHONE`) — reuse them rather than retyping. Benefits Center number, Thrift Plan terms and Ayco SurvivorSupport were checked against Fed benefits materials (Nov 2026). Survivor-annuity amounts, children's benefits and health-election deadlines could **not** be verified, so the app tells people to ask the Benefits Center instead of stating figures — keep it that way unless you have a current Fed plan source.

## Key conventions

**`@/` path alias** maps to `src/` — use it for all internal imports.

**IDs** are generated by `generateId()` from `src/lib/utils.ts` (`${Date.now()}-${randomString}`). The store owns ID assignment inside `addX()` actions — callers pass `Omit<Type, 'id' | 'updatedAt'>`.

**`updatedAt`** is set to `new Date().toISOString()` automatically by every `addX` and `updateX` store action.

**Custom documents** use `(doc as any).isCustom = true` — a runtime-only flag not in the Zod schema. Pre-seeded documents cannot be deleted; only custom-added ones show the Remove button.

**Dark mode** is applied via the `dark` class on `<html>` (Tailwind `darkMode: 'class'`), managed in `AppLoader`'s `useEffect` watching `settings.darkMode`.

**High contrast** adds a `high-contrast` class on `<html>` (same pattern, `settings.highContrast`). The overrides live at the bottom of `src/index.css`, outside `@layer`, and remap faint greys, pale borders and accent colours per mode. Light text sitting on a dark panel in light mode must be inside an element with class `hc-on-dark` (e.g. the Dashboard hero) or it will be darkened. When adding a coloured badge/tile with a pale background, also give it `dark:` bg/text variants — otherwise dark + high contrast puts light text on a light badge.

**Tailwind custom tokens** worth knowing: `bg-warm-50` through `bg-warm-950` (warm beige palette), `shadow-soft`, `shadow-soft-lg`, `shadow-glow-amber`, `rounded-2xl` / `rounded-3xl` (preferred border radii).

**UI component library** lives in `src/components/ui/`. The components are: `Button`, `Card`, `Input` / `Textarea` / `Select`, `Modal` / `ConfirmDialog`, `Badge`, `Toggle`, `BibleVerse`, `Toast` / `useToast`, `Progress` / `ProgressBar` / `CircularProgress`, `SaveIndicator`, `EmptyState` / `PageHeader`.

**`cn()` utility** (re-export of `clsx` + `tailwind-merge`) is in `src/lib/utils.ts` — use it for conditional class names.

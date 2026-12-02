# If I'm Gone

A beautifully designed private continuity platform — built with love so your family can navigate life's hardest moments with calm and clarity.

## What This Is

**If I'm Gone** is a private, local-first web application that helps a surviving spouse navigate the practical, emotional, and logistical challenges following a loved one's death or incapacitation.

It feels like a calm, competent advisor standing beside her — not a finance app, not a government form. A loving preparation.

## Features

### 14 Complete Modules

| Module | Description |
|--------|-------------|
| Dashboard | Readiness overview, quick access, crisis shortcut |
| First 24 Hours | Crisis mode with big simple buttons |
| First 7 Days | Step-by-step checklist wizard |
| 30 / 90 Day Timeline | Progressive planning guide |
| Money Center | Income, bills, priorities, and guidance |
| Account Access | Secure password hints and recovery instructions |
| Documents | Where to find everything important |
| Employer & Benefits | Pre-configured for Federal Reserve Bank employees |
| House & Property | Home, vehicles, utilities |
| People Who Help | Contacts sorted by crisis usefulness |
| Letters & Legacy | Personal letters with PDF export |
| If Incapacitated | Separate mode for disability/illness scenarios |
| End of Life Wishes | Funeral and memorial preferences |
| Settings / Paul Mode | Maintenance mode for monthly updates |

### Advanced Features

- **Overwhelmed Mode** - "I don't know where to start" routing
- **Searchable** - Search across all data
- **PDF Export** - Emergency card and full binder
- **JSON Backup** - Export/import everything
- **Dark Mode** - Full dark theme
- **Accessibility** - Large font options, high contrast
- **Paul Mode** - Monthly maintenance dashboard
- **Bible Verse Integration** - Optional comforting verses throughout
- **Autosave** - Everything saves automatically to IndexedDB
- **Fully offline** - No backend, no login, no internet required

## Tech Stack

- React 18 + TypeScript
- Vite
- Zustand + Immer for state management
- Tailwind CSS
- Framer Motion for animations
- Lucide React for icons
- IndexedDB (via idb) for local storage
- jsPDF for PDF generation
- Zod for schema validation

## Getting Started

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Build for Production

```bash
npm run build
```

Output in dist/ - deploy to any static host (Vercel, Netlify, GitHub Pages).

## Deployment

This app is fully static. Deploy the dist/ folder anywhere:

- **Vercel**: Connect GitHub repo, automatic deploys
- **Netlify**: Drag and drop dist/ or connect repo
- **GitHub Pages**: Enable Pages in repo settings

### iOS Home Screen App

1. Open in Safari on iPhone/iPad
2. Tap Share > Add to Home Screen
3. Name it "If I'm Gone"
4. Opens full-screen, works offline

## Privacy & Security

- No backend - all data lives on the device
- No login required
- No network after first load
- No analytics or tracking
- Passwords NOT stored - only hints and recovery instructions

## Paul Mode (Monthly Maintenance)

Enable Paul Mode in Settings to access the maintenance dashboard:

1. Verify all contact info
2. Confirm document locations
3. Update account access info
4. Refresh financial amounts
5. Update employer info
6. Review property details
7. Update personal letters
8. Download fresh backup

## Data Backup

Settings > Backup & Export > Download Backup

Store the JSON backup somewhere safe, separate from this device.

---

*Built with love. Prepared for the ones who matter most.*

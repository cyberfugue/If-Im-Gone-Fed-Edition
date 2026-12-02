import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    // Offline support: a service worker precaches the whole app shell so it
    // opens with no connection (e.g. from the iPhone Home Screen). User data
    // never touches the service worker — it stays in IndexedDB.
    VitePWA({
      // New versions wait for the user to tap "Update" (see UpdatePrompt) rather
      // than reloading mid-edit or unexpectedly re-locking a passcode-protected app.
      registerType: 'prompt',
      injectRegister: null,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: "If I'm Gone",
        short_name: "If I'm Gone",
        description: 'A private continuity plan — everything you need, organized with love.',
        theme_color: '#78716c',
        background_color: '#faf8f5',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Deep links like /documents load the app shell when offline.
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['framer-motion', 'lucide-react'],
          state: ['zustand', 'immer'],
        },
      },
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'CalTracker',
        short_name: 'CalTracker',
        lang: 'es',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        background_color: '#0B0B0C',
        theme_color: '#0B0B0C',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          // el glifo cabe en la zona segura, el mismo PNG sirve de maskable
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // solo mismo origen: precache del shell; Firebase/USDA/OFF no se interceptan
      workbox: { navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/__\//] },
    }),
  ],
})

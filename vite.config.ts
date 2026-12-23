import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const THEME = '#0A0A0C'
// NOTE(LuizFerK): Matches the icon tile so the launch splash reads as one lime surface
const SPLASH = '#C5F05A'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'splash/*.png'],
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Splash images are only read by iOS at install time; precaching them would bloat every update
        globIgnores: ['splash/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' }
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 }
            }
          }
        ]
      },
      manifest: {
        id: '/',
        name: 'Zelo',
        short_name: 'Zelo',
        description: 'Organizador pessoal do dia a dia',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: THEME,
        background_color: SPLASH,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          // NOTE(LuizFerK): Android uses this one tile for both the launcher and the launch splash. Shipping it
          // larger than any on-screen size keeps the splash downscaling it: upscaling a small tile blurs the glyph
          // and leaves a faint dark seam along its edge against the matching background_color. The outer 12px are
          // lime at alpha 1/255 (alpha bleeding) so edge filtering blends into lime instead of transparent black;
          // launcher masks crop far inside that ring.
          { src: 'maskable-1024x1024.png', sizes: '1024x1024', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})

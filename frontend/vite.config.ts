import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Convierte la web en una PWA instalable: genera el manifest y el service worker.
    VitePWA({
      registerType: 'autoUpdate', // cuando hay versión nueva, se actualiza sola
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'MusicMatch',
        short_name: 'MusicMatch',
        description: 'Compara gustos musicales con tus amigos y escuchad juntos.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#111114',
        theme_color: '#6d28d9',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Solo guardamos en caché los archivos de la app (HTML, JS, CSS, iconos).
        // Nunca respuestas de la API: tienen datos privados y deben estar al día.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],
      },
    }),
  ],
  server: {
    // 127.0.0.1 en vez de localhost: Spotify solo acepta esa dirección como redirect en local.
    host: '127.0.0.1',
    // En desarrollo, las peticiones a /api se reenvían al backend.
    // Así el navegador ve un solo origen y luego las cookies de sesión funcionan sin CORS.
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      // Socket.IO (chat y votos en tiempo real) usa WebSocket.
      '/socket.io': { target: 'http://127.0.0.1:3000', ws: true },
    },
  },
})

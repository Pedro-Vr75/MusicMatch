import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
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

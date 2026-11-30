import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, las peticiones a /api se reenvían al backend.
    // Así el navegador ve un solo origen y luego las cookies de sesión funcionan sin CORS.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})

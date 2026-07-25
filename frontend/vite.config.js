import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/torneo-de-basquet/',
  server: {
    proxy: {
      '/usuarios': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/equipos': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/clasificacion': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/partidos': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/jugadores': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/entrenadores': {
        target: 'http://localhost:3001',
        changeOrigin: true
      },
      '/img': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
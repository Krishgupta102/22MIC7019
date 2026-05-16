import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'logging_middleware': fileURLToPath(
        new URL('../logging_middleware/src/index.ts', import.meta.url)
      ),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/notifications': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/register': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/logs': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/A-simple-psd-viewer/',
  resolve: {
    alias: {
      stream: 'stream-browserify',
      zlib: 'browserify-zlib',
      path: 'path-browserify',
      buffer: 'buffer',
      util: 'util',
      process: 'process/browser'
    }
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        terarium: resolve(__dirname, 'terarium.html'),
        paludarium: resolve(__dirname, 'paludarium.html'),
        admin: resolve(__dirname, 'admin.html'),
        login: resolve(__dirname, 'login.html')
      }
    }
  }
})

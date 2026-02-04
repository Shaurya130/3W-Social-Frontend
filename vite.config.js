import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    hmr: {
      overlay: false,  // Disable error overlay if needed
    },
    host: true,  // Listen on all local IPs
    port: 5173,
    strictPort: true,
  }
})
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5183,
    strictPort: false, // true = force 5183 ou erreur ; false = prend le port libre suivant
  },
})
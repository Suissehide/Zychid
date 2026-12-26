import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { UI_DEPS } from '../ui/deps.ts'

export default defineConfig({
  server: {
    host: 'localhost',
    port: 4391,
    strictPort: true,
    // L'API reconnaît le site à son adresse : on garde l'hôte d'origine.
    proxy: {
      '/api': {
        target: process.env.API_URL ?? 'http://127.0.0.1:3020',
        changeOrigin: false,
      },
    },
  },
  // @zychid/ui est un lien vers ../ui : ses imports se résolvent depuis ce site.
  resolve: { dedupe: UI_DEPS },
  plugins: [react(), tailwindcss()],
})

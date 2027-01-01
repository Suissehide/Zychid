import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { UI_DEPS } from '../ui/deps.ts'

export default defineConfig({
  // Juste avant les ports des sites, voir src/sites.ts.
  server: { host: 'localhost', port: 4389, strictPort: true },
  // @zychid/ui est un lien vers ../ui : ses imports se résolvent depuis ce site.
  resolve: { dedupe: UI_DEPS },
  plugins: [react(), tailwindcss()],
})

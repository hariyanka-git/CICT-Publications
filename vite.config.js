import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { adminApiPlugin } from './server/vitePlugin.mjs'

// https://vite.dev/config/
// The admin dashboard's API (/api/admin, server/adminApi.mjs) and the live visitor
// counter (/api/visitors, server/visitors.mjs) run inside the dev and preview servers;
// their settings come from .env (ADMIN_*, VISITOR_*: never sent to the browser).
export default defineConfig(({ mode }) => ({
  plugins: [react(), adminApiPlugin(loadEnv(mode, process.cwd(), ['ADMIN_', 'VISITOR_']))],
  server: {
    watch: {
      // The PDFs and Word files in public/ are large and are only ever served,
      // never edited through Vite. Watching them is pointless and, on Windows,
      // can hold file locks while they are being copied or opened.
      // Vite only serves public files it has seen: an unwatched file added while
      // the server runs comes back as the HTML page. So public/ui and
      // public/Audio files, where new images and recordings keep arriving,
      // must stay watched.
      ignored: ['**/*.pdf', '**/*.docx', '**/public/cict publications- pdf', '**/public/data/**'],
    },
  },
}))

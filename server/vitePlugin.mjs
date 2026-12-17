// Mounts the site's small server side in Vite's dev server and in `vite preview`:
// the admin API (adminApi.mjs) and the live visitor counter (visitors.mjs).
import path from 'node:path'
import { createAdminApi } from './adminApi.mjs'
import { createVisitorTracker } from './visitors.mjs'

export function adminApiPlugin(env, root = process.cwd()) {
  let visitors = null // one counter per server process, whichever server asks first
  const mount = (server) => {
    visitors ??= createVisitorTracker({ env, dataFile: path.join(root, 'data', 'visitors.json') })
    server.middlewares.use(visitors)
    server.middlewares.use(createAdminApi({ env, publicDir: path.join(root, 'public'), mirrorDirs: [path.join(root, 'dist')] }))
  }
  return {
    name: 'cict-admin-api',
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

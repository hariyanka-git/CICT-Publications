// Sets the admin dashboard's sign-in in .env: the username, a scrypt hash of the
// password (the password itself is never stored), and a session secret if there
// is none yet. Changing the password signs everyone out.
//
//   npm run admin:password -- <username> <password>

import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hashPassword } from '../server/adminApi.mjs'

const [username, password] = process.argv.slice(2)
if (!username || !password) {
  console.error('usage: npm run admin:password -- <username> <password>')
  process.exit(1)
}
if (password.length < 8) {
  console.error('Choose a password of at least 8 characters.')
  process.exit(1)
}

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env')
const lines = existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/) : []
const set = (key, value) => {
  const i = lines.findIndex((l) => new RegExp(`^\\s*${key}\\s*=`).test(l))
  if (i >= 0) lines[i] = `${key}=${value}`
  else lines.push(`${key}=${value}`)
}
set('ADMIN_USERNAME', username)
set('ADMIN_PASSWORD_HASH', hashPassword(password))
// a new secret with a new password, so old sessions end
set('ADMIN_SESSION_SECRET', randomBytes(32).toString('hex'))
writeFileSync(file, `${lines.filter((l, i) => l || i < lines.length - 1).join('\n')}\n`)
console.log(`Admin sign-in set for "${username}" in .env. Restart the dev / preview server to use it.`)

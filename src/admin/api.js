// The admin dashboard's calls to its server (server/adminApi.mjs). The session is
// an HttpOnly cookie the browser sends by itself; every change carries the
// X-CICT-Admin header the server insists on.

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function call(path, { method = 'GET', body, headers = {} } = {}) {
  let res
  try {
    res = await fetch(`/api/admin/${path}`, {
      method,
      credentials: 'same-origin',
      headers: { ...(method === 'GET' ? {} : { 'X-CICT-Admin': '1' }), ...headers },
      body,
    })
  } catch {
    throw new ApiError('The admin server could not be reached. Check your connection.', 0)
  }
  const type = res.headers.get('content-type') ?? ''
  // a static host with no admin server answers with the site's page
  if (!type.includes('json')) throw new ApiError('This copy of the site has no admin server. Run it with `npm run dev`, `npm run preview` or `npm run serve`.', res.status || 501)
  const data = await res.json()
  if (!res.ok) throw new ApiError(data.error ?? `The server answered ${res.status}.`, res.status)
  return data
}

const json = (value) => ({ body: JSON.stringify(value), headers: { 'Content-Type': 'application/json' } })

export const api = {
  session: () => call('session'),
  login: (username, password) => call('login', { method: 'POST', ...json({ username, password }) }),
  logout: () => call('logout', { method: 'POST' }),
  load: (name) => call(`store/${name}`),
  save: (name, data) => call(`store/${name}`, { method: 'PUT', ...json(data) }),
  files: (kind) => call(`files?kind=${kind}`),
  upload: (kind, file) => call(`upload?kind=${kind}&name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' } }),
  visitors: () => fetch('/api/visitors?detail=1', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)),
}

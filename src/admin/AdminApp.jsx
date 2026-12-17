import { useCallback, useEffect, useState } from 'react'
import { AudioLines, Eye, EyeOff, FileText, LayoutDashboard, LogOut, Menu, Music, Palette, Users, X, ExternalLink } from 'lucide-react'
import { api } from './api'
import { useStore } from './useStore'
import { ToastProvider } from './ui'
import { useToast } from './toast'
import ContentSection from './ContentSection'
import SettingsSection from './SettingsSection'
import MusicSection from './MusicSection'
import AudioSection from './AudioSection'
import VisitorsSection from './VisitorsSection'
import { COLLECTIONS } from '../data/contentRegistry'
import './admin.css'

// The admin dashboard at /admin (main.jsx renders it instead of the 3D museum):
// sign-in, then content, UI settings, music & audio, audio translations and the
// visitor count. Everything it changes is kept by the server (server/adminApi.mjs).

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'settings', label: 'UI & display', icon: Palette },
  { id: 'music', label: 'Music & audio', icon: Music },
  { id: 'audio', label: 'Audio translations', icon: AudioLines },
  { id: 'visitors', label: 'Visitors', icon: Users },
]

function Login({ onSignedIn, unavailable }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(unavailable)
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!username || !password) return setError('Enter your username and password.')
    setBusy(true)
    setError(null)
    try {
      const { user } = await api.login(username.trim(), password)
      onSignedIn(user)
    } catch (err) {
      setError(err.message)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="ad-login">
      <form className="ad-login-card" onSubmit={submit} noValidate aria-labelledby="ad-login-title">
        <img src="/cict-logo.png" alt="" width="64" height="64" />
        <p className="ad-kicker">CICT Publications</p>
        <h1 id="ad-login-title">Admin sign-in</h1>
        <p className="ad-login-ta" lang="ta">
          செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்
        </p>
        <label className="ad-label" htmlFor="ad-user">
          Username
        </label>
        <input id="ad-user" className="ad-input" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus aria-invalid={!!error} />
        <label className="ad-label" htmlFor="ad-pass">
          Password
        </label>
        <div className="ad-pass">
          <input id="ad-pass" className="ad-input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'ad-login-error' : undefined} />
          <button type="button" className="ad-icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide the password' : 'Show the password'} aria-pressed={show}>
            {show ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        </div>
        {error && (
          <p id="ad-login-error" className="ad-login-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="ad-btn is-primary is-wide" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <a className="ad-login-back" href="/">
          ← Back to the website
        </a>
      </form>
    </main>
  )
}

function Overview({ stores, go, visitors }) {
  const content = stores.content.data ?? {}
  const changes = COLLECTIONS.map((c) => ({ c, n: Object.keys(content.collections?.[c.id]?.items ?? {}).length + (content.collections?.[c.id]?.deleted?.length ?? 0) })).filter((x) => x.n)
  const translations = Object.values(stores.audio.data?.translations ?? {}).flatMap((langs) => Object.values(langs ?? {}))
  const settingsChanged = Object.keys(stores.settings.data ?? {}).filter((k) => !k.startsWith('_')).length
  const when = (d) => (d?._meta?.updated ? new Date(d._meta.updated).toLocaleString() : 'never')
  return (
    <div className="ad-stack">
      <div className="ad-cards">
        <button type="button" className="ad-card" onClick={() => go('content')}>
          <FileText size={22} aria-hidden="true" />
          <strong>{changes.reduce((n, x) => n + x.n, 0)}</strong>
          <span>content changes</span>
          <small>Saved {when(content)}</small>
        </button>
        <button type="button" className="ad-card" onClick={() => go('settings')}>
          <Palette size={22} aria-hidden="true" />
          <strong>{settingsChanged ? 'Custom' : 'Default'}</strong>
          <span>UI & display</span>
          <small>Saved {when(stores.settings.data)}</small>
        </button>
        <button type="button" className="ad-card" onClick={() => go('audio')}>
          <AudioLines size={22} aria-hidden="true" />
          <strong>{translations.filter((t) => t.status === 'ready').length}</strong>
          <span>ready audio translations ({translations.length} entries)</span>
          <small>Saved {when(stores.audio.data)}</small>
        </button>
        <button type="button" className="ad-card" onClick={() => go('visitors')}>
          <Users size={22} aria-hidden="true" />
          <strong>{visitors?.live ?? '—'}</strong>
          <span>visitors online now</span>
          <small>{visitors ? `${visitors.total} in all` : 'Counter unavailable'}</small>
        </button>
      </div>

      <section className="ad-panel">
        <h2>How changes reach the website</h2>
        <ul className="ad-notes">
          <li>Each save is written at once to <code>public/data/admin/</code> (and the built copy in <code>dist/</code>), with a dated backup of the previous version.</li>
          <li>Visitors see changes the next time they open or reload the site; nothing needs rebuilding while the site is served by this server.</li>
          <li>On a static host (files only, no server), rebuild and upload the site after editing so the new <code>data/admin</code> files go with it.</li>
          <li>Edits to English text show in English everywhere; run <code>npm run i18n:extract</code> and <code>npm run i18n:translate</code> to bring the other languages up to date.</li>
        </ul>
        {changes.length > 0 && (
          <>
            <h3>Changed collections</h3>
            <ul className="ad-chips">
              {changes.map(({ c, n }) => (
                <li key={c.id}>
                  {c.group} · {c.label}: {n}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}

function Dashboard({ user, onSignedOut }) {
  const toast = useToast()
  const [section, setSection] = useState(() => (location.hash.slice(1) && SECTIONS.some((s) => s.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview'))
  const [navOpen, setNavOpen] = useState(false)
  const [visitors, setVisitors] = useState(null)
  // an expired session sends the admin back to sign in
  const onError = useCallback(
    (error) => {
      if (error.status === 401) onSignedOut('Your session has ended. Please sign in again.')
      else toast(error.message, 'error')
    },
    [onSignedOut, toast],
  )
  const stores = { content: useStore('content', onError), settings: useStore('settings', onError), audio: useStore('audio', onError) }
  const wrap = (store) => ({
    ...store,
    save: (next) =>
      store.save(next).catch((error) => {
        if (error.status === 401) onSignedOut('Your session has ended. Please sign in again.')
        throw error
      }),
  })

  useEffect(() => {
    history.replaceState(null, '', `#${section}`)
    document.title = `${SECTIONS.find((s) => s.id === section).label} · CICT Admin`
  }, [section])
  useEffect(() => {
    const load = () => api.visitors().then(setVisitors).catch(() => {})
    load()
    const timer = setInterval(load, 20_000)
    return () => clearInterval(timer)
  }, [])

  const go = (id) => {
    setSection(id)
    setNavOpen(false)
  }
  const signOut = async () => {
    try {
      await api.logout()
    } finally {
      onSignedOut(null)
    }
  }
  const loading = Object.values(stores).some((s) => s.loading)
  const current = SECTIONS.find((s) => s.id === section)

  return (
    <div className={`ad-shell${navOpen ? ' nav-open' : ''}`}>
      <aside className="ad-side" aria-label="Admin sections">
        <div className="ad-brand">
          <img src="/cict-logo.png" alt="" width="40" height="40" />
          <div>
            <strong>CICT Publications</strong>
            <span>Admin dashboard</span>
          </div>
          <button type="button" className="ad-icon-btn ad-nav-close" onClick={() => setNavOpen(false)} aria-label="Close the menu">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav>
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`ad-nav${id === section ? ' is-current' : ''}`} aria-current={id === section ? 'page' : undefined} onClick={() => go(id)}>
              <Icon size={18} aria-hidden="true" /> {label}
            </button>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a className="ad-nav" href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={18} aria-hidden="true" /> View the website
          </a>
          <p className="ad-user">
            Signed in as <strong>{user}</strong>
          </p>
          <button type="button" className="ad-btn is-wide" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>
      {navOpen && <button type="button" className="ad-scrim" aria-label="Close the menu" onClick={() => setNavOpen(false)} />}

      <main className="ad-main">
        <header className="ad-top">
          <button type="button" className="ad-icon-btn ad-nav-open" onClick={() => setNavOpen(true)} aria-label="Open the menu">
            <Menu size={20} aria-hidden="true" />
          </button>
          <h1>{current.label}</h1>
          <button type="button" className="ad-btn is-small ad-top-signout" onClick={signOut}>
            <LogOut size={14} aria-hidden="true" /> Sign out
          </button>
        </header>
        <div className="ad-page">
          {loading ? (
            <p className="ad-muted">Loading…</p>
          ) : section === 'overview' ? (
            <Overview stores={stores} go={go} visitors={visitors} />
          ) : section === 'content' ? (
            <ContentSection store={wrap(stores.content)} />
          ) : section === 'settings' ? (
            <SettingsSection store={wrap(stores.settings)} />
          ) : section === 'music' ? (
            <MusicSection store={wrap(stores.audio)} />
          ) : section === 'audio' ? (
            <AudioSection store={wrap(stores.audio)} />
          ) : (
            <VisitorsSection visitors={visitors} />
          )}
        </div>
      </main>
    </div>
  )
}

export default function AdminApp() {
  const [state, setState] = useState({ status: 'checking', user: null, message: null })
  const signedOut = useCallback((message) => setState({ status: 'out', user: null, message }), [])
  useEffect(() => {
    document.title = 'CICT Admin'
    document.documentElement.classList.add('is-admin')
    api.session().then(
      ({ user }) => setState({ status: 'in', user, message: null }),
      (error) => setState({ status: 'out', user: null, message: error.status === 401 ? null : error.message }),
    )
  }, [])
  return (
    <ToastProvider>
      <div className="ad-app">
        {state.status === 'checking' ? (
          <p className="ad-muted ad-center">Loading…</p>
        ) : state.status === 'in' ? (
          <Dashboard user={state.user} onSignedOut={signedOut} />
        ) : (
          <Login key={state.message ?? 'login'} unavailable={state.message} onSignedIn={(user) => setState({ status: 'in', user, message: null })} />
        )}
      </div>
    </ToastProvider>
  )
}

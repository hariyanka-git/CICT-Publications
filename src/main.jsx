import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ErrorBoundary from './components/ErrorBoundary'
import { LanguageProvider } from './context/LanguageContext'
import { loadSiteOverrides } from './data/siteOverrides'

// The last line of defence: whatever goes wrong, never a blank page.
const crashPage = (
  <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', background: '#241c15', color: '#f3e6d2', fontFamily: 'system-ui, sans-serif' }}>
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 500 }}>CICT Publications could not load</h1>
      <p style={{ margin: '12px 0 20px' }}>This is usually temporary. Please reload the page.</p>
      <button type="button" onClick={() => window.location.reload()} style={{ padding: '10px 22px', borderRadius: 999, border: '1px solid #c9973f', background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
        Reload
      </button>
    </div>
  </div>
)

const root = createRoot(document.getElementById('root'))

// /admin: the 2D admin dashboard, without the 3D museum (its own chunk)
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname)

if (isAdmin) {
  const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))
  root.render(
    <StrictMode>
      <ErrorBoundary name="The admin dashboard" fallback={crashPage}>
        <Suspense fallback={null}>
          <AdminApp />
        </Suspense>
      </ErrorBoundary>
    </StrictMode>,
  )
} else {
  // the admin's saved changes first (content, settings such as the default
  // language, audio), so the museum and its language are set up with them
  const Site = lazy(async () => {
    await loadSiteOverrides()
    const { default: App } = await import('./App.jsx')
    return {
      default: function Site() {
        return (
          <LanguageProvider>
            <App />
          </LanguageProvider>
        )
      },
    }
  })
  root.render(
    <StrictMode>
      <ErrorBoundary name="The app" fallback={crashPage}>
        <Suspense fallback={null}>
          <Site />
        </Suspense>
      </ErrorBoundary>
    </StrictMode>,
  )
}

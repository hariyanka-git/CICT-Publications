import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { ToastContext } from './toast'

// The dashboard's shared pieces: a side drawer, a confirmation dialog and toasts.

/* ---------- a dialog's keyboard: Esc closes, Tab stays inside ---------- */
function useDialogKeys(ref, onClose) {
  useEffect(() => {
    const opener = document.activeElement
    const first = ref.current?.querySelector('[data-autofocus], input, textarea, select, button')
    first?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (e.key === 'Tab') {
        const stops = [...(ref.current?.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]') ?? [])]
        if (!stops.length) return
        const [a, z] = [stops[0], stops.at(-1)]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          z.focus()
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      opener?.focus?.({ preventScroll: true })
    }
  }, [ref, onClose])
}

export function Drawer({ title, subtitle, onClose, children, footer, wide = false }) {
  const ref = useRef(null)
  useDialogKeys(ref, onClose)
  return (
    <div className="ad-layer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside ref={ref} className={`ad-drawer${wide ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ad-drawer-title">
        <header className="ad-drawer-head">
          <div>
            <h2 id="ad-drawer-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="ad-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="ad-drawer-body">{children}</div>
        {footer && <footer className="ad-drawer-foot">{footer}</footer>}
      </aside>
    </div>
  )
}

export function Confirm({ title, message, confirmLabel = 'Delete', danger = true, onConfirm, onCancel }) {
  const ref = useRef(null)
  useDialogKeys(ref, onCancel)
  return (
    <div className="ad-layer is-center" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div ref={ref} className="ad-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ad-confirm-title" aria-describedby="ad-confirm-text">
        <AlertTriangle className={danger ? 'is-danger' : ''} size={26} aria-hidden="true" />
        <h2 id="ad-confirm-title">{title}</h2>
        <p id="ad-confirm-text">{message}</p>
        <div className="ad-row is-end">
          <button type="button" className="ad-btn" onClick={onCancel} data-autofocus>
            Cancel
          </button>
          <button type="button" className={`ad-btn ${danger ? 'is-danger' : 'is-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------- toasts ---------- */

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="ad-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`ad-toast is-${t.kind}`}>
            {t.kind === 'error' ? <AlertTriangle size={16} aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function Badge({ kind = 'muted', children }) {
  return <span className={`ad-badge is-${kind}`}>{children}</span>
}

export function Toggle({ checked, onChange, label, help }) {
  return (
    <label className="ad-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ad-switch" aria-hidden="true" />
      <span>
        <strong>{label}</strong>
        {help && <small>{help}</small>}
      </span>
    </label>
  )
}

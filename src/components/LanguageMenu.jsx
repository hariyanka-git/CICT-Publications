import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Globe, Loader2, Search } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { DEFAULT_LANGUAGE, LANGUAGE_GROUPS } from '../data/languages'
import './LanguageMenu.css'

// The language dropdown: Tamil & English (the default) pinned at the top, then the
// 22 official languages of India, then the world and classical languages, with a
// search over English names, native names and codes. `variant`: 'full' (the Main
// Atrium: native and English name) or 'compact' (in the rooms: the code).

const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export default function LanguageMenu({ variant = 'compact', className = '' }) {
  const { lang, info, status, setLang, languages, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const triggerRef = useRef(null)
  const listId = useId()

  // the visible entries, in menu order, with their section headings
  const { rows, options } = useMemo(() => {
    const q = fold(query.trim())
    const hit = (l) => !q || fold(l.name).includes(q) || fold(l.nativeName).includes(q) || l.code.toLowerCase().includes(q)
    const rows = []
    const options = []
    const pinned = languages.find((l) => l.code === DEFAULT_LANGUAGE)
    if (hit(pinned)) {
      rows.push({ type: 'option', lang: pinned, index: options.length })
      options.push(pinned)
    }
    for (const g of LANGUAGE_GROUPS) {
      const all = languages.filter((l) => l.group === g.id)
      const shown = all.filter(hit)
      if (!shown.length) continue
      rows.push({ type: 'heading', id: g.id, label: `${t(`language.group.${g.id}`)} (${all.length})` })
      for (const l of shown) {
        rows.push({ type: 'option', lang: l, index: options.length })
        options.push(l)
      }
    }
    return { rows, options }
  }, [languages, query, t])

  const close = (focusTrigger) => {
    setOpen(false)
    setQuery('')
    if (focusTrigger) triggerRef.current?.focus()
  }

  // open on the current language (the list is unfiltered as it opens)
  const openMenu = () => {
    setActive(Math.max(0, languages.findIndex((l) => l.code === lang)))
    setOpen(true)
  }

  // open: focus the search
  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    const onDown = (e) => !rootRef.current?.contains(e.target) && close(false)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // keep the highlighted entry in view
  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const choose = (code) => {
    setLang(code)
    close(true)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(options.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Home' && e.ctrlKey) {
      setActive(0)
    } else if (e.key === 'End' && e.ctrlKey) {
      setActive(options.length - 1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (options[active]) choose(options[active].code)
    } else if (e.key === 'Tab') {
      close(false)
    }
  }

  const label = info.code === DEFAULT_LANGUAGE ? info.nativeName : info.nativeName === info.name ? info.name : `${info.nativeName} · ${info.name}`
  const short = info.code === DEFAULT_LANGUAGE ? 'த · EN' : info.code.split('-')[0].toUpperCase()

  return (
    <div ref={rootRef} className={`lang-menu is-${variant}${open ? ' is-open' : ''} ${className}`} onKeyDown={open ? onKeyDown : undefined}>
      <button
        ref={triggerRef}
        type="button"
        className="lm-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('language.choose')}: ${info.name}`}
        title={`${t('language.choose')}: ${info.name}`}
        onClick={() => (open ? close(false) : openMenu())}
      >
        {status === 'loading' ? <Loader2 size={17} className="lm-spin" aria-hidden="true" /> : <Globe size={17} aria-hidden="true" />}
        {variant === 'full' ? (
          <span className="lm-label" dir="auto">
            {label}
          </span>
        ) : (
          <span className="lm-code">{short}</span>
        )}
        <ChevronDown size={15} className="lm-chevron" aria-hidden="true" />
      </button>

      {open && (
        // (a scroll in the list stays in the list: on the welcome page a scroll means "enter")
        <div className="lm-panel" onWheel={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()}>
          <label className="lm-search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder={t('language.search')}
              aria-label={t('language.search')}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={options[active] ? `${listId}-${options[active].code}` : undefined}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
            />
          </label>
          <ul ref={listRef} id={listId} className="lm-list" role="listbox" aria-label={t('language.choose')}>
            {rows.map((row) =>
              row.type === 'heading' ? (
                <li key={row.id} className="lm-heading" role="presentation">
                  {row.label}
                </li>
              ) : (
                <li
                  key={row.lang.code}
                  id={`${listId}-${row.lang.code}`}
                  data-index={row.index}
                  data-code={row.lang.code}
                  role="option"
                  aria-selected={row.lang.code === lang}
                  className={`lm-option${row.index === active ? ' is-active' : ''}${row.lang.code === lang ? ' is-current' : ''}${row.lang.code === DEFAULT_LANGUAGE ? ' is-default' : ''}`}
                  onPointerMove={() => setActive(row.index)}
                  onClick={() => choose(row.lang.code)}
                >
                  <span className="lm-names">
                    <span className="lm-native" lang={row.lang.code === DEFAULT_LANGUAGE ? 'ta' : row.lang.code} dir={row.lang.dir}>
                      {row.lang.nativeName}
                    </span>
                    <span className="lm-english">
                      {row.lang.name}
                      {row.lang.code === DEFAULT_LANGUAGE && ` — ${t('language.default')}`}
                    </span>
                  </span>
                  <span className="lm-badges">
                    {row.lang.dir === 'rtl' && <span className="lm-badge">RTL</span>}
                    {!row.lang.mt && row.lang.code !== DEFAULT_LANGUAGE && (
                      <span className="lm-badge is-muted" title={t('language.noTranslation')}>
                        EN
                      </span>
                    )}
                    <span className="lm-code-tag">{row.lang.code}</span>
                    {row.lang.code === lang ? <Check size={16} className="lm-check" aria-hidden="true" /> : <span className="lm-check" />}
                  </span>
                </li>
              ),
            )}
            {!options.length && (
              <li className="lm-empty" role="presentation">
                {t('language.noMatch')}
              </li>
            )}
          </ul>
          <p className="lm-foot">{t('language.machineNote')}</p>
        </div>
      )}
    </div>
  )
}

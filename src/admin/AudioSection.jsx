import { useEffect, useMemo, useState } from 'react'
import { Languages, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { AUDIO_STATUSES, NARRATION_KINDS, translationKey } from '../data/audioTranslations'
import { NARRATIONS } from '../data/audioManifest'
import { LANGUAGES, languageByCode } from '../data/languages'
import { ROOMS, PLACES } from '../data/rooms'
import { ROOM_ENTER_AUDIO, NO_NARRATION, isNarrated } from '../data/roomAudio'
import { VIDEOS, YOUTUBE_VIDEOS } from '../data/videosData'
import { TIMELINE } from '../data/timeline'
import { ACHIEVEMENT_ITEMS } from '../data/achievementsData'
import { NEWSLETTERS } from '../data/newsletters'
import { BOOK_CHAPTERS } from '../data/aboutBook'
import { INSTRUMENTS } from '../data/instruments'
import { collectionById } from '../data/contentRegistry'
import { buildShelf } from '../data/catalogueBooks'
import { loadPublications } from '../data/publications'
import { MediaPreview, PathInput } from './FieldEditor'
import { Badge, Drawer } from './ui'
import { useToast } from './toast'

// Audio translations: each narratable item's audio per language. The ElevenLabs
// narrations (scripts/generate-audio.mjs) show as "generated"; an administrator can
// link or upload a recording for any language, mark it draft or ready, and a ready
// one is what the site plays (audioTranslations.js). Saved to audio.json → translations.

const en = (v) => (typeof v === 'string' ? v : (v?.en ?? v?.ta ?? ''))
const langName = (code) => {
  const l = languageByCode(code)
  return l ? (l.nativeName && l.nativeName !== l.name ? `${l.name} · ${l.nativeName}` : l.name) : code
}

// the items of each kind, with their titles
function itemsOf(kind, shelf) {
  switch (kind) {
    case 'rooms':
      return [{ id: 'atrium', title: PLACES.atrium.en }, { id: 'hallway', title: PLACES.hallway.en }, ...ROOMS.map((r) => ({ id: r.id, title: r.en }))].filter((r) => !NO_NARRATION.has(r.id))
    case 'welcomes':
      return Object.keys(ROOM_ENTER_AUDIO)
        .filter((id) => !NO_NARRATION.has(id))
        .map((id) => ({ id, title: `${ROOMS.find((r) => r.id === id)?.en ?? id}: ${ROOM_ENTER_AUDIO[id].titleEn}` }))
    case 'videos':
      return [...VIDEOS, ...YOUTUBE_VIDEOS].map((v) => ({ id: v.id, title: v.titleEn || v.titleTa }))
    case 'timeline':
      return TIMELINE.map((m) => ({ id: m.id, title: `${m.yearLabel || m.year} · ${en(m.label)}` }))
    case 'achievements':
      return ACHIEVEMENT_ITEMS.map((a) => ({ id: a.id, title: en(a.title) }))
    case 'records':
      return collectionById('records')
        .items()
        .filter((s) => isNarrated('records', s.id))
        .map((s) => ({ id: s.id, title: en(s.title) }))
    case 'newsletters':
      return NEWSLETTERS.map((v) => ({ id: v.id, title: `${v.label} · ${en(v.title)}` }))
    case 'about':
      return [{ id: 'wall', title: 'About Us wall' }, ...BOOK_CHAPTERS.map((c) => ({ id: `chapter-${c.id}`, title: `Floating book · ${en(c.title)}` }))]
    case 'instruments':
      return Object.values(INSTRUMENTS).map((c) => ({ id: c.id, title: c.titleEn }))
    case 'books':
      return (shelf ?? Object.keys(NARRATIONS.books ?? {}).map((id) => ({ id, title: id }))).map((b) => ({ id: b.id, title: b.title }))
    default:
      return []
  }
}

export default function AudioSection({ store }) {
  const toast = useToast()
  const [kind, setKind] = useState(NARRATION_KINDS[0].id)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [shelf, setShelf] = useState(null)
  const translations = useMemo(() => store.data?.translations ?? {}, [store.data])

  useEffect(() => {
    if (kind !== 'books' || shelf) return
    loadPublications()
      .then((p) => setShelf(buildShelf(p.catalogue).map((b) => ({ id: b.id, title: b.title }))))
      .catch(() => setShelf([]))
  }, [kind, shelf])

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return itemsOf(kind, shelf).filter((it) => !q || `${it.id} ${it.title}`.toLowerCase().includes(q))
  }, [kind, shelf, query])

  // the readiness of every kind, for the tabs
  const summary = (k) => {
    const list = itemsOf(k, k === 'books' ? shelf : null)
    const made = NARRATIONS[k] ?? {}
    const full = list.filter((it) => ['en', 'ta'].every((l) => made[it.id]?.[l] || translations[translationKey(k, it.id)]?.[l]?.status === 'ready')).length
    return `${full}/${list.length}`
  }

  const saveItem = async (key, langs) => {
    const next = { ...translations }
    if (Object.keys(langs).length) next[key] = langs
    else delete next[key]
    try {
      await store.save({ ...(store.data ?? {}), translations: next })
      toast('Audio translations saved. Ready recordings play on the site from the next visit.')
      setEditing(null)
    } catch (error) {
      toast(error.message, 'error')
    }
  }

  return (
    <div className="ad-content">
      <nav className="ad-collections" aria-label="Kinds of narration">
        <p className="ad-kicker">Narrations</p>
        {NARRATION_KINDS.map((k) => (
          <button key={k.id} type="button" className={`ad-collection${k.id === kind ? ' is-current' : ''}`} aria-current={k.id === kind ? 'true' : undefined} onClick={() => setKind(k.id)}>
            <span>{k.label}</span>
            <Badge>{summary(k.id)}</Badge>
          </button>
        ))}
        <p className="ad-help ad-pad">Figures: items with both English and Tamil ready. News & Events has no narration.</p>
      </nav>

      <section className="ad-panel" aria-labelledby="ad-audio-title">
        <header className="ad-panel-head">
          <div>
            <p className="ad-kicker">Audio translations</p>
            <h2 id="ad-audio-title">{NARRATION_KINDS.find((k) => k.id === kind).label}</h2>
            <p className="ad-muted">
              <Badge kind="ok">generated</Badge> made by <code>scripts/generate-audio.mjs</code> · <Badge kind="gold">ready</Badge> your recording, live · <Badge kind="muted">draft</Badge> not shown yet · <Badge kind="danger">missing</Badge> still to make
            </p>
          </div>
        </header>
        <label className="ad-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search narrations" />
        </label>
        <ul className="ad-list">
          {items.slice(0, 400).map((it) => {
            const key = translationKey(kind, it.id)
            const made = NARRATIONS[kind]?.[it.id] ?? {}
            const own = translations[key] ?? {}
            const langs = [...new Set(['en', 'ta', ...Object.keys(made), ...Object.keys(own)])]
            return (
              <li key={it.id} className="ad-item">
                <div className="ad-item-text">
                  <strong>{it.title}</strong>
                  <code>{key}</code>
                </div>
                <div className="ad-item-status is-wrap">
                  {langs.map((l) => {
                    const o = own[l]
                    const status = o?.status ?? (made[l] ? 'generated' : 'missing')
                    return (
                      <Badge key={l} kind={{ generated: 'ok', ready: 'gold', draft: 'muted', missing: 'danger' }[status]}>
                        {l.toUpperCase()} · {status}
                      </Badge>
                    )
                  })}
                </div>
                <div className="ad-item-actions">
                  <button type="button" className="ad-btn is-small" onClick={() => setEditing({ key, title: it.title, made, own })}>
                    <Pencil size={14} aria-hidden="true" /> Manage
                  </button>
                </div>
              </li>
            )
          })}
          {!items.length && <li className="ad-empty">{kind === 'books' && !shelf ? 'Loading the book list…' : 'Nothing matches.'}</li>}
        </ul>
      </section>

      {editing && <TranslationEditor editing={editing} saving={store.saving} onCancel={() => setEditing(null)} onSave={saveItem} />}
    </div>
  )
}

function TranslationEditor({ editing, saving, onCancel, onSave }) {
  const toast = useToast()
  const [langs, setLangs] = useState(() => structuredClone(editing.own))
  const [adding, setAdding] = useState('')
  const shown = [...new Set(['en', 'ta', ...Object.keys(editing.made), ...Object.keys(langs)])]
  const set = (l, patch) => setLangs((s) => ({ ...s, [l]: { status: 'draft', src: '', ...(s[l] ?? {}), ...patch, updated: new Date().toISOString().slice(0, 10) } }))
  const drop = (l) =>
    setLangs((s) => {
      const next = { ...s }
      delete next[l]
      return next
    })
  const submit = () => {
    const bad = Object.entries(langs).find(([, e]) => e.status === 'ready' && !e.src)
    if (bad) return toast(`${langName(bad[0])}: a ready recording needs an audio file or link.`, 'error')
    onSave(editing.key, langs)
  }
  return (
    <Drawer
      wide
      title={editing.title}
      subtitle={`Audio translations · ${editing.key}`}
      onClose={onCancel}
      footer={
        <div className="ad-row is-end">
          <button type="button" className="ad-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="ad-btn is-primary" onClick={submit} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      }
    >
      <div className="ad-stack is-tight">
        {shown.map((l) => {
          const generated = editing.made[l]
          const own = langs[l]
          return (
            <section key={l} className="ad-lang-card">
              <header className="ad-row is-between">
                <h3>
                  <Languages size={16} aria-hidden="true" /> {langName(l)}
                </h3>
                {own && (
                  <button type="button" className="ad-icon-btn is-danger" onClick={() => drop(l)} aria-label={`Remove your ${langName(l)} entry`} title="Remove your entry">
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </header>
              {generated && (
                <div className="ad-generated">
                  <Badge kind="ok">generated</Badge> <code>{decodeURI(generated)}</code>
                  <MediaPreview media="audio" src={generated} />
                </div>
              )}
              {own ? (
                <div className="ad-form">
                  <div className="ad-grid-2">
                    <label>
                      <span className="ad-label">Status</span>
                      <select className="ad-input" value={own.status} onChange={(e) => set(l, { status: e.target.value })}>
                        {AUDIO_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="ad-label">Note</span>
                      <input className="ad-input" value={own.note ?? ''} onChange={(e) => set(l, { note: e.target.value })} placeholder="e.g. recorded by …, to be checked" />
                    </label>
                  </div>
                  <span className="ad-label">Audio file or link</span>
                  <PathInput media="audio" value={own.src} onChange={(src) => set(l, { src })} />
                  {own.status === 'ready' && generated && <p className="ad-help">Ready: this recording plays instead of the generated one, and the generator leaves this language alone.</p>}
                </div>
              ) : (
                <button type="button" className="ad-btn is-small" onClick={() => set(l, { status: generated ? 'draft' : 'missing' })}>
                  <Plus size={14} aria-hidden="true" /> {generated ? 'Use another recording' : 'Add a recording or mark as to-do'}
                </button>
              )}
            </section>
          )
        })}
        <div className="ad-row">
          <select className="ad-input" value={adding} onChange={(e) => setAdding(e.target.value)} aria-label="Add a language">
            <option value="">Add another language…</option>
            {LANGUAGES.filter((l) => !shown.includes(l.code) && l.code !== 'ta-en').map((l) => (
              <option key={l.code} value={l.code}>
                {langName(l.code)}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="ad-btn"
            disabled={!adding}
            onClick={() => {
              set(adding, { status: 'missing' })
              setAdding('')
            }}
          >
            <Plus size={14} aria-hidden="true" /> Add
          </button>
        </div>
        <p className="ad-help">A visitor reading the site in a language with a ready recording gets a “Listen in …” button for it beside English and Tamil.</p>
      </div>
    </Drawer>
  )
}

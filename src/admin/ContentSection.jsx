import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, RotateCcw, Search, Trash2, Undo2 } from 'lucide-react'
import { COLLECTIONS, idOf, mergedEntries, validateItem } from '../data/contentRegistry'
import { buildShelf, catalogueNoOf, catalogueRecord, withCatalogueFacts } from '../data/catalogueBooks'
import { bilingual } from '../data/booksData'
import { loadPublications } from '../data/publications'
import { Badge, Confirm, Drawer } from './ui'
import { useToast } from './toast'
import { Field } from './FieldEditor'
import { cleanEntry } from './fields'

// Content: every collection the site is built from (contentRegistry.js), to add,
// edit, delete or revert entries. Each save writes public/data/admin/content.json;
// visitors see it the next time they open the site.

const clone = (v) => JSON.parse(JSON.stringify(v ?? null))
const MODE_LABEL = { full: 'Add · edit · delete', edit: 'Edit only (fixed places in the museum)', overlay: 'Texts over the catalogue' }

/* ---------- the Books shelf (from publications.json) ---------- */
let shelfPromise = null
function loadShelf() {
  shelfPromise ??= loadPublications().then((pubs) => buildShelf(pubs.catalogue).map((b) => ({ id: b.id, title: b.title, titleTa: b.titleTa ?? '' })))
  return shelfPromise
}
let detailsPromise = null
// a book's current texts as the details panel shows them, to start the form from
async function bookTexts(id) {
  detailsPromise ??= import('../data/book-details.json').then((m) => m.default)
  const details = await detailsPromise
  const record = id.startsWith('pub-') ? catalogueRecord(catalogueNoOf(id)) : withCatalogueFacts(id, details.books[id] ?? null)
  if (!record) return {}
  const { en, ta } = bilingual(record)
  return {
    titleEn: en.title ?? '',
    titleTa: ta.title ?? '',
    subtitleEn: en.subtitle ?? '',
    subtitleTa: ta.subtitle ?? '',
    subjectsEn: en.subjects ?? '',
    subjectsTa: ta.subjects ?? '',
    descriptionEn: (en.description ?? []).join('\n\n'),
    descriptionTa: (ta.description ?? []).join('\n\n'),
    audioEn: record.audioEn ?? '',
    audioTa: record.audioTa ?? '',
  }
}

export default function ContentSection({ store }) {
  const toast = useToast()
  const [current, setCurrent] = useState(COLLECTIONS[0].id)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // { id, item, isNew }
  const [confirm, setConfirm] = useState(null)
  const [shelf, setShelf] = useState(null)
  const collection = COLLECTIONS.find((c) => c.id === current)
  const content = useMemo(() => store.data ?? {}, [store.data])
  const entry = useMemo(() => content.collections?.[current] ?? {}, [content, current])

  useEffect(() => {
    if (current !== 'books' || shelf) return
    loadShelf().then(setShelf, (e) => toast(`Could not load the book list: ${e.message}`, 'error'))
  }, [current, shelf, toast])

  const entries = useMemo(() => {
    const base = collection.id === 'books' ? (shelf ?? []) : collection.items()
    return mergedEntries(collection, entry, base)
  }, [collection, entry, shelf])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter(({ id, item }) => [id, collection.title(item), collection.subtitle?.(item)].join(' ').toLowerCase().includes(q))
  }, [entries, query, collection])

  // writes one collection's changes
  const saveEntry = useCallback(
    async (next, message) => {
      const collections = { ...(content.collections ?? {}), [current]: next }
      if (!Object.keys(next.items ?? {}).length && !(next.deleted ?? []).length) delete collections[current]
      try {
        await store.save({ ...content, collections })
        toast(message)
        return true
      } catch (error) {
        toast(error.message, 'error')
        return false
      }
    },
    [content, current, store, toast],
  )

  const startEdit = async (e) => {
    if (collection.id === 'books') {
      const base = entry.items?.[e.id] ?? (await bookTexts(e.id))
      setEditing({ id: e.id, item: clone(base), isNew: false })
    } else setEditing({ id: e.id, item: clone(e.item), isNew: false })
  }
  const startNew = () => setEditing({ id: null, item: clone(collection.blank?.() ?? {}), isNew: true })

  const onSave = async (item) => {
    const cleaned = cleanEntry(collection.fields, item)
    const existingIds = entries.map((e) => e.id)
    const problem = collection.mode === 'overlay' ? null : validateItem(collection, cleaned, { existingIds, isNew: editing.isNew })
    if (problem) return problem
    let id = editing.id
    if (editing.isNew) {
      id = collection.idOf ? `${collection.id}-${Date.now().toString(36)}` : cleaned.id
      if (collection.idOf) cleaned.id = id
    }
    const ok = await saveEntry({ ...entry, items: { ...(entry.items ?? {}), [id]: cleaned } }, editing.isNew ? 'Entry added. Visitors see it on their next visit.' : 'Changes saved. Visitors see them on their next visit.')
    if (ok) setEditing(null)
    return null
  }

  const remove = (e) =>
    setConfirm({
      title: 'Delete this entry?',
      message: `“${collection.title(e.item)}” will be removed from the website. ${e.status === 'new' ? 'It was added here, so it is gone for good.' : 'It can be restored from this list later.'}`,
      onConfirm: async () => {
        setConfirm(null)
        if (e.status === 'new') {
          const items = { ...(entry.items ?? {}) }
          delete items[e.id]
          await saveEntry({ ...entry, items }, 'Entry deleted.')
        } else await saveEntry({ ...entry, deleted: [...new Set([...(entry.deleted ?? []), e.id])] }, 'Entry deleted. You can restore it from the list.')
      },
    })
  const restore = (e) => saveEntry({ ...entry, deleted: (entry.deleted ?? []).filter((d) => d !== e.id) }, 'Entry restored.')
  const revert = (e) =>
    setConfirm({
      title: 'Revert to the original?',
      message: `Your changes to “${collection.title(e.item)}” will be discarded and the website’s own text used again.`,
      confirmLabel: 'Revert',
      onConfirm: async () => {
        setConfirm(null)
        const items = { ...(entry.items ?? {}) }
        delete items[e.id]
        await saveEntry({ ...entry, items }, 'Reverted to the original.')
      },
    })

  const groups = [...new Set(COLLECTIONS.map((c) => c.group))]
  const changedIn = (c) => Object.keys(content.collections?.[c.id]?.items ?? {}).length + (content.collections?.[c.id]?.deleted?.length ?? 0)

  return (
    <div className="ad-content">
      <nav className="ad-collections" aria-label="Collections">
        {groups.map((g) => (
          <div key={g} className="ad-collection-group">
            <p className="ad-kicker">{g}</p>
            {COLLECTIONS.filter((c) => c.group === g).map((c) => (
              <button
                key={c.id}
                type="button"
                className={`ad-collection${c.id === current ? ' is-current' : ''}`}
                aria-current={c.id === current ? 'true' : undefined}
                onClick={() => {
                  setCurrent(c.id)
                  setQuery('')
                }}
              >
                <span>{c.label}</span>
                {changedIn(c) > 0 && <Badge kind="gold">{changedIn(c)} changed</Badge>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <section className="ad-panel" aria-labelledby="ad-coll-title">
        <header className="ad-panel-head">
          <div>
            <p className="ad-kicker">{collection.group}</p>
            <h2 id="ad-coll-title">{collection.label}</h2>
            <p className="ad-muted">{collection.description}</p>
            <p className="ad-mode">
              <Badge>{MODE_LABEL[collection.mode]}</Badge> <span className="ad-muted">{entries.filter((e) => !e.deleted).length} entries</span>
            </p>
          </div>
          {collection.mode === 'full' && (
            <button type="button" className="ad-btn is-primary" onClick={startNew}>
              <Plus size={16} aria-hidden="true" /> Add entry
            </button>
          )}
        </header>

        <label className="ad-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder={`Search ${collection.label.toLowerCase()}…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${collection.label}`} />
        </label>

        {collection.id === 'books' && !shelf ? (
          <p className="ad-muted ad-pad">Loading the book list…</p>
        ) : (
          <ul className="ad-list">
            {shown.slice(0, 400).map((e, i) => (
              <li key={e.id} className={`ad-item${e.deleted ? ' is-deleted' : ''}`}>
                <div className="ad-item-text">
                  <strong>{collection.title(e.item) || <em>Untitled</em>}</strong>
                  {collection.subtitle?.(e.item) && <span lang="ta">{collection.subtitle(e.item)}</span>}
                  <code>{e.id ?? idOf(collection, e.item, i)}</code>
                </div>
                <div className="ad-item-status">
                  {e.deleted ? <Badge kind="danger">Deleted</Badge> : e.status === 'new' ? <Badge kind="ok">New</Badge> : e.status === 'edited' ? <Badge kind="gold">Edited</Badge> : null}
                </div>
                <div className="ad-item-actions">
                  {e.deleted ? (
                    <button type="button" className="ad-btn is-small" onClick={() => restore(e)}>
                      <Undo2 size={14} aria-hidden="true" /> Restore
                    </button>
                  ) : (
                    <>
                      <button type="button" className="ad-btn is-small" onClick={() => startEdit(e)} aria-label={`Edit ${collection.title(e.item)}`}>
                        <Pencil size={14} aria-hidden="true" /> Edit
                      </button>
                      {e.status === 'edited' && (
                        <button type="button" className="ad-icon-btn" onClick={() => revert(e)} aria-label={`Revert ${collection.title(e.item)} to the original`} title="Revert to the original">
                          <RotateCcw size={15} aria-hidden="true" />
                        </button>
                      )}
                      {collection.mode === 'full' && (
                        <button type="button" className="ad-icon-btn is-danger" onClick={() => remove(e)} aria-label={`Delete ${collection.title(e.item)}`} title="Delete">
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </li>
            ))}
            {!shown.length && <li className="ad-empty">Nothing matches “{query}”.</li>}
            {shown.length > 400 && <li className="ad-empty">Showing the first 400: search to narrow the list.</li>}
          </ul>
        )}
      </section>

      {editing && <EntryEditor collection={collection} editing={editing} saving={store.saving} onCancel={() => setEditing(null)} onSave={onSave} />}
      {confirm && <Confirm {...confirm} onCancel={() => setConfirm(null)} />}
    </div>
  )
}

function EntryEditor({ collection, editing, saving, onCancel, onSave }) {
  const [item, setItem] = useState(editing.item ?? {})
  const [invalid, setInvalid] = useState({})
  const [problem, setProblem] = useState(null)
  const bad = Object.values(invalid).some(Boolean)
  const fields = editing.isNew ? collection.fields : collection.fields.map((f) => (f.idField ? { ...f, help: 'The ID of an existing entry stays as it is.', disabled: true } : f))
  const submit = async (e) => {
    e.preventDefault()
    if (bad) return setProblem('Fix the fields marked invalid first.')
    setProblem(await onSave(item))
  }
  return (
    <Drawer
      wide
      title={editing.isNew ? `New entry · ${collection.label}` : `Edit · ${collection.title(editing.item) || collection.label}`}
      subtitle={editing.isNew ? collection.description : `ID: ${editing.id}`}
      onClose={onCancel}
      footer={
        <>
          {problem && (
            <p className="ad-field-error" role="alert">
              {problem}
            </p>
          )}
          <div className="ad-row is-end">
            <button type="button" className="ad-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" form="ad-entry-form" className="ad-btn is-primary" disabled={saving}>
              {saving ? 'Saving…' : editing.isNew ? 'Add entry' : 'Save changes'}
            </button>
          </div>
        </>
      }
    >
      <form id="ad-entry-form" className="ad-form" onSubmit={submit} noValidate>
        {fields.map((f) => (
          <Field key={f.key} field={f} value={item[f.key]} disabled={f.disabled} onChange={(v) => setItem((it) => ({ ...it, [f.key]: v }))} onInvalid={(key, isBad) => setInvalid((m) => ({ ...m, [key]: isBad }))} />
        ))}
      </form>
    </Drawer>
  )
}

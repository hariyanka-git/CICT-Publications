import { useEffect, useId, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react'
import { api } from './api'
import { useToast } from './toast'
import { addKnownFile, asBi, fileLists } from './fields'

// A form for one entry, from its collection's fields (contentRegistry.js). Values
// are kept in the shape the site uses ({ en, ta }, arrays, objects), so a saved
// entry drops straight into the data.

const paras = (text) =>
  String(text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

/* ---------- files in public/, for the path fields (fields.js) ---------- */
function useFiles(kind) {
  const [files, setFiles] = useState(() => fileLists[kind]?.value ?? [])
  useEffect(() => {
    if (!kind || kind === 'video') return
    fileLists[kind] ??= { promise: api.files(kind).then((d) => d.files).catch(() => []) }
    let alive = true
    fileLists[kind].promise.then((f) => {
      fileLists[kind].value = f
      if (alive) setFiles(f)
    })
    return () => {
      alive = false
    }
  }, [kind])
  return files
}

export function MediaPreview({ media, src }) {
  if (!src) return null
  const url = /^https?:/.test(src) ? src : encodeURI(decodeURI(src))
  if (media === 'image') return <img className="ad-preview-img" src={url} alt="" loading="lazy" />
  if (media === 'audio') return <audio className="ad-preview-audio" controls preload="none" src={url} />
  if (media === 'video') return <video className="ad-preview-video" controls preload="metadata" src={url} />
  return null
}

export function PathInput({ value, onChange, media, id, placeholder }) {
  const files = useFiles(media)
  const toast = useToast()
  const listId = useId()
  const [busy, setBusy] = useState(false)
  const canUpload = media === 'audio' || media === 'image'
  const upload = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      const { src } = await api.upload(media, file)
      addKnownFile(media, src)
      onChange(src)
      toast(`Uploaded ${file.name}`)
    } catch (error) {
      toast(error.message, 'error')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="ad-path">
      <div className="ad-row">
        <input id={id} className="ad-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} list={files.length ? listId : undefined} placeholder={placeholder ?? (media === 'audio' ? '/audio/… .mp3 or https://…' : media === 'image' ? '/images/… .jpg' : '/…')} spellCheck={false} />
        {canUpload && (
          <label className={`ad-btn is-small${busy ? ' is-busy' : ''}`}>
            <Upload size={14} aria-hidden="true" /> {busy ? 'Uploading…' : 'Upload'}
            <input type="file" accept={media === 'audio' ? 'audio/*' : 'image/*'} hidden disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        )}
      </div>
      {files.length > 0 && (
        <datalist id={listId}>
          {files.slice(0, 1500).map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
      )}
      <MediaPreview media={media} src={value} />
    </div>
  )
}

/* ---------- one field ---------- */
function JsonInput({ value, onChange, onInvalid, id }) {
  const [text, setText] = useState(() => (value === undefined ? '' : JSON.stringify(value, null, 2)))
  const [error, setError] = useState(null)
  return (
    <>
      <textarea
        id={id}
        className={`ad-input is-code${error ? ' is-invalid' : ''}`}
        rows={Math.min(14, Math.max(3, text.split('\n').length))}
        value={text}
        spellCheck={false}
        onChange={(e) => {
          const next = e.target.value
          setText(next)
          if (!next.trim()) {
            setError(null)
            onInvalid(false)
            return onChange(undefined)
          }
          try {
            onChange(JSON.parse(next))
            setError(null)
            onInvalid(false)
          } catch {
            setError('Not valid JSON yet')
            onInvalid(true)
          }
        }}
      />
      {error && <p className="ad-field-error">{error}</p>}
    </>
  )
}

function Rows({ rows, onChange, render, blank, addLabel }) {
  const move = (i, d) => {
    const next = [...rows]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div className="ad-rows">
      {rows.map((row, i) => (
        <div className="ad-row-item" key={i}>
          <span className="ad-row-no">{i + 1}</span>
          <div className="ad-row-body">{render(row, (v) => onChange(rows.map((r, j) => (j === i ? v : r))), i)}</div>
          <div className="ad-row-tools">
            <button type="button" className="ad-icon-btn is-small" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move entry ${i + 1} up`}>
              <ArrowUp size={14} aria-hidden="true" />
            </button>
            <button type="button" className="ad-icon-btn is-small" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Move entry ${i + 1} down`}>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
            <button type="button" className="ad-icon-btn is-small is-danger" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Remove entry ${i + 1}`}>
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="ad-btn is-small" onClick={() => onChange([...rows, blank()])}>
        <Plus size={14} aria-hidden="true" /> {addLabel}
      </button>
    </div>
  )
}

export function Field({ field, value, onChange, onInvalid, idPrefix = 'f', disabled = false }) {
  const id = `${idPrefix}-${field.key}`
  const label = (
    <label className="ad-label" htmlFor={['bool', 'bi', 'bitext', 'biparas', 'bilist', 'list', 'strings'].includes(field.type) ? undefined : id}>
      {field.label}
      {field.required && <span className="ad-req"> *</span>}
    </label>
  )
  let control
  switch (field.type) {
    case 'textarea':
      control = <textarea id={id} className="ad-input" rows={5} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      break
    case 'number':
      control = <input id={id} type="number" className="ad-input is-short" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} disabled={disabled} />
      break
    case 'bool':
      control = (
        <label className="ad-check">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} disabled={disabled} /> Yes
        </label>
      )
      break
    case 'select':
      control = (
        <select id={id} className="ad-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          <option value="">— choose —</option>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
      break
    case 'path':
      control = <PathInput id={id} value={value} onChange={onChange} media={field.media} />
      break
    case 'bi':
    case 'bitext': {
      const v = asBi(value)
      const Tag = field.type === 'bi' ? 'input' : 'textarea'
      control = (
        <div className="ad-bi">
          <label>
            <span>English</span>
            <Tag className="ad-input" rows={field.type === 'bi' ? undefined : 4} value={v.en ?? ''} onChange={(e) => onChange({ ...v, en: e.target.value })} disabled={disabled} />
          </label>
          <label lang="ta">
            <span>தமிழ்</span>
            <Tag className="ad-input is-tamil" rows={field.type === 'bi' ? undefined : 4} value={v.ta ?? ''} onChange={(e) => onChange({ ...v, ta: e.target.value })} disabled={disabled} />
          </label>
        </div>
      )
      break
    }
    case 'biparas': {
      const v = value ?? {}
      control = (
        <div className="ad-bi">
          <label>
            <span>English (paragraphs separated by a blank line)</span>
            <textarea className="ad-input" rows={7} defaultValue={(v.en ?? []).join('\n\n')} onChange={(e) => onChange({ ...v, en: paras(e.target.value) })} disabled={disabled} />
          </label>
          <label lang="ta">
            <span>தமிழ்</span>
            <textarea className="ad-input is-tamil" rows={7} defaultValue={(v.ta ?? []).join('\n\n')} onChange={(e) => onChange({ ...v, ta: paras(e.target.value) })} disabled={disabled} />
          </label>
        </div>
      )
      break
    }
    case 'strings':
      control = (
        <textarea
          className="ad-input"
          rows={5}
          defaultValue={(value ?? []).join('\n')}
          onChange={(e) =>
            onChange(
              e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            )
          }
          disabled={disabled}
        />
      )
      break
    case 'bilist':
      control = (
        <Rows
          rows={Array.isArray(value) ? value : []}
          onChange={onChange}
          blank={() => ({ en: '', ta: '' })}
          addLabel="Add"
          render={(row, set) => <Field field={{ key: 'row', label: '', type: field.multiline ? 'bitext' : 'bi' }} value={row} onChange={set} onInvalid={onInvalid} idPrefix={`${id}-r`} />}
        />
      )
      break
    case 'list':
      control = (
        <Rows
          rows={Array.isArray(value) ? value : []}
          onChange={onChange}
          blank={() => ({})}
          addLabel={`Add to ${field.label.toLowerCase()}`}
          render={(row, set, i) => (
            <div className="ad-subform">
              {field.of.map((sub) => (
                <Field key={sub.key} field={sub} value={row?.[sub.key]} onChange={(v) => set({ ...row, [sub.key]: v })} onInvalid={onInvalid} idPrefix={`${id}-${i}`} />
              ))}
            </div>
          )}
        />
      )
      break
    case 'json':
      control = <JsonInput id={id} value={value} onChange={onChange} onInvalid={(bad) => onInvalid?.(field.key, bad)} />
      break
    default:
      control = <input id={id} className="ad-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} spellCheck={field.idField ? false : undefined} />
  }
  return (
    <div className={`ad-field is-${field.type}`}>
      {field.label && label}
      {control}
      {field.help && <p className="ad-help">{field.help}</p>}
    </div>
  )
}

import { useState } from 'react'
import { Music, Plus, Save, Trash2 } from 'lucide-react'
import { DEFAULT_TRACK } from '../utils/AudioManager'
import { ROOMS, PLACES } from '../data/rooms'
import { ROOM_ENTER_AUDIO } from '../data/roomAudio'
import { NARRATIONS } from '../data/audioManifest'
import { MediaPreview, PathInput } from './FieldEditor'
import { Badge, Toggle } from './ui'
import { useToast } from './toast'

// Music & audio: the background music (tracks, which plays where, its level and
// whether it starts by itself), the interface's sound effects, and the rooms'
// spoken welcomes. Saved to public/data/admin/audio.json (music, welcomes); the site
// applies them through AudioManager.configureAudio and siteOverrides.js.

// as the site plays them when nothing is saved (AudioManager.configureAudio)
const MUSIC_DEFAULTS = { enabled: true, tracks: [DEFAULT_TRACK], rooms: {}, volume: 0.2, autoplay: true, defaultMuted: false, sfxEnabled: true, sfxVolume: 0.5 }
const PLACE_LIST = [
  { id: 'atrium', label: PLACES.atrium.en },
  { id: 'hallway', label: PLACES.hallway.en },
  ...ROOMS.map((r) => ({ id: r.id, label: r.en })),
]
const WELCOME_LANGS = [
  ['en', 'English'],
  ['ta', 'Tamil'],
  ['hi', 'Hindi'],
]

export default function MusicSection({ store }) {
  const toast = useToast()
  const saved = store.data ?? {}
  const [music, setMusic] = useState(() => ({ ...MUSIC_DEFAULTS, ...(saved.music ?? {}) }))
  const [welcomes, setWelcomes] = useState(() => saved.welcomes ?? {})
  const dirty = JSON.stringify({ music, welcomes }) !== JSON.stringify({ music: { ...MUSIC_DEFAULTS, ...(saved.music ?? {}) }, welcomes: saved.welcomes ?? {} })
  const setTrack = (i, patch) => setMusic((m) => ({ ...m, tracks: m.tracks.map((t, j) => (j === i ? { ...t, ...patch } : t)) }))
  const setRoom = (place, value) =>
    setMusic((m) => {
      const rooms = { ...m.rooms }
      if (value === '') delete rooms[place]
      else rooms[place] = value
      return { ...m, rooms }
    })
  const setWelcome = (room, patch) => setWelcomes((w) => ({ ...w, [room]: { ...(w[room] ?? {}), ...patch } }))

  const save = async () => {
    const tracks = music.tracks.filter((t) => t.src)
    const ids = tracks.map((t) => t.id)
    if (new Set(ids).size !== ids.length || ids.some((id) => !/^[a-z0-9-]+$/.test(id))) return toast('Each track needs its own ID (lower-case letters, digits, hyphens).', 'error')
    try {
      await store.save({ ...saved, music: { ...music, tracks }, welcomes })
      toast('Music and audio saved. Visitors hear the change on their next visit.')
    } catch (error) {
      toast(error.message, 'error')
    }
  }

  return (
    <div className="ad-stack">
      <section className="ad-panel" aria-labelledby="ad-tracks">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-tracks">Background music tracks</h2>
            <p className="ad-muted">Soft music behind the museum. It pauses by itself whenever a welcome, a narration, a recording or a film plays, and carries on after. Loop points are in seconds (0 = the whole file).</p>
          </div>
          <button type="button" className="ad-btn" onClick={() => setMusic((m) => ({ ...m, tracks: [...m.tracks, { id: `track-${m.tracks.length + 1}`, title: '', src: '', loopStart: 0, loopEnd: 0 }] }))}>
            <Plus size={16} aria-hidden="true" /> Add track
          </button>
        </header>
        <div className="ad-rows">
          {music.tracks.map((t, i) => (
            <div key={i} className="ad-track">
              <Music size={18} aria-hidden="true" />
              <div className="ad-track-fields">
                <div className="ad-grid-3">
                  <label>
                    <span className="ad-label">ID</span>
                    <input className="ad-input" value={t.id} onChange={(e) => setTrack(i, { id: e.target.value.trim() })} spellCheck={false} />
                  </label>
                  <label className="ad-span-2">
                    <span className="ad-label">Title</span>
                    <input className="ad-input" value={t.title ?? ''} onChange={(e) => setTrack(i, { title: e.target.value })} />
                  </label>
                </div>
                <span className="ad-label">Audio file</span>
                <PathInput media="audio" value={t.src} onChange={(src) => setTrack(i, { src })} />
                <div className="ad-grid-3">
                  <label>
                    <span className="ad-label">Loop from (s)</span>
                    <input className="ad-input" type="number" step="0.01" min="0" value={t.loopStart ?? 0} onChange={(e) => setTrack(i, { loopStart: Number(e.target.value) || 0 })} />
                  </label>
                  <label>
                    <span className="ad-label">Loop to (s)</span>
                    <input className="ad-input" type="number" step="0.01" min="0" value={t.loopEnd ?? 0} onChange={(e) => setTrack(i, { loopEnd: Number(e.target.value) || 0 })} />
                  </label>
                </div>
              </div>
              <button type="button" className="ad-icon-btn is-danger" onClick={() => setMusic((m) => ({ ...m, tracks: m.tracks.filter((_, j) => j !== i) }))} aria-label={`Remove track ${t.title || t.id}`} disabled={music.tracks.length === 1}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="ad-panel" aria-labelledby="ad-assign">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-assign">Which music plays where</h2>
            <p className="ad-muted">The music crossfades as the visitor moves between places.</p>
          </div>
        </header>
        <div className="ad-assign">
          {[{ id: 'default', label: 'Everywhere else (default)' }, ...PLACE_LIST].map((p) => (
            <label key={p.id} className="ad-assign-row">
              <span>{p.label}</span>
              <select className="ad-input" value={music.rooms[p.id] ?? ''} onChange={(e) => setRoom(p.id, e.target.value)}>
                <option value="">{p.id === 'default' ? `First track (${music.tracks[0]?.title || music.tracks[0]?.id || '—'})` : 'Same as the default'}</option>
                {music.tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title || t.id}
                  </option>
                ))}
                <option value="none">No music</option>
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="ad-panel" aria-labelledby="ad-behaviour">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-behaviour">Volume & behaviour</h2>
          </div>
        </header>
        <div className="ad-grid-2">
          <label className="ad-slider">
            <span className="ad-label">Music volume · {Math.round(music.volume * 100)}%</span>
            <input type="range" min="0" max="1" step="0.01" value={music.volume} onChange={(e) => setMusic((m) => ({ ...m, volume: Number(e.target.value) }))} />
          </label>
          <label className="ad-slider">
            <span className="ad-label">Effects volume · {Math.round(music.sfxVolume * 100)}%</span>
            <input type="range" min="0" max="1" step="0.01" value={music.sfxVolume} onChange={(e) => setMusic((m) => ({ ...m, sfxVolume: Number(e.target.value) }))} disabled={!music.sfxEnabled} />
          </label>
          <Toggle checked={music.enabled} onChange={(v) => setMusic((m) => ({ ...m, enabled: v }))} label="Background music" help="The soft piano behind the museum. Off: no music anywhere, and no music button in the top bar." />
          <Toggle checked={music.autoplay} onChange={(v) => setMusic((m) => ({ ...m, autoplay: v }))} label="Start the music by itself" help="At the visitor’s first click, tap or key press (browsers allow no sound before that). Off: it starts only from the music button in the top bar. Visitors can always switch it off there." />
          <Toggle checked={music.sfxEnabled} onChange={(v) => setMusic((m) => ({ ...m, sfxEnabled: v }))} label="Interface sound effects" help="Clicks, doors and page turns." />
          <Toggle checked={music.defaultMuted} onChange={(v) => setMusic((m) => ({ ...m, defaultMuted: v }))} label="Start muted" help="For first-time visitors; their own mute button choice is remembered and wins." />
        </div>
      </section>

      <section className="ad-panel" aria-labelledby="ad-welcomes">
        <header className="ad-panel-head">
          <div>
            <h2 id="ad-welcomes">Room welcomes</h2>
            <p className="ad-muted">Spoken on arriving in a room, in the visitor’s language: English, Tamil or Hindi from the generated welcomes (Audio translations → Room welcomes), and in Tamil & English the recording below. Turn all welcomes off under UI & display.</p>
          </div>
        </header>
        <div className="ad-stack is-tight">
          {Object.keys(ROOM_ENTER_AUDIO).map((room) => {
            const base = ROOM_ENTER_AUDIO[room]
            const w = welcomes[room] ?? {}
            const made = NARRATIONS.welcomes?.[room] ?? {}
            return (
              <div key={room} className="ad-welcome">
                <div className="ad-row is-between">
                  <strong>{ROOMS.find((r) => r.id === room)?.en ?? room}</strong>
                  <Toggle checked={w.enabled !== false} onChange={(v) => setWelcome(room, { enabled: v })} label="Spoken welcome" />
                </div>
                <span className="ad-label">Tamil & English recording</span>
                <PathInput media="audio" value={w.src ?? base.src} onChange={(src) => setWelcome(room, { src: src === base.src ? undefined : src })} />
                <div className="ad-bi">
                  <label>
                    <span>Caption (English)</span>
                    <input className="ad-input" value={w.titleEn ?? base.titleEn} onChange={(e) => setWelcome(room, { titleEn: e.target.value })} />
                  </label>
                  <label lang="ta">
                    <span>Caption (Tamil)</span>
                    <input className="ad-input is-tamil" value={w.titleTa ?? base.titleTa} onChange={(e) => setWelcome(room, { titleTa: e.target.value })} />
                  </label>
                </div>
                <div className="ad-langs">
                  {WELCOME_LANGS.map(([lang, name]) => (
                    <div key={lang} className="ad-lang-chip">
                      <Badge kind={made[lang] ? 'ok' : 'muted'}>
                        {name}: {made[lang] ? 'generated' : 'missing'}
                      </Badge>
                      {made[lang] && <MediaPreview media="audio" src={made[lang]} />}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="ad-savebar">
        <span className="ad-muted">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
        <button type="button" className="ad-btn is-primary" disabled={!dirty || store.saving} onClick={save}>
          <Save size={16} aria-hidden="true" /> {store.saving ? 'Saving…' : 'Save music & audio'}
        </button>
      </div>
    </div>
  )
}

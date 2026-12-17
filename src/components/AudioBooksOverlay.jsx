import { useEffect, useRef, useState } from 'react'
import { Play, Volume2, X } from 'lucide-react'
import AudioPlayerWidget from './AudioPlayerWidget'
import { AUDIO_BOOKS, AUDIO_CATEGORIES, AUDIO_SERIES, inCategory } from '../data/audiobooks'
import { playSFX } from '../utils/AudioManager'
import { roomById } from '../data/rooms'
import { useLanguage } from '../context/LanguageContext'
import './AudioBooksOverlay.css'

// The Audio Books room's listening modal, opened from a wall card or the gold
// pedestal: the series title, filter pills, the golden lotus player and the
// track list. The player steps through the whole series; the pills only narrow
// the list.

// each recording opens with its spoken introduction, where one has been generated
// (the recordings are recitations in Tamil; their titles follow the site's language)
const playlistFor = (tr, bilingual) => AUDIO_BOOKS.map((t) => ({ lang: 'ta', src: t.src, intro: t.intro, title: bilingual ? t.titleEn : tr({ en: t.titleEn, ta: t.titleTa }), subtitle: t.titleTa }))

/** `trackId`: the recording to start with (the first if none). */
export default function AudioBooksOverlay({ trackId, onClose }) {
  const { t, tr, pair, bilingual } = useLanguage()
  const PLAYLIST = playlistFor(tr, bilingual)
  const [roomName, roomNameTa] = pair(roomById('audio'))
  const closeRef = useRef(null)
  const [category, setCategory] = useState('all')
  const [current, setCurrent] = useState(Math.max(0, AUDIO_BOOKS.findIndex((t) => t.id === trackId)))
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      // full screen handles its own Escape
      if (e.key === 'Escape' && !document.fullscreenElement) {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const list = inCategory(category)
  const playing = AUDIO_BOOKS[current]
  return (
    <div className="modal-layer" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="pdf-modal ab-modal glass" role="dialog" aria-modal="true" aria-labelledby="ab-title">
        <header className="pdf-modal-head ab-head">
          <div>
            <p className="eyebrow">
              {roomName}
              {roomNameTa && ` · ${roomNameTa}`}
            </p>
            <h2 id="ab-title" lang="ta">
              {AUDIO_SERIES.titleTa}
            </h2>
            <p className="ab-title-en">
              {tr({ en: AUDIO_SERIES.titleEn, ta: AUDIO_SERIES.titleTa })} <span>({tr(AUDIO_SERIES.titleNote)})</span>
            </p>
            <p className="ab-subtitle">
              {tr({ en: AUDIO_SERIES.subtitleEn, ta: AUDIO_SERIES.subtitleTa })}
              {bilingual && (
                <>
                  {' '}
                  | <span lang="ta">{AUDIO_SERIES.subtitleTa}</span>
                </>
              )}
            </p>
          </div>
          <button ref={closeRef} type="button" className="tool" onClick={onClose} aria-label={t('common.close')}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="ab-tabs" role="tablist" aria-label={t('audio.sections')}>
          {AUDIO_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={category === c.id}
              className={category === c.id ? 'active' : undefined}
              onClick={() => {
                playSFX('click', { soft: true })
                setCategory(c.id)
              }}
            >
              {pair(c)[0]} {pair(c)[1] && <span lang="ta">/ {pair(c)[1]}</span>}
            </button>
          ))}
        </div>

        <div className="ab-body">
          <div className="ab-player">
            <AudioPlayerWidget tracks={PLAYLIST} current={current} onSelect={setCurrent} autoPlay silenceMusic label={t('audio.player')} />
          </div>
          <ol className="ab-list" aria-label={t('audio.categoryRecordings', { category: tr(AUDIO_CATEGORIES.find((c) => c.id === category)) })}>
            {list.map((track) => {
              const active = track.id === playing.id
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    className={`ab-track${active ? ' active' : ''}`}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => {
                      playSFX('click')
                      setCurrent(AUDIO_BOOKS.indexOf(track))
                    }}
                  >
                    <span className="ab-track-icon" aria-hidden="true">
                      {active ? <Volume2 size={14} /> : <Play size={13} fill="currentColor" />}
                    </span>
                    <span className="ab-track-text">
                      <span>{pair({ en: track.titleEn, ta: track.titleTa })[0]}</span>
                      {bilingual && <span lang="ta">{track.titleTa}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    </div>
  )
}

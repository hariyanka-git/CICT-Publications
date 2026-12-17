import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Maximize2, Minimize2, Pause, Play, RotateCcw, RotateCw, Settings, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import { claimPlayback, connectMedia, duckBGM, isMuted, releasePlayback, stopRoomEnterAudio, subscribeMute } from '../utils/AudioManager'
import { pause as pauseAudiobook } from '../utils/player'
import { useLanguage } from '../context/LanguageContext'
import './HeritageAudioPlayer.css'

/*
 * The heritage lotus player in every Books-room book's details: the book's
 * ElevenLabs narration in English or Tamil (npm run generate:audio), on a dark
 * mahogany panel with a double gold border and the CICT lotus on its top and
 * bottom edges.
 *
 * The narration language follows the details' language tab (English → English,
 * தமிழ் → Tamil; Bilingual keeps whichever is chosen, English to begin with),
 * and can be changed from the gear menu. |◀ and ▶| move to the previous and
 * next book in the room and play it. It plays through the
 * museum's audio graph: one recording at a time, silenced by the mute button.
 */

// the recordings are in English and Tamil; their labels are the interface strings player.narration.<lang>
const LANG_NAME = { en: 'English', ta: 'தமிழ்' }
const SPEEDS = [0.75, 1, 1.25, 1.5]
const SKIP = 15

const clock = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '00:00'
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** The CICT lotus: seven petals over a base. */
export function LotusEmblem({ className, title }) {
  const petal = 'M0 0C3.4-5 3.6-11 0-17C-3.6-11-3.4-5 0 0Z'
  return (
    <svg className={className} viewBox="-20 -20 40 26" role={title ? 'img' : undefined} aria-hidden={title ? undefined : 'true'} aria-label={title}>
      {[-66, -44, -22, 22, 44, 66, 0].map((a) => (
        <path key={a} d={petal} transform={`rotate(${a}) scale(${a === 0 ? 1 : 0.86 - Math.abs(a) / 400})`} />
      ))}
      <path d="M-15 1.5Q0 6.5 15 1.5Q0 4 -15 1.5Z" />
    </svg>
  )
}

/**
 * `sources`: { en, ta }, the narrations' URLs (null where not yet generated).
 * `tabLang`: 'en' | 'ta' from the language tab, or null in Bilingual mode.
 */
export default function HeritageAudioPlayer({
  sources,
  tabLang,
  autoPlay = false,
  onPrev,
  onNext,
  onExpand,
  expanded = false,
  // what |◀ ▶| step through, and the player's name, for other uses than a book's details
  itemLabel = 'book',
  label: labelProp,
  // the narration languages its settings offer (one: the page chooses it, so none is shown)
  langs = ['en', 'ta'],
}) {
  const { t, bilingual } = useLanguage()
  const label = labelProp ?? t('player.bookPlayer')
  const audio = useRef(null)
  const owner = useRef(null)
  owner.current ??= Symbol('heritage-player')
  // play as soon as the (new) recording can: on arriving from |◀ ▶|, or after a language switch
  const [pendingPlay, setPendingPlay] = useState(autoPlay)
  const [lang, setLang] = useState(tabLang ?? 'en')
  const [prevTab, setPrevTab] = useState(tabLang)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [speed, setSpeed] = useState(1)
  const [menu, setMenu] = useState(false)
  const [error, setError] = useState(null)
  const muted = useSyncExternalStore(subscribeMute, isMuted)

  // the language tab chooses the narration (Bilingual leaves it as it is);
  // what was playing carries on in the new language
  if (tabLang !== prevTab) {
    setPrevTab(tabLang)
    if (tabLang && tabLang !== lang) {
      setPendingPlay(playing)
      setLang(tabLang)
      setTime(0)
      setDuration(0)
    }
  }

  const src = sources[lang]
  const available = !!src

  const chooseLang = (next) => {
    setMenu(false)
    if (next === lang) return
    setPendingPlay(playing)
    setLang(next)
    setTime(0)
    setDuration(0)
  }

  useEffect(() => {
    const me = owner.current
    const el = audio.current
    return () => {
      el?.pause()
      releasePlayback(me)
      duckBGM(false, me)
    }
  }, [])

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed
  }, [speed])

  const start = (el) => {
    if (isMuted()) return setLoading(false)
    connectMedia(el)
    pauseAudiobook()
    stopRoomEnterAudio()
    claimPlayback(owner.current, () => el.pause())
    setLoading(true)
    el.play().catch(() => setLoading(false))
  }
  const toggle = () => {
    const el = audio.current
    if (!el || !available) return
    if (!el.paused) return el.pause()
    start(el)
  }
  const jump = (seconds) => {
    const el = audio.current
    if (!el || !duration) return
    el.currentTime = Math.min(Math.max(0, el.currentTime + seconds), duration)
    setTime(el.currentTime)
  }
  const changeVolume = (v) => {
    setVolume(v)
    if (audio.current) audio.current.volume = v
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const progress = duration ? Math.min(1, time / duration) : 0
  const status = !available ? t('player.comingSoon') : muted ? t('player.muted') : error

  return (
    <section className={`hap${playing ? ' is-playing' : ''}${available ? '' : ' is-empty'}`} aria-label={label}>
      <span className="hap-badge is-top" aria-hidden="true">
        <LotusEmblem className="hap-lotus" />
      </span>
      <span className="hap-badge is-bottom" aria-hidden="true">
        <LotusEmblem className="hap-lotus" />
      </span>

      {available && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onPlay={() => {
            setPlaying(true)
            setError(null)
            duckBGM(true, owner.current)
          }}
          onPause={() => {
            setPlaying(false)
            setLoading(false)
            duckBGM(false, owner.current)
          }}
          onWaiting={() => setLoading(true)}
          onPlaying={() => setLoading(false)}
          onCanPlay={(e) => {
            setLoading(false)
            if (pendingPlay) {
              setPendingPlay(false)
              start(e.currentTarget)
            }
          }}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0)
            e.currentTarget.playbackRate = speed
            e.currentTarget.volume = volume
          }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onEnded={() => {
            releasePlayback(owner.current)
            setTime(0)
          }}
          onError={() => {
            setLoading(false)
            setPlaying(false)
            duckBGM(false, owner.current)
            setError(t('player.failed'))
          }}
        />
      )}

      <p className="hap-label" lang={lang} aria-live="polite">
        {lang === 'ta' && bilingual ? 'தமிழ் ஒலிப்பு · Tamil narration' : t(`player.narration.${lang}`)}
        {loading && playing ? ' …' : ''}
      </p>

      <div className="hap-seek">
        <span className="hap-time">{clock(time)}</span>
        <div className="hap-track" style={{ '--p': `${(progress * 100).toFixed(2)}%` }}>
          <span className="hap-fill" aria-hidden="true" />
          <span className="hap-thumb" aria-hidden="true">
            <LotusEmblem className="hap-thumb-lotus" />
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            disabled={!duration}
            onChange={(e) => {
              const t = Number(e.target.value)
              if (audio.current) audio.current.currentTime = t
              setTime(t)
            }}
            aria-label={t('player.seek')}
            aria-valuetext={t('player.timeOf', { time: clock(time), duration: clock(duration) })}
          />
        </div>
        <span className="hap-time">{clock(duration)}</span>
      </div>

      <div className="hap-controls">
        <div className="hap-volume">
          <button type="button" className="hap-icon" onClick={() => changeVolume(volume ? 0 : 1)} aria-label={volume ? t('player.muteNarration') : t('player.unmuteNarration')} disabled={!available}>
            <VolumeIcon size={19} aria-hidden="true" />
          </button>
          <input
            type="range"
            className="hap-vol"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-label={t('player.volume')}
            aria-valuetext={`${Math.round(volume * 100)}%`}
            style={{ '--p': `${volume * 100}%` }}
            disabled={!available}
          />
        </div>

        <div className="hap-transport">
          <button type="button" className="hap-btn" onClick={() => jump(-SKIP)} disabled={!duration} aria-label={t('player.back15')} title={t('player.back15')}>
            <RotateCcw size={19} aria-hidden="true" />
            <span className="hap-15">15</span>
          </button>
          <button
            type="button"
            className="hap-btn"
            onClick={() => onPrev?.({ lang, playing: true })}
            disabled={!onPrev}
            aria-label={t(`player.prev.${itemLabel}`)}
            title={t(`player.prev.${itemLabel}`)}
          >
            <SkipBack size={18} fill="currentColor" aria-hidden="true" />
          </button>
          <button type="button" className="hap-play" onClick={toggle} disabled={!available} aria-label={playing ? t('player.pauseNarration') : t('player.playNarration')} aria-pressed={playing}>
            {playing ? <Pause size={24} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : <Play size={24} fill="currentColor" strokeWidth={0} className="hap-play-icon" aria-hidden="true" />}
          </button>
          <button type="button" className="hap-btn" onClick={() => onNext?.({ lang, playing: true })} disabled={!onNext} aria-label={t(`player.next.${itemLabel}`)} title={t(`player.next.${itemLabel}`)}>
            <SkipForward size={18} fill="currentColor" aria-hidden="true" />
          </button>
          <button type="button" className="hap-btn" onClick={() => jump(SKIP)} disabled={!duration} aria-label={t('player.forward15')} title={t('player.forward15')}>
            <RotateCw size={19} aria-hidden="true" />
            <span className="hap-15">15</span>
          </button>
        </div>

        <div className="hap-utils">
          <div className="hap-menu-wrap">
            <button type="button" className={`hap-btn sm${menu ? ' is-on' : ''}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="true" aria-label={t('player.settings')} title={t('player.settingsTitle')}>
              <Settings size={17} aria-hidden="true" />
            </button>
            {menu && (
              <div className="hap-menu" role="group" aria-label={t('player.settings')}>
                {langs.length > 1 && (
                  <>
                    <p className="hap-menu-head">{t('player.narrationLanguage')}</p>
                    <div className="hap-menu-row">
                      {langs.map((l) => (
                        <button key={l} type="button" lang={l} aria-pressed={l === lang} className={l === lang ? 'is-on' : undefined} onClick={() => chooseLang(l)} title={sources[l] ? undefined : t('player.notYet')}>
                          {LANG_NAME[l]}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <p className="hap-menu-head">{t('player.speed')}</p>
                <div className="hap-menu-row">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={s === speed}
                      className={s === speed ? 'is-on' : undefined}
                      onClick={() => {
                        setSpeed(s)
                        setMenu(false)
                      }}
                    >
                      {s === 1 ? '1.0' : s}×
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {onExpand && (
            <button type="button" className={`hap-btn sm${expanded ? ' is-on' : ''}`} onClick={onExpand} aria-pressed={expanded} aria-label={expanded ? t('player.normalView') : t('player.expand')} title={expanded ? t('player.normalView') : t('player.expand')}>
              {expanded ? <Minimize2 size={17} aria-hidden="true" /> : <Maximize2 size={17} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      {status && <p className="hap-status">{status}</p>}
    </section>
  )
}

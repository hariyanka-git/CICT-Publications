import { useEffect, useRef, useState } from 'react'
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Settings, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import { claimPlayback, connectMedia, duckBGM, pauseBGMForNarration, releasePlayback, resumeBGMFromNarration, stopRoomEnterAudio } from '../utils/AudioManager'
import { pause as pauseAudiobook } from '../utils/player'
import { useLanguage } from '../context/LanguageContext'
import './AudioPlayerWidget.css'

// The golden lotus narration player in a book's details. Each book may have an
// English and a Tamil narration; previous / next step between them. CC shows
// the text being read, the gear sets the speed, and the player can go full
// screen. The music is lowered while it plays, and an audio book from the
// Audio Books room is paused.

// a track without a title is named by its language: the interface strings player.narration.<lang>
const SPEEDS = [0.75, 1, 1.25, 1.5, 2]

// While a recording plays the music is lowered, or with `silence` stopped
// altogether; it comes back when the recording pauses, ends or closes.
// the background music pauses while this player plays (AudioManager: foreground)
const quietMusic = (silence) => (silence ? pauseBGMForNarration('audio-widget') : duckBGM(true, 'audio-widget'))
const restoreMusic = (silence, immediate) => (silence ? resumeBGMFromNarration({ immediate, owner: 'audio-widget' }) : duckBGM(false, 'audio-widget'))

const clock = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '00:00'
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

function Lotus({ className }) {
  return (
    <svg className={className} viewBox="0 0 48 20" aria-hidden="true">
      <path d="M24 2c3 4 3 9 0 14-3-5-3-10 0-14Z" />
      <path d="M24 16c-1-5-4-9-9-10 0 5 3 9 9 10ZM24 16c1-5 4-9 9-10 0 5-3 9-9 10Z" />
      <path d="M24 17c-4-4-10-5-16-3 4 3 10 4 16 3ZM24 17c4-4 10-5 16-3-4 3-10 4-16 3Z" />
    </svg>
  )
}

/**
 * `tracks`: [{ lang: 'en' | 'ta', src, title?, subtitle?, intro? }]; a track's title
 * replaces the language label; `intro`, a spoken introduction, plays before `src`. `lang`: the language the details are shown in,
 * which picks the narration while nothing is playing. `transcripts`: { en, ta },
 * each a list of paragraphs, shown by CC. Pass `current` and `onSelect` to
 * choose the track from outside (a playlist); `autoPlay` starts each track
 * chosen, which must follow the visitor's click. `silenceMusic` stops the
 * background music while playing, rather than lowering it.
 */
export default function AudioPlayerWidget({ tracks, lang = 'en', transcripts, current, onSelect, autoPlay = false, label: labelProp, silenceMusic = false }) {
  const { t } = useLanguage()
  const label = labelProp ?? t('player.bookNarration')
  const root = useRef(null)
  const audio = useRef(null)
  // the details' language picks the narration until the visitor steps to another
  const [picked, setPicked] = useState(null)
  const resume = useRef(autoPlay)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [speed, setSpeed] = useState(1)
  const [captions, setCaptions] = useState(false)
  const [menu, setMenu] = useState(false)
  const [full, setFull] = useState(false)
  const [error, setError] = useState(null)
  const index = onSelect ? current : (picked ?? Math.max(0, tracks.findIndex((t) => t.lang === lang)))
  const track = tracks[index] ?? tracks[0]
  // the recording whose introduction has been heard (or skipped); any other track starts with its own
  const [introDone, setIntroDone] = useState(null)
  const inIntro = !!track.intro && introDone !== track.src
  const owner = useRef(null)
  owner.current ??= Symbol('apw')
  useEffect(() => {
    const me = owner.current
    return () => releasePlayback(me)
  }, [])
  const skipIntro = () => {
    resume.current = true
    setIntroDone(track.src)
    setTime(0)
    setDuration(0)
  }

  // a playlist pick plays at once
  useEffect(() => {
    if (autoPlay) resume.current = true
  }, [track.src, autoPlay])

  // closing the player (or leaving the room) stops the recording and brings the music back
  useEffect(() => {
    const el = audio.current
    return () => {
      el?.pause()
      restoreMusic(silenceMusic, true)
    }
  }, [silenceMusic])

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed
  }, [speed])

  const start = (el) => {
    connectMedia(el)
    pauseAudiobook()
    stopRoomEnterAudio()
    // whatever else is playing stops; and this stops when anything else starts
    claimPlayback(owner.current, () => el.pause())
    setLoading(true)
    el.play().catch(() => setLoading(false))
  }
  const toggle = () => {
    const el = audio.current
    if (!el.paused) return el.pause()
    start(el)
  }
  const jump = (seconds) => {
    const el = audio.current
    el.currentTime = Math.min(Math.max(0, el.currentTime + seconds), duration || 0)
  }
  const step = (by) => {
    if (tracks.length < 2) return jump(by < 0 ? -Infinity : Infinity)
    // the new source loads on render; carry on playing once it can, if we were
    resume.current = playing
    const to = (index + by + tracks.length) % tracks.length
    if (onSelect) onSelect(to)
    else setPicked(to)
    setTime(0)
    setDuration(0)
  }
  const changeVolume = (v) => {
    setVolume(v)
    audio.current.volume = v
  }
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else root.current?.requestFullscreen?.().catch(() => {})
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const transcript = transcripts?.[track.lang] ?? []
  return (
    <section ref={root} className={`apw${full ? ' is-full' : ''}`} aria-label={label}>
      <Lotus className="apw-crest apw-crest-top" />
      <Lotus className="apw-crest apw-crest-bottom" />
      <audio
        ref={audio}
        src={inIntro ? track.intro : track.src}
        preload="metadata"
        onPlay={() => {
          setPlaying(true)
          setError(null)
          quietMusic(silenceMusic)
        }}
        // also fires when a track ends or another is loaded; the music's grace
        // period keeps it quiet if the next recording starts straight away
        onPause={() => {
          setPlaying(false)
          restoreMusic(silenceMusic)
        }}
        // a new track starts with a clean slate
        onLoadStart={() => setError(null)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onCanPlay={(e) => {
          setLoading(false)
          if (resume.current) {
            resume.current = false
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
          // the introduction leads straight into its recording
          if (inIntro) return skipIntro()
          setTime(0)
          // a playlist carries on to the next recording, the music staying away
          if (onSelect && index < tracks.length - 1) {
            resume.current = true
            onSelect(index + 1)
          } else restoreMusic(silenceMusic)
        }}
        onError={() => {
          // a missing introduction must not keep the recording from playing
          if (inIntro) return skipIntro()
          setLoading(false)
          setPlaying(false)
          restoreMusic(silenceMusic)
          setError(t('player.recordingFailed'))
        }}
      />

      <p className="apw-track" lang={track.title ? undefined : track.lang} aria-live="polite">
        {track.title ?? t(`player.narration.${track.lang}`)}
        {loading && playing ? ' · …' : ''}
      </p>
      {track.subtitle && (
        <p className="apw-track-sub" lang="ta">
          {track.subtitle}
        </p>
      )}
      {inIntro && (
        <p className="apw-intro">
          <span>
            Introduction · <span lang="ta">அறிமுகம்</span>
          </span>
          <button type="button" className="apw-intro-skip" onClick={skipIntro}>
            Skip to the recording
          </button>
        </p>
      )}

      <div className="apw-seek-row">
        <span>{clock(time)}</span>
        <input
          type="range"
          className="apw-range apw-seek"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(time, duration || 0)}
          disabled={!duration}
          onChange={(e) => {
            audio.current.currentTime = Number(e.target.value)
            setTime(Number(e.target.value))
          }}
          aria-label={t('player.seek')}
          aria-valuetext={`${clock(time)} of ${clock(duration)}`}
          style={{ '--p': duration ? `${(time / duration) * 100}%` : '0%' }}
        />
        <span>{clock(duration)}</span>
      </div>

      <div className="apw-controls">
        <div className="apw-volume">
          <button type="button" className="apw-icon" onClick={() => changeVolume(volume ? 0 : 1)} aria-label={volume ? t('player.muteNarration') : t('player.unmuteNarration')}>
            <VolumeIcon size={20} aria-hidden="true" />
          </button>
          <input
            type="range"
            className="apw-range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-label={t('player.volume')}
            aria-valuetext={`${Math.round(volume * 100)}%`}
            style={{ '--p': `${volume * 100}%` }}
          />
        </div>

        <div className="apw-transport">
          <button type="button" className="apw-btn" onClick={() => jump(-15)} disabled={!duration} aria-label={t('player.back15')}>
            <RotateCcw size={22} aria-hidden="true" />
            <span className="apw-15">15</span>
          </button>
          <button type="button" className="apw-btn" onClick={() => step(-1)} aria-label={tracks.length > 1 ? t('player.prevNarration') : t('player.toStart')}>
            <SkipBack size={20} fill="currentColor" aria-hidden="true" />
          </button>
          <button type="button" className="apw-play" onClick={toggle} aria-label={playing ? t('player.pause') : t('player.play')}>
            {playing ? <Pause size={30} fill="currentColor" aria-hidden="true" /> : <Play size={30} fill="currentColor" aria-hidden="true" />}
          </button>
          <button type="button" className="apw-btn" onClick={() => step(1)} aria-label={tracks.length > 1 ? t('player.nextNarration') : t('player.toEnd')}>
            <SkipForward size={20} fill="currentColor" aria-hidden="true" />
          </button>
          <button type="button" className="apw-btn" onClick={() => jump(15)} disabled={!duration} aria-label={t('player.forward15')}>
            <RotateCw size={22} aria-hidden="true" />
            <span className="apw-15">15</span>
          </button>
        </div>

        <div className="apw-extras">
          <button type="button" className={`apw-btn sm${captions ? ' active' : ''}`} onClick={() => setCaptions((c) => !c)} aria-pressed={captions} aria-label={t('player.showText')} disabled={!transcript.length}>
            <span className="apw-cc">CC</span>
          </button>
          <div className="apw-menu-wrap">
            <button type="button" className={`apw-btn sm${menu ? ' active' : ''}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label={t('player.speed')}>
              <Settings size={18} aria-hidden="true" />
            </button>
            {menu && (
              <div className="apw-menu" role="menu" aria-label={t('player.speed')}>
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="menuitemradio"
                    aria-checked={s === speed}
                    className={s === speed ? 'active' : undefined}
                    onClick={() => {
                      setSpeed(s)
                      setMenu(false)
                    }}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="apw-btn sm" onClick={fullscreen} aria-label={full ? t('player.leaveFullscreen') : t('player.fullscreen')}>
            {full ? <Minimize size={17} aria-hidden="true" /> : <Maximize size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {error && <p className="apw-error">{error}</p>}
      {captions && transcript.length > 0 && (
        <div className="apw-transcript" lang={track.lang}>
          {transcript.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
    </section>
  )
}

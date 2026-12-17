import { useEffect, useRef } from 'react'
import { Loader2, Pause, Volume2 } from 'lucide-react'
import { readSpectrum } from '../utils/AudioManager'
import { toggleNarration, useNarration } from '../utils/audioPlayer'
import { useLanguage } from '../context/LanguageContext'
import './NarrationButton.css'

// The gold-and-mahogany play/pause button for one spoken narration, with a
// mini waveform that moves with the voice (from the museum's analyser) and a
// progress line along its foot. `narrationKey` identifies the narration; `src`
// is its MP3 (nothing is shown without one). `compact` is the HUD pill.

const BARS = 5
const BINS = [3, 6, 10, 15, 22]

function Waveform({ live }) {
  const root = useRef(null)
  useEffect(() => {
    const el = root.current
    if (!el || !live) return
    const bars = [...el.children]
    const level = new Float32Array(BARS).fill(0.35)
    let raf
    const tick = () => {
      const spectrum = readSpectrum()
      bars.forEach((bar, i) => {
        const target = spectrum ? 0.25 + (spectrum[BINS[i]] / 255) * 0.95 : 0.35
        level[i] += (target - level[i]) * 0.4
        bar.style.transform = `scaleY(${level[i].toFixed(3)})`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      bars.forEach((bar) => (bar.style.transform = ''))
    }
  }, [live])
  return (
    <span ref={root} className={`nb-wave${live ? ' is-live' : ''}`} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  )
}

const clock = (s) => (Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')

// `badge`: a short mark beside the icon (EN, த) for pills that show no words on a phone
export default function NarrationButton({ narrationKey, src, label, labelTa, badge = null, compact = false, className = '' }) {
  const { t } = useLanguage()
  const n = useNarration()
  if (!src) return null
  const mine = n.key === narrationKey
  const playing = mine && n.playing
  const loading = mine && n.loading && n.playing
  const progress = mine && n.duration ? Math.min(1, n.time / n.duration) : 0
  const Icon = loading ? Loader2 : playing ? Pause : Volume2
  const spoken = `${playing ? t('player.pause') : t('player.play')}: ${label}${mine && n.duration ? ` (${t('player.timeOf', { time: clock(n.time), duration: clock(n.duration) })})` : ''}`
  return (
    <button
      type="button"
      className={`nb${compact ? ' is-compact' : ''}${playing ? ' is-playing' : ''}${mine && n.error ? ' is-error' : ''} ${className}`}
      onClick={() => toggleNarration(narrationKey, src)}
      aria-pressed={playing}
      aria-label={spoken}
      title={mine && n.error ? n.error : spoken}
      style={{ '--nb-p': `${(progress * 100).toFixed(1)}%` }}
    >
      <span className="nb-icon">
        <Icon size={compact ? 14 : 17} strokeWidth={2.2} className={loading ? 'nb-spin' : undefined} aria-hidden="true" />
      </span>
      {badge && (
        <span className="nb-badge" aria-hidden="true">
          {badge}
        </span>
      )}
      <span className="nb-label">
        <span>{label}</span>
        {labelTa && (
          <span className="nb-label-ta" lang="ta">
            {labelTa}
          </span>
        )}
      </span>
      <Waveform live={playing} />
      {!compact && mine && n.duration > 0 && <span className="nb-time">{clock(playing || n.time ? n.time : n.duration)}</span>}
      <span className="nb-progress" aria-hidden="true" />
    </button>
  )
}

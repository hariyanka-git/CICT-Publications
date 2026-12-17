import { useEffect, useMemo, useRef, useState } from 'react'
import { Book, BookOpen, ChevronLeft, ChevronRight, Headphones, Pause, ScrollText } from 'lucide-react'
import { AUDIO_BOOKS, AUDIO_CATEGORIES } from '../data/audiobooks'
import { artFor, cardLines, orderedTracks } from '../data/audioCards'
import { pause, playTrack, setPlaylist, usePlayer } from '../utils/player'
import { playSFX, readSpectrum } from '../utils/AudioManager'
import { useLanguage } from '../context/LanguageContext'
import './AudioBooksRoom.css'

/*
 * The Audio Books room as a flat page, for browsers without 3D (with it, the room
 * is built in 3D: components/scene/rooms/AudioRoom.jsx). After its design reference
 * (public/ui/audio-room/Audio Books Room Reference.png, 1672 × 941):
 *
 *   the stage: the reference with its live parts erased: the marble hall, the
 *     carved pillars and lotus niches, the curved golden wall with its gopuram
 *     and hill drawings, the AUDIO BOOKS header and banner, and the dark marble
 *     floor (public/ui/audio-room/backdrop.jpg, by npm run extract:audio-room)
 *   over it, live: the category pills; the golden tray with four collection
 *     cards and the < > arrows paging through the recordings; the Audio
 *     Medallion Pedestal (public/ui/audio-pedestal-model.png), whose medallion
 *     plays and pauses; the bottom bar with the recitation apps
 *
 * The stage is a box the size of the reference, fitted to the room's height
 * (its outer marble walls crop on narrower screens), measured in reference px.
 * A card opens the player at its recording (`onOpen`); the apps open the
 * institute's record of its audio and recitation apps (`onApps`).
 */

const W = 1672
const H = 941
const px = (n) => `calc(var(--u) * ${n})`
const box = ([x, y, w, h]) => ({ left: px(x), top: px(y), width: px(w), height: px(h) })

const PILLS = [
  [398, 270, 205, 55],
  [617, 270, 213, 55],
  [842, 270, 218, 55],
  [1072, 270, 221, 55],
]
const PILL_ICONS = { all: Headphones, tolkappiyam: ScrollText, pattuppattu: Book, ettuttokai: BookOpen }
// the carousel's four slots (the inner two recede a little), and its arrows
const SLOTS = [
  [322, 345, 246, 240],
  [587, 353, 249, 222],
  [858, 355, 247, 220],
  [1123, 345, 244, 240],
]
const ARROWS = { prev: [267, 432, 46, 46], next: [1377, 432, 46, 46] }
const TRAY = [262, 336, 1168, 262]
// the pedestal, placed so its medallion stands where the reference's does
const PEDESTAL = { x: 520.3, y: 446.8, w: 634.9, h: 476.2 }
const MEDAL = [738, 467, 198, 198]
const RINGS = [546, 738, 582, 112]
const BAR = [538, 872, 567, 48]

// the cards' order, lines and artwork: data/audioCards.js (shared with the 3D room)
const ordered = orderedTracks
const lines = cardLines

// The equalizer bars, drawn live over where the reference paints them (they are
// erased from the backdrop and the pedestal): [x, height] in reference px, at
// rest the reference's own shape. The header's waveforms are centred on y 143,
// the left one given and the right its mirror about the wall's centre (837);
// the pedestal's banks stand on the floor's ring at y 757, outer bar first.
const MIRROR = 1674
const HEAD_Y = 143
const HEAD_LEFT = [[519, 6, 4], [525, 5, 4], [531, 10, 4], [537, 7, 4], [546, 24, 3.6], [553, 20, 3.6], [561, 43, 3.6], [570, 66, 3.6], [579, 43, 3.6], [587, 20, 3.6], [595, 27, 3.6], [604, 9, 4], [609, 5, 4]]
const FLOOR_Y = 757
const BANK_H = [9, 13, 17, 14, 21, 26, 22, 31, 37, 33, 27, 20]
const BANK_LEFT = BANK_H.map((h, i) => [564 + i * 10.4, h])

// Moves the bars with the recording: from the analyser's frequency bins while
// sound comes through it, otherwise with the CSS rhythm (`is-playing`); when the
// recording stops they ease back to rest from wherever they are.
function useLiveBars(playing) {
  const root = useRef(null)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const bars = [...el.querySelectorAll('[data-bin]')]
    if (!playing) {
      // hold each bar where it is, drop the rhythm, then ease it home
      bars.forEach((b) => {
        const m = getComputedStyle(b).transform
        b.style.transition = 'none'
        b.style.transform = m === 'none' ? '' : m
      })
      el.classList.remove('is-playing', 'is-live')
      void el.offsetWidth
      bars.forEach((b) => {
        b.style.transition = 'transform 350ms ease-out'
        b.style.transform = ''
      })
      return
    }
    bars.forEach((b) => {
      b.style.transition = ''
      b.style.transform = ''
    })
    el.classList.add('is-playing')
    const level = new Float32Array(bars.length).fill(1)
    let raf
    const tick = () => {
      const spectrum = readSpectrum()
      let sum = 0
      if (spectrum) for (let i = 2; i < 40; i++) sum += spectrum[i]
      if (sum > 60) {
        el.classList.add('is-live')
        bars.forEach((b, i) => {
          const target = 0.3 + (spectrum[Number(b.dataset.bin)] / 255) * 1.05
          level[i] += (target - level[i]) * 0.35
          b.style.transform = `scaleY(${level[i].toFixed(3)})`
        })
      } else if (el.classList.contains('is-live')) {
        el.classList.remove('is-live')
        bars.forEach((b) => (b.style.transform = ''))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])
  return root
}

// a bar's rhythm: its own speed and phase, so the bank never moves in step
const rhythm = (i) => ({ '--d': `${0.62 + ((i * 37) % 9) * 0.07}s`, '--delay': `${-((i * 53) % 11) * 0.09}s` })

function Equalizers({ playing }) {
  const root = useLiveBars(playing)
  const head = [...HEAD_LEFT, ...HEAD_LEFT.map(([x, h, w]) => [MIRROR - x, h, w]).reverse()]
  const centre = (HEAD_LEFT.length - 1) / 2
  const floor = [...BANK_LEFT.map(([x, h], i) => [x, h, i]), ...BANK_LEFT.map(([x, h], i) => [MIRROR - x, h, i])]
  return (
    <div ref={root} className="ab-eq" aria-hidden="true">
      {head.map(([x, h, w], i) => {
        const k = i < HEAD_LEFT.length ? i : head.length - 1 - i
        return <span key={`h${i}`} className="ab-eq-head" data-bin={2 + Math.round(Math.abs(k - centre) * 2)} style={{ ...rhythm(i), left: px(x - w / 2), top: px(HEAD_Y - h / 2), width: px(w), height: px(h) }} />
      })}
      {floor.map(([x, h, k], i) => (
        <span key={`f${i}`} className="ab-eq-bar" data-bin={3 + (BANK_LEFT.length - 1 - k) * 2} style={{ ...rhythm(i + 5), left: px(x - 2.8), top: px(FLOOR_Y - h), width: px(5.6), height: px(h) }} />
      ))}
    </div>
  )
}

// the golden waveform under each card's headphones
function Waveform() {
  const heights = [3, 6, 10, 7, 13, 9, 15, 11, 8, 12, 6, 9, 4, 7, 3]
  return (
    <svg className="ab-wave" viewBox="0 0 60 18" aria-hidden="true">
      {heights.map((h, i) => (
        <rect key={i} x={i * 4} y={9 - h / 2} width="2" height={h} rx="1" />
      ))}
    </svg>
  )
}

function Card({ track, slot, playing, onOpen }) {
  const language = useLanguage()
  const { t, tr, bilingual } = language
  const l = lines(track, language)
  return (
    <button type="button" className={`ab-card${playing ? ' is-playing' : ''}`} style={box(slot)} onClick={() => onOpen(track.id)} aria-label={t('audio.listen', { title: bilingual ? `${track.titleEn} · ${track.titleTa}` : tr({ en: track.titleEn, ta: track.titleTa }) })}>
      <span className={`ab-card-art is-${artFor(track)}`} aria-hidden="true" />
      <span className="ab-card-text">
        <span className="ab-card-en1">{l.en1}</span>
        <span className="ab-card-en2">{l.en2}</span>
        {l.ta1 && (
          <span className="ab-card-ta1" lang="ta">
            {l.ta1}
          </span>
        )}
        {l.ta2 && (
          <span className="ab-card-ta2" lang="ta">
            {l.ta2}
          </span>
        )}
      </span>
      <span className="ab-card-foot" aria-hidden="true">
        <Headphones strokeWidth={2.2} />
        <Waveform />
      </span>
      <span className="ab-card-no" aria-hidden="true">
        {track.number}
      </span>
    </button>
  )
}

export default function AudioBooksRoom({ onOpen, onApps, reducedMotion = false }) {
  const { t, tr, pair } = useLanguage()
  const title = (track) => tr({ en: track.titleEn, ta: track.titleTa })
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(0)
  const player = usePlayer()
  const list = useMemo(() => ordered(category), [category])
  const pages = Math.ceil(list.length / SLOTS.length)
  const current = Math.min(page, pages - 1)
  const shown = list.slice(current * SLOTS.length, current * SLOTS.length + SLOTS.length)
  const featured = shown[0]
  const ours = player.track && AUDIO_BOOKS.some((t) => t.id === player.track.id)
  const playing = ours && player.playing

  const pick = (id) => {
    playSFX('click')
    setCategory(id)
    setPage(0)
  }
  const go = (step) => {
    playSFX('click')
    setPage((p) => Math.max(0, Math.min(pages - 1, p + step)))
  }
  const open = (id) => {
    playSFX('click')
    pause()
    onOpen(id)
  }
  // the medallion: pause what plays, or play on (the last recording, else the featured one)
  const toggle = () => {
    if (playing) return pause()
    const track = ours ? player.track : featured
    const playlist = ordered(category).map((track) => ({ ...track, title: title(track) }))
    setPlaylist(playlist)
    playTrack(playlist.find((p) => p.id === track.id))
  }

  return (
    <section className={`ab${reducedMotion ? ' is-still' : ''}${playing ? ' is-playing' : ''}`} aria-label={t('audio.room')}>
      <div className="ab-stage" style={{ '--w': W, '--h': H }}>
        <img className="ab-backdrop" src="/ui/audio-room/backdrop.jpg" alt="" draggable="false" />
        <h2 className="ab-sr">
          {t('audio.heading')}
        </h2>

        <div className="ab-pills" role="group" aria-label={t('audio.collections')}>
          {AUDIO_CATEGORIES.map((c, i) => {
            const Icon = PILL_ICONS[c.id]
            return (
              <button key={c.id} type="button" className={`ab-pill${category === c.id ? ' is-active' : ''}`} style={box(PILLS[i])} aria-pressed={category === c.id} onClick={() => pick(c.id)}>
                <Icon className="ab-pill-icon" strokeWidth={1.8} aria-hidden="true" />
                <span className="ab-pill-text">
                  <span className="ab-pill-en">{pair(c)[0]}</span>
                  {pair(c)[1] && (
                    <span className="ab-pill-ta" lang="ta">
                      {pair(c)[1]}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="ab-tray" style={box(TRAY)} aria-hidden="true" />
        <div className="ab-cards" role="list" aria-label={t('audio.recordings', { from: current * 4 + 1, to: current * 4 + shown.length, total: list.length })} key={`${category}:${current}`}>
          {shown.map((t, i) => (
            <div role="listitem" key={t.id}>
              <Card track={t} slot={SLOTS[i]} playing={playing && player.track?.id === t.id} onOpen={open} />
            </div>
          ))}
        </div>
        <button type="button" className="ab-arrow" style={box(ARROWS.prev)} onClick={() => go(-1)} disabled={current === 0} aria-label={t('audio.prev')}>
          <ChevronLeft strokeWidth={2.4} aria-hidden="true" />
        </button>
        <button type="button" className="ab-arrow" style={box(ARROWS.next)} onClick={() => go(1)} disabled={current >= pages - 1} aria-label={t('audio.more')}>
          <ChevronRight strokeWidth={2.4} aria-hidden="true" />
        </button>

        <span className="ab-rings" style={box(RINGS)} aria-hidden="true" />
        <Equalizers playing={playing && !reducedMotion} />
        <img className="ab-pedestal" src="/ui/audio-pedestal-clean.png" alt="" draggable="false" style={box([PEDESTAL.x, PEDESTAL.y, PEDESTAL.w, PEDESTAL.h])} />
        <button type="button" className="ab-medal" style={box(MEDAL)} onClick={toggle} aria-pressed={playing} aria-label={playing ? t('audio.pauseTitle', { title: title(player.track) }) : t('audio.playTitle', { title: title(ours ? player.track : featured) })}>
          {playing && (
            <span className="ab-medal-pause" aria-hidden="true">
              <Pause fill="currentColor" strokeWidth={0} />
            </span>
          )}
        </button>
        <div className="ab-bar" style={box(BAR)}>
          {/* what is playing, once something is; until then, how to begin */}
          <span className="ab-bar-hint" role="status">
            {ours ? `${player.playing ? t('audio.nowPlaying') : t('audio.paused')} · ${title(player.track)}` : t('audio.hint')}
          </span>
          <span className="ab-bar-sep" aria-hidden="true" />
          <button type="button" className="ab-bar-apps" onClick={onApps}>
            <ScrollText strokeWidth={1.8} aria-hidden="true" /> {t('record.audio.button')}
          </button>
        </div>
      </div>
    </section>
  )
}

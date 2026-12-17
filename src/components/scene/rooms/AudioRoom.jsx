import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Frozen from '../Frozen'
import { goldMarbleWallMaterial } from '../goldMarble'
import { glowTexture } from '../textures'
import { RoomShell } from './shared'
import { useImageTexture } from './useImageTexture'
import { ROOM } from '../geometry'
import { AUDIO_BOOKS, AUDIO_CATEGORIES } from '../../../data/audiobooks'
import { CARDS_PER_PAGE, artFor, cardLines, orderedTracks } from '../../../data/audioCards'
import { pause, playTrack, setPlaylist, usePlayer } from '../../../utils/player'
import { playSFX, readSpectrum } from '../../../utils/AudioManager'
import { useLanguage } from '../../../context/LanguageContext'
import { arrowTexture, cardTexture, pauseTexture, pillTexture, shrineTexture, trayTexture } from './audioRoomArt'

// The Audio Books room (ஒலிப்புத்தகங்கள்) in 3D, after its design reference
// (public/ui/audio-room/Audio Books Room Reference.png): a hall of gold-veined marble
// with a dark marble floor. On the back wall, flush with it, the golden shrine wall with
// its AUDIO BOOKS header (the design's own wall; its two carved pillars are left out) and
// the category pills; in front of it the glowing golden tray with four collection cards
// and the arrows that page through the recordings; and on the floor before them the
// Audio Medallion Pedestal, exactly as designed (public/ui/audio-pedestal-model.png).
//
// A pill chooses a collection; the arrows turn the page; a card opens the player at its
// recording (onExhibit({ audiobook: id })); the medallion plays and pauses, and while it
// plays the pedestal's equalizers move with the recording. (Without 3D the room is a flat
// page instead: components/AudioBooksRoom.jsx.)
//
// Layout, by the reference's own pixels: the wall's crop of the reference (audioRoomArt.js
// SHRINE_CROP, 1010 × 588 px) runs floor to ceiling on the back wall, so 1 px is
// ROOM.h / 588 m; the tray and its cards stand a little in front, a touch narrower.

const WALL_Z = ROOM.z1 + 0.012 // the shrine wall, on the back wall
const PX = ROOM.h / 588 // metres per reference pixel
const SHRINE_W = 1010 * PX // ≈ 10.3 m, the gold marble either side
const wallY = (refY) => ROOM.h - (refY - 52) * PX
const wallX = (refX) => ((refX - 335) / 1010 - 0.5) * SHRINE_W
const TRAY_SPAN = 0.93 // the tray's share of the wall's width
const trayX = (refX) => ((refX - 262) / 1168 - 0.5) * TRAY_SPAN * SHRINE_W
const trayW = (px) => (px / 1168) * TRAY_SPAN * SHRINE_W

const PILLS = [
  [398, 270, 205, 55],
  [617, 270, 213, 55],
  [842, 270, 218, 55],
  [1072, 270, 221, 55],
]
const PILL_OUT = 0.04
const TRAY = { x0: 262, x1: 1430, y0: 336, y1: 598, out: 0.4 }
// the carousel's four slots (the inner two recede a little), and its arrows
const SLOTS = [
  [322, 345, 246, 240],
  [587, 353, 249, 222],
  [858, 355, 247, 220],
  [1123, 345, 244, 240],
]
const CARD_OUT = 0.5
const ARROWS = { prev: [267, 432, 46], next: [1377, 432, 46] }
// the header's waveforms ([x, height, width] in reference px, the left one; the right is
// its mirror about x 837)
const HEAD_LEFT = [[519, 6, 4], [525, 5, 4], [531, 10, 4], [537, 7, 4], [546, 24, 3.6], [553, 20, 3.6], [561, 43, 3.6], [570, 66, 3.6], [579, 43, 3.6], [587, 20, 3.6], [595, 27, 3.6], [604, 9, 4], [609, 5, 4]]

// The pedestal: the design's picture of it (1024 × 768 px), standing on the floor facing the
// visitor, its drum's foot (y 600 px) on the floor and its rings of light spread before it.
// Its equalizer bars, as the picture paints them ([x, top, bottom] in its px), are drawn
// live while a recording plays, over the picture without them (audio-pedestal-clean.png).
const PEDESTAL = { z: -10.5, foot: 600, medal: [512, 192, 158], medalR: 0.62 }
PEDESTAL.s = PEDESTAL.medalR / PEDESTAL.medal[2] // metres per picture px
const pedX = (px) => (px - 512) * PEDESTAL.s
const pedY = (py) => (PEDESTAL.foot - py) * PEDESTAL.s
const PEDESTAL_BARS = [
  [88, 486, 505], [112, 460, 500], [138, 448, 494], [163, 431, 488], [190, 406, 505], [218, 425, 508], [246, 431, 510],
  [778, 412, 511], [806, 422, 507], [830, 404, 511], [857, 425, 487], [883, 444, 492], [910, 459, 499], [935, 485, 508],
]

const M = (props) => <mesh castShadow={false} receiveShadow={false} {...props} />

function Glow({ position, rotation, size, color = [1, 0.7, 0.32], opacity = 0.4 }) {
  return (
    <M position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </M>
  )
}

// Releases a texture made for this piece once it is replaced or the piece goes.
function useDispose(texture) {
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

// Something to click: an invisible plane that lights a halo while pointed at.
function Hotspot({ size, interactive, onPick, circle = false, label }) {
  const [hovered, setHovered] = useState(false)
  const lit = hovered && interactive
  useCursor(lit)
  const halo = useRef()
  useFrame((_, dt) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, lit ? 0.5 : 0, 10, Math.min(dt, 0.1))
  })
  return (
    <group>
      <M
        position-z={0.03}
        name={label}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          if (interactive) playSFX('click', { soft: true })
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (!interactive || e.delta > 6) return
          setHovered(false)
          onPick()
        }}
      >
        {circle ? <circleGeometry args={[size[0] / 2, 40]} /> : <planeGeometry args={size} />}
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </M>
      <M position-z={-0.01} raycast={() => null}>
        <planeGeometry args={[size[0] * 1.5, size[1] * 1.7]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.8, 0.42]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
    </group>
  )
}

/* ---------- the shrine wall ---------- */

const Shrine = memo(function Shrine() {
  const map = useDispose(useMemo(() => shrineTexture(), []))
  return (
    <group>
      <M position={[0, ROOM.h / 2, WALL_Z]}>
        <planeGeometry args={[SHRINE_W, ROOM.h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </M>
      {/* a fine gilt edge either side, where the shrine meets the marble */}
      {[-1, 1].map((s) => (
        <M key={s} position={[(s * SHRINE_W) / 2, ROOM.h / 2, WALL_Z + 0.015]}>
          <boxGeometry args={[0.05, ROOM.h, 0.03]} />
          <meshBasicMaterial color="#e6b65a" toneMapped={false} />
        </M>
      ))}
      {/* the floor's warm reflection of the lit wall */}
      <Glow position={[0, 0.006, ROOM.z1 + 2.2]} rotation={[-Math.PI / 2, 0, 0]} size={[11, 4]} opacity={0.32} />
    </group>
  )
})

/* ---------- the pills, the tray, the cards and the arrows ---------- */

function Pill({ category, index, active, interactive, onPick }) {
  const { pair } = useLanguage()
  const [en, ta] = pair(category)
  const [x, y, w, h] = PILLS[index]
  const size = [w * PX, h * PX]
  const map = useDispose(useMemo(() => pillTexture(category.id, [en, ta], active), [category.id, en, ta, active]))
  return (
    <group position={[wallX(x + w / 2), wallY(y + h / 2), WALL_Z + PILL_OUT]}>
      <M>
        <planeGeometry args={size} />
        <meshBasicMaterial map={map} transparent toneMapped={false} />
      </M>
      <Hotspot size={size} interactive={interactive} onPick={onPick} label={`pill:${category.id}`} />
    </group>
  )
}

const Tray = memo(function Tray() {
  const w = trayW(TRAY.x1 - TRAY.x0)
  const h = (TRAY.y1 - TRAY.y0) * PX
  const map = useDispose(useMemo(() => trayTexture(2048, Math.round((2048 * h) / w)), [h, w]))
  return (
    <M position={[trayX((TRAY.x0 + TRAY.x1) / 2), wallY(TRAY.y1) + h / 2, WALL_Z + TRAY.out]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </M>
  )
})

function Card({ track, slot, playing, interactive, onOpen }) {
  const language = useLanguage()
  const lines = cardLines(track, language)
  const [x, y, w, h] = slot
  const size = [trayW(w), h * PX]
  const pw = 512
  const ph = Math.round((512 * size[1]) / size[0])
  const key = JSON.stringify(lines)
  const map = useDispose(useMemo(() => cardTexture(pw, ph, { lines: JSON.parse(key), number: track.number, art: artFor(track), playing }), [ph, key, track, playing]))
  const [hovered, setHovered] = useState(false)
  const lift = useRef()
  useFrame((_, dt) => {
    const k = Math.min(dt, 0.1)
    lift.current.position.y = THREE.MathUtils.damp(lift.current.position.y, hovered && interactive ? 0.07 : 0, 10, k)
    lift.current.position.z = THREE.MathUtils.damp(lift.current.position.z, hovered && interactive ? 0.08 : 0, 10, k)
  })
  return (
    <group position={[trayX(x + w / 2), wallY(y + h / 2), WALL_Z + CARD_OUT]}>
      <group ref={lift} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <Glow position={[0, 0, -0.02]} size={[size[0] * 1.25, size[1] * 1.2]} color={[1, 0.74, 0.34]} opacity={playing ? 0.6 : 0.32} />
        <M>
          <planeGeometry args={size} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </M>
        <Hotspot size={size} interactive={interactive} onPick={() => onOpen(track.id)} label={`card:${track.id}`} />
      </group>
    </group>
  )
}

function Arrow({ dir, disabled, interactive, onPick }) {
  const [x, y, d] = dir < 0 ? ARROWS.prev : ARROWS.next
  const map = useDispose(useMemo(() => arrowTexture(dir), [dir]))
  const size = d * PX * 1.15
  return (
    <group position={[trayX(x + d / 2), wallY(y + d / 2), WALL_Z + CARD_OUT + 0.02]}>
      <M>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial map={map} transparent opacity={disabled ? 0.4 : 1} toneMapped={false} />
      </M>
      <Hotspot size={[size, size]} circle interactive={interactive && !disabled} onPick={onPick} label={dir < 0 ? 'arrow:prev' : 'arrow:next'} />
    </group>
  )
}

/* ---------- the equalizers ---------- */

// a bar's gradient: deep gold at its foot to white-gold at its tip (or both ends, for the header's)
function barTexture(swell) {
  const c = Object.assign(document.createElement('canvas'), { width: 8, height: 128 })
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 128, 0, 0)
  g.addColorStop(0, '#d4942a')
  g.addColorStop(swell ? 0.5 : 0.7, '#ffe999')
  g.addColorStop(1, swell ? '#d4942a' : '#ffffff')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 8, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Moves a set of bars with the recording (its frequencies, through the analyser, or a
// rhythm when no sound comes through), and eases them home when it stops.
function useBars(playing, bins) {
  const bars = useRef([])
  useFrame(({ clock }, dt) => {
    const spectrum = playing ? readSpectrum() : null
    let live = false
    if (spectrum) {
      let sum = 0
      for (let i = 2; i < 40; i++) sum += spectrum[i]
      live = sum > 60
    }
    const t = clock.elapsedTime
    bars.current.forEach((m, i) => {
      if (!m) return
      const target = !playing ? 1 : live ? 0.3 + (spectrum[bins[i]] / 255) * 1.05 : 0.8 + 0.45 * Math.sin(t * (5.5 + ((i * 37) % 9) * 0.6) + i * 1.7)
      m.scale.y = THREE.MathUtils.damp(m.scale.y, Math.max(0.15, target), 12, Math.min(dt, 0.1))
    })
  })
  return bars
}

// the header's two waveforms on the shrine wall
function HeaderBars({ playing }) {
  const map = useDispose(useMemo(() => barTexture(true), []))
  const head = useMemo(() => {
    const centre = (HEAD_LEFT.length - 1) / 2
    const one = (x, h, w, k) => ({ x, h, w, bin: 2 + Math.round(Math.abs(k - centre) * 2) })
    return [...HEAD_LEFT.map(([x, h, w], k) => one(x, h, w, k)), ...HEAD_LEFT.map(([x, h, w], k) => one(1674 - x, h, w, k))]
  }, [])
  const bars = useBars(
    playing,
    head.map((b) => b.bin),
  )
  return head.map((b, i) => (
    <M
      key={i}
      ref={(m) => {
        bars.current[i] = m
      }}
      position={[wallX(b.x), wallY(143), WALL_Z + 0.02]}
      raycast={() => null}
    >
      <planeGeometry args={[b.w * PX * 1.05, b.h * PX]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </M>
  ))
}

/* ---------- the pedestal ---------- */

// The pedestal, as designed, with its medallion's play and pause. The picture faces the
// visitor and is drawn over the floor (its rings of light lie painted on it, in front of
// its foot), with nothing standing between the two.
function Pedestal({ playing, interactive, onToggle, label }) {
  const model = useImageTexture('/ui/audio-pedestal-model.png')
  const clean = useImageTexture('/ui/audio-pedestal-clean.png')
  const pauseMap = useDispose(useMemo(() => pauseTexture(), []))
  const barMap = useDispose(useMemo(() => barTexture(false), []))
  const bars = useBars(
    playing,
    PEDESTAL_BARS.map((_, i) => 3 + (i % 7) * 2),
  )
  const glow = useRef()
  useFrame(({ clock }, dt) => {
    const target = playing ? 0.55 + 0.25 * Math.sin(clock.elapsedTime * 4) : 0.22
    glow.current.opacity = THREE.MathUtils.damp(glow.current.opacity, target, 6, Math.min(dt, 0.1))
  })
  const s = PEDESTAL.s
  const [w, h] = [1024 * s, 768 * s]
  const [mx, my] = [pedX(PEDESTAL.medal[0]), pedY(PEDESTAL.medal[1])]
  // at rest the picture with its own bars; while playing, without them, and the live bars
  const map = playing ? (clean ?? model) : model
  const draw = { transparent: true, depthTest: false, depthWrite: false, toneMapped: false }
  return (
    <group position={[0, 0, PEDESTAL.z]}>
      <M position={[mx, my, -0.05]} raycast={() => null} renderOrder={10}>
        <planeGeometry args={[PEDESTAL.medalR * 5, PEDESTAL.medalR * 5]} />
        <meshBasicMaterial ref={glow} map={glowTexture()} color={[1, 0.72, 0.3]} opacity={0.22} blending={THREE.AdditiveBlending} {...draw} />
      </M>
      {map && (
        <M key={map.uuid} position={[0, pedY(384), 0]} raycast={() => null} renderOrder={11}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={map} {...draw} />
        </M>
      )}
      {playing &&
        PEDESTAL_BARS.map(([x, top, bottom], i) => (
          <group
            key={i}
            position={[pedX(x), pedY(bottom), 0.01]}
            ref={(g) => {
              bars.current[i] = g
            }}
          >
            <M position-y={((bottom - top) * s) / 2} raycast={() => null} renderOrder={12}>
              <planeGeometry args={[10 * s, (bottom - top) * s]} />
              <meshBasicMaterial map={barMap} {...draw} />
            </M>
          </group>
        ))}
      <group position={[mx, my, 0.02]}>
        {playing && (
          <M position-z={0.01} raycast={() => null} renderOrder={13}>
            <planeGeometry args={[PEDESTAL.medalR * 0.95, PEDESTAL.medalR * 0.95]} />
            <meshBasicMaterial map={pauseMap} {...draw} />
          </M>
        )}
        <Hotspot size={[PEDESTAL.medalR * 2.1, PEDESTAL.medalR * 2.1]} circle interactive={interactive} onPick={onToggle} label={label} />
      </group>
    </group>
  )
}

/* ---------- the room ---------- */

// this room keeps its gold-veined marble walls (the others share the cream marble)
const GOLD_WALL = goldMarbleWallMaterial()

export default function AudioRoom({ interactive, onExhibit }) {
  const { t, tr } = useLanguage()
  const title = (track) => tr({ en: track.titleEn, ta: track.titleTa })
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(0)
  const player = usePlayer()
  const list = useMemo(() => orderedTracks(category), [category])
  const pages = Math.ceil(list.length / CARDS_PER_PAGE)
  const current = Math.min(page, pages - 1)
  const shown = list.slice(current * CARDS_PER_PAGE, (current + 1) * CARDS_PER_PAGE)
  const ours = player.track && AUDIO_BOOKS.some((x) => x.id === player.track.id)
  const playing = !!(ours && player.playing)

  const pick = (id) => {
    playSFX('click')
    setCategory(id)
    setPage(0)
  }
  const turn = (step) => {
    playSFX('click')
    setPage(Math.max(0, Math.min(pages - 1, current + step)))
  }
  const open = (id) => {
    playSFX('click')
    pause()
    onExhibit?.({ audiobook: id })
  }
  // the medallion: pause what plays, or play on (the last recording, else the first card's)
  const toggle = () => {
    playSFX('click')
    if (playing) return pause()
    const playlist = orderedTracks(category).map((x) => ({ ...x, title: title(x) }))
    const from = ours ? player.track.id : shown[0]?.id
    setPlaylist(playlist)
    playTrack(playlist.find((p) => p.id === from) ?? playlist[0])
  }
  const medalLabel = playing ? t('audio.pauseTitle', { title: title(player.track) }) : t('audio.playTitle', { title: title(ours ? player.track : shown[0]) })

  return (
    <group>
      <RoomShell floorDark wallMaterial={GOLD_WALL} />
      <Frozen>
        <Shrine />
        <Tray />
      </Frozen>
      {AUDIO_CATEGORIES.map((c, i) => (
        <Pill key={c.id} category={c} index={i} active={category === c.id} interactive={interactive} onPick={() => pick(c.id)} />
      ))}
      {shown.map((track, i) => (
        <Card key={`${category}:${track.id}`} track={track} slot={SLOTS[i]} playing={playing && player.track?.id === track.id} interactive={interactive} onOpen={open} />
      ))}
      <Arrow dir={-1} disabled={current === 0} interactive={interactive} onPick={() => turn(-1)} />
      <Arrow dir={1} disabled={current >= pages - 1} interactive={interactive} onPick={() => turn(1)} />
      <HeaderBars playing={playing} />
      <Pedestal playing={playing} interactive={interactive} onToggle={toggle} label={medalLabel} />
    </group>
  )
}

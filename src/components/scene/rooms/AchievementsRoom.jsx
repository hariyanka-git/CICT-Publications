import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Frozen from '../Frozen'
import { useImageTexture } from './useImageTexture'
import { RoomShell } from './shared'
import { ROOM } from '../geometry'
import { creamMarbleTexture, glowTexture, ringGlowTexture, whiteMarbleTexture } from '../textures'
import { ACHIEVEMENT_ITEMS, plainTitle } from '../../../data/achievementsData'
import {
  ARCH,
  BOARD_ASPECT,
  boardRows,
  KIOSK_ASPECT,
  TITLE_GRID,
  WALL_SIZE,
  ceilingSlatsTexture,
  floorRingTexture,
  paintBackWall,
  paintBoard,
  paintTitleGrid,
  titleCell,
  toTexture,
} from './achievementsDesignArt'
import { playSFX } from '../../../utils/AudioManager'

// The Achievements room, after its design (public/ui/achievements-design/
// achievements-room-design.png; the pieces prepared by scripts/build-achievements-design.mjs):
// a cream marble back wall with a glowing arched panel — the "சாதனைகள் · ACHIEVEMENTS"
// plaque at its top and the titles of all 30 achievements on cards in an even grid
// filling the rest, over a marble ledge — between lit jali screens (the wood pilasters
// either side were taken out at the user's request, 2026-11-20); the maroon menu board
// at the left; a plain wooden pedestal in front on its inlaid ring; the lotus medallion
// in a ring of wooden slats overhead. (The State Emblem and institute's name, the
// gopuram and ship sketches, the feature panels, the shelf of books, the area tiles, the
// urns on the ledge and the pedestal's screen gave way to the wall of titles at the
// user's request, 2026-12-16.)
//
// What can be clicked opens that achievement (achievementsData.js; popups:
// AchievementModal): each title on the wall, and the standee's three. Everything is
// unlit, its light painted in, and casts and receives no shadows.

const DESIGN = '/ui/achievements-design/cut'
const JALI_ASPECT = 254 / 1380
const WALL_Z = -13.3 // the painted back wall's face
const WOOD = '#4a2512'
const LED = '#ffc35c'
const BRASS = '#d9a945'

// The wall of titles: every achievement, numbered in panel order.
const TITLES = ACHIEVEMENT_ITEMS.map((a, i) => ({ id: a.id, n: i + 1, en: (a.short ?? plainTitle(a.title)).en, ta: (a.short ?? a.title).ta }))
const GRID_CENTRE = [(TITLE_GRID.x0 + TITLE_GRID.x1) / 2, (TITLE_GRID.y0 + TITLE_GRID.y1) / 2]

// The standee: three key achievements, under their own titles.
const BOARD_ENTRIES = ['performance', 'publications', 'pm-evidya']
const BOARD_ICONS = { performance: 'star', publications: 'stack', 'pm-evidya': 'monitor' }
const BOARD_ITEMS = BOARD_ENTRIES.map((id) => {
  const { title } = ACHIEVEMENT_ITEMS.find((a) => a.id === id)
  const { en, ta } = plainTitle(title)
  return { id, icon: BOARD_ICONS[id], en, ta }
})
const BOARD_ROWS = boardRows(BOARD_ITEMS.length)
const BOARD = { x: -4.95, z: WALL_Z + 1.6, yaw: 0.42, bottom: 0.45, h: 4.3 }
BOARD.w = BOARD.h * BOARD_ASPECT

const KIOSK = { z: -8.7, w: 1.9, h: 0.9, d: 0.72, tilt: 0.42 }
const FLOOR_RING = { z: KIOSK.z, r0: 2.45, r1: 2.85 }

const M = (props) => <mesh castShadow={false} receiveShadow={false} {...props} />
const Gold = () => <meshBasicMaterial color={BRASS} toneMapped={false} />

function Glow({ position, rotation, size, color = [1, 0.68, 0.28], opacity = 0.4 }) {
  return (
    <M position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </M>
  )
}

// A texture painted asynchronously (fonts and pictures first); null until it is ready.
function usePainted(paint) {
  const [map, setMap] = useState(null)
  useEffect(() => {
    let alive = true
    let made = null
    paint().then((canvas) => {
      if (!alive) return
      made = toTexture(canvas)
      setMap(made)
    })
    return () => {
      alive = false
      made?.dispose()
    }
  }, [paint])
  return map
}

// A painted plane, plain warm cream until its picture is ready.
function Painted({ paint, size, position, rotation, transparent = false }) {
  const map = usePainted(paint)
  return (
    <M position={position} rotation={rotation}>
      <planeGeometry args={size} />
      {map ? (
        <meshBasicMaterial key="art" map={map} transparent={transparent} alphaTest={transparent ? 0.05 : 0} toneMapped={false} />
      ) : (
        <meshBasicMaterial key="plain" color="#efe2cc" transparent opacity={transparent ? 0 : 1} toneMapped={false} />
      )}
    </M>
  )
}

/* ---------- something to click: a plane that glows on hover and while its entry is open ---------- */

// `spread`: how far its glow reaches past it, as multiples of its width and height;
// `strength`: its glow's brightness (softer over light cards, so their text still reads)
function Hotspot({ position, rotation, size, active, interactive, onPick, spread = [1.5, 1.6], strength = 1 }) {
  const [hovered, setHovered] = useState(false)
  const lit = hovered && interactive
  useCursor(lit)
  const halo = useRef()
  useFrame((_, delta) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, (active ? 0.55 : lit ? 0.42 : 0) * strength, 8, Math.min(delta, 0.1))
  })
  return (
    <group position={position} rotation={rotation}>
      <M
        position-z={0.02}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          if (interactive) playSFX('click', { soft: true })
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (!interactive || e.delta > 6) return
          playSFX('click')
          onPick()
        }}
      >
        <planeGeometry args={size} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </M>
      <M position-z={0.03} raycast={() => null}>
        <planeGeometry args={[size[0] * spread[0], size[1] * spread[1]]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.78, 0.4]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
    </group>
  )
}

/* ---------- the back wall and what stands against it ---------- */

const BackWall = memo(function BackWall() {
  const paint = useMemo(() => () => paintBackWall(), [])
  return <Painted paint={paint} size={[WALL_SIZE.w, WALL_SIZE.h]} position={[0, WALL_SIZE.h / 2, WALL_Z]} />
})

// the marble ledge along the arched panel's foot and its LED (its lotus urns were taken
// out, 2026-12-16, for the wall of titles' bottom row)
const Ledge = memo(function Ledge() {
  const marble = useMemo(() => creamMarbleTexture(3, 0.4), [])
  const w = ARCH.x1 - ARCH.x0
  return (
    <group position-z={WALL_Z}>
      <M position={[0, ARCH.y0 / 2, 0.18]}>
        <boxGeometry args={[w, ARCH.y0, 0.36]} />
        <meshBasicMaterial map={marble} color="#f0e2c8" toneMapped={false} />
      </M>
      <M position={[0, ARCH.y0 + 0.01, 0.36]}>
        <boxGeometry args={[w, 0.025, 0.02]} />
        <meshBasicMaterial color={LED} toneMapped={false} />
      </M>
    </group>
  )
})

// the titles of all the achievements, one painted sheet of cards
const TitleWall = memo(function TitleWall() {
  const paint = useMemo(() => () => paintTitleGrid(TITLES), [])
  return <Painted paint={paint} size={[TITLE_GRID.x1 - TITLE_GRID.x0, TITLE_GRID.y1 - TITLE_GRID.y0]} position={[GRID_CENTRE[0], GRID_CENTRE[1], WALL_Z + 0.05]} transparent />
})

// the lit jali screens at the far sides, turned towards the room
const Jalis = memo(function Jalis() {
  const map = useImageTexture(`${DESIGN}/jali.webp`)
  if (!map) return null
  const h = 5.5
  return [-1, 1].map((s) => (
    <group key={s} position={[s * 5.55, h / 2 + 0.05, WALL_Z + 0.95]} rotation-y={-s * 0.62}>
      <Glow position={[0, 0, -0.04]} size={[h * JALI_ASPECT * 2.6, h * 1.05]} color={[1, 0.7, 0.32]} opacity={0.4} />
      <M key={map.uuid}>
        <planeGeometry args={[h * JALI_ASPECT, h]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.05} toneMapped={false} />
      </M>
    </group>
  ))
})

// the maroon menu board standing at the left on its plinth
const Board = memo(function Board() {
  const paint = useMemo(() => () => paintBoard(BOARD_ITEMS), [])
  return (
    <group position={[BOARD.x, 0, BOARD.z]} rotation-y={BOARD.yaw}>
      <M position-y={BOARD.bottom / 2}>
        <boxGeometry args={[BOARD.w + 0.12, BOARD.bottom, 0.44]} />
        <meshBasicMaterial color="#3a1c0d" toneMapped={false} />
      </M>
      <M position={[0, BOARD.bottom - 0.015, 0]}>
        <boxGeometry args={[BOARD.w + 0.16, 0.03, 0.48]} />
        <Gold />
      </M>
      <Glow position={[0, BOARD.bottom + BOARD.h / 2, -0.06]} size={[BOARD.w * 1.6, BOARD.h * 1.12]} color={[1, 0.66, 0.26]} opacity={0.45} />
      <Painted paint={paint} size={[BOARD.w, BOARD.h]} position={[0, BOARD.bottom + BOARD.h / 2, 0]} transparent />
    </group>
  )
})

/* ---------- the pedestal ---------- */

// the wooden pedestal in front: its sloping top plain wood in a gold frame (no screen)
const Kiosk = memo(function Kiosk() {
  const topW = KIOSK.w - 0.06
  const topH = topW / KIOSK_ASPECT
  return (
    <group position={[0, 0, KIOSK.z]}>
      <Glow position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} size={[KIOSK.w * 2, KIOSK.d * 3]} color={[1, 0.66, 0.26]} opacity={0.5} />
      <M position-y={KIOSK.h / 2}>
        <boxGeometry args={[KIOSK.w, KIOSK.h, KIOSK.d]} />
        <meshBasicMaterial color={WOOD} toneMapped={false} />
      </M>
      {/* the plinth's glowing foot and the gold trims */}
      <M position={[0, 0.06, 0]}>
        <boxGeometry args={[KIOSK.w + 0.08, 0.12, KIOSK.d + 0.08]} />
        <meshBasicMaterial color="#e3a74a" toneMapped={false} />
      </M>
      <M position={[0, KIOSK.h - 0.02, 0]}>
        <boxGeometry args={[KIOSK.w + 0.06, 0.04, KIOSK.d + 0.06]} />
        <Gold />
      </M>
      <M position={[0, KIOSK.h / 2, KIOSK.d / 2 + 0.004]}>
        <planeGeometry args={[KIOSK.w - 0.24, KIOSK.h - 0.3]} />
        <meshBasicMaterial color="#5a2e15" toneMapped={false} />
      </M>
      {/* the sloping top, facing the visitor: a gold frame round plain wood */}
      <group position={[0, KIOSK.h + 0.08, 0.02]} rotation={[-Math.PI / 2 + KIOSK.tilt, 0, 0]}>
        <M>
          <planeGeometry args={[topW, topH]} />
          <Gold />
        </M>
        <M position-z={0.002}>
          <planeGeometry args={[topW - 0.06, topH - 0.06]} />
          <meshBasicMaterial color="#5a2e15" toneMapped={false} />
        </M>
      </group>
    </group>
  )
})

/* ---------- ceiling and floor ---------- */

// The room's floor or ceiling, with a round hole for its medallion. A medallion laid
// over a whole plane can show through unevenly: the plane's corners come so near the
// camera that depth loses precision across it.
function surfaceWithHole(hole, sign) {
  const [x, z0, z1] = [ROOM.w / 2, ROOM.z0 * sign, ROOM.z1 * sign]
  const shape = new THREE.Shape()
  shape.moveTo(-x, z0)
  shape.lineTo(x, z0)
  shape.lineTo(x, z1)
  shape.lineTo(-x, z1)
  shape.closePath()
  const circle = new THREE.Path()
  circle.absarc(0, hole.z * sign, hole.r * 0.985, 0, Math.PI * 2, false)
  shape.holes.push(circle)
  return new THREE.ShapeGeometry(shape, 72)
}

const ART = '/ui/achievements room/cut'
// The medallion and its ring of slats fit wholly inside the room, an even cream margin
// between the ring and the back wall and between it and the entrance wall, so no wall cuts it.
const DOME = { r: 3.9, slats: 4.7 }
DOME.z = (WALL_Z + ROOM.z0) / 2 // ≈ −8.25: 0.35 m clear of the back wall and of the front
// the downlights in the cream margin round the ring
const DOWNLIGHTS = [[-5.1, -11.6], [5.1, -11.6], [-5.1, -8.2], [5.1, -8.2], [-5.2, -5.2], [5.2, -5.2]]
const Ceiling = memo(function Ceiling() {
  const map = useImageTexture(`${ART}/ceiling-medallion.webp`)
  const slats = useMemo(() => ceilingSlatsTexture(DOME.r / DOME.slats), [])
  const flat = [Math.PI / 2, 0, 0]
  const surface = useMemo(() => surfaceWithHole({ z: DOME.z, r: DOME.slats }, 1), [])
  return (
    <group>
      <M geometry={surface} position-y={ROOM.h} rotation={flat}>
        <meshBasicMaterial color="#f3e6cf" side={THREE.DoubleSide} toneMapped={false} />
      </M>
      {/* the ring of wooden slats round the medallion, and its cove light */}
      <M position={[0, ROOM.h - 0.006, DOME.z]} rotation={flat}>
        <ringGeometry args={[DOME.r * 0.98, DOME.slats, 128]} />
        <meshBasicMaterial map={slats} transparent side={THREE.DoubleSide} toneMapped={false} />
      </M>
      <M position={[0, ROOM.h - 0.03, DOME.z]} rotation={flat} raycast={() => null}>
        <planeGeometry args={[(DOME.slats / 0.712) * 2, (DOME.slats / 0.712) * 2]} />
        <meshBasicMaterial map={ringGlowTexture()} color={LED} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </M>
      {map && (
        <M key={map.uuid} position={[0, ROOM.h - 0.012, DOME.z]} rotation={flat}>
          <circleGeometry args={[DOME.r, 96]} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </M>
      )}
      {/* a slim cream cornice where the back wall meets the ceiling, a gold line under it */}
      <M position={[0, ROOM.h - 0.06, WALL_Z + 0.07]}>
        <boxGeometry args={[ROOM.w, 0.12, 0.14]} />
        <meshBasicMaterial color="#f6ead6" toneMapped={false} />
      </M>
      <M position={[0, ROOM.h - 0.125, WALL_Z + 0.12]}>
        <boxGeometry args={[ROOM.w, 0.018, 0.04]} />
        <Gold />
      </M>
      {DOWNLIGHTS.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, ROOM.h - 0.008, z]} rotation={flat}>
          <M>
            <circleGeometry args={[0.09, 20]} />
            <meshBasicMaterial color="#fff4d6" toneMapped={false} />
          </M>
          <Glow position={[0, 0, 0.002]} size={[0.8, 0.8]} color={[1, 0.8, 0.5]} opacity={0.7} />
        </group>
      ))}
    </group>
  )
})

// The floor: pale grey-cream polished marble, as in the design, a tile of the marble
// every four metres (the shapes' UVs are in metres).
const Floor = memo(function Floor() {
  const marble = useMemo(() => whiteMarbleTexture(0.25, 0.25), [])
  const ring = useMemo(() => floorRingTexture(FLOOR_RING.r0 / FLOOR_RING.r1), [])
  const flat = [-Math.PI / 2, 0, 0]
  const surface = useMemo(() => surfaceWithHole({ z: FLOOR_RING.z, r: FLOOR_RING.r0 }, -1), [])
  const inner = useMemo(() => {
    // the disc inside the ring, its UVs in metres too, so its marble runs on from the floor's
    const g = new THREE.CircleGeometry(FLOOR_RING.r0, 96)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i), pos.getY(i) - FLOOR_RING.z)
    return g
  }, [])
  return (
    <group>
      <M geometry={surface} position-y={0.003} rotation={flat}>
        <meshBasicMaterial map={marble} color="#eee8df" toneMapped={false} />
      </M>
      {/* the marble inside the ring, and the ring itself */}
      <M geometry={inner} position={[0, 0.003, FLOOR_RING.z]} rotation={flat}>
        <meshBasicMaterial map={marble} color="#eee8df" toneMapped={false} />
      </M>
      <M position={[0, 0.008, FLOOR_RING.z]} rotation={flat}>
        <ringGeometry args={[FLOOR_RING.r0 * 0.99, FLOOR_RING.r1, 160]} />
        <meshBasicMaterial map={ring} transparent toneMapped={false} />
      </M>
      {/* the wall's light, reflected in the polish */}
      <Glow position={[0, 0.006, WALL_Z + 2.2]} rotation={flat} size={[10, 3.4]} color={[1, 0.7, 0.32]} opacity={0.35} />
    </group>
  )
})

export default function AchievementsRoom({ focusId, onFocus, interactive }) {
  // an achievement's popup
  const hot = (entry) => ({ active: focusId === entry, interactive, onPick: () => onFocus(entry) })
  return (
    <group>
      {/* the side walls in the rooms' shared cream marble, as in the design */}
      <RoomShell cove={false} floorAndCeiling={false} />
      <Frozen>
        <Floor />
        <Ceiling />
        <BackWall />
        <Ledge />
        <Jalis />
        <TitleWall />
        <Board />
        <Kiosk />
      </Frozen>
      {/* what can be clicked: the titles on the wall, the board's items */}
      {TITLES.map((t, i) => {
        const cell = titleCell(i)
        return <Hotspot key={t.id} position={[cell.x, cell.y, WALL_Z + 0.08]} size={[cell.w, cell.h]} spread={[1.12, 1.25]} strength={0.4} {...hot(t.id)} />
      })}
      <group position={[BOARD.x, 0, BOARD.z]} rotation-y={BOARD.yaw}>
        {BOARD_ITEMS.map((item, i) => (
          <Hotspot key={item.id} position={[0, BOARD.bottom + BOARD.h * (1 - BOARD_ROWS[i].center), 0.01]} size={[BOARD.w * 0.84, BOARD.h * BOARD_ROWS[i].height]} {...hot(item.id)} />
        ))}
      </group>
    </group>
  )
}

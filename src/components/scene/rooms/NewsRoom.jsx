import { memo, useMemo, useState } from 'react'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import Frozen from '../Frozen'
import KuthuVilakku from '../KuthuVilakku'
import { RoomShell, Strip } from './shared'
import { ROOM } from '../geometry'
import { creamMarbleTexture, glowTexture } from '../textures'
import { playSFX } from '../../../utils/AudioManager'
import { useCalendarSelection } from '../../../utils/calendarSelection'
import { calendarEventById } from '../../../data/calendar2024'
import {
  BAY,
  SIDE_PANELS,
  WAINSCOT,
  backBayTexture,
  calendarPageTexture,
  floorStarTexture,
  newspaperTexture,
  pillTexture,
  sidePanelTexture,
  turningPageTexture,
  wainscotTexture,
} from './newsRoomArt'

// The News & Events room: a quiet cream marble hall. Its back wall holds a broad bay of
// deep emerald silk in a gilt frame, the institute's emblem and the room's name in gilt
// letters at its head, with a brass sconce on the marble either side; matching silk
// panels hang on the side walls between sconces, a walnut wainscot runs round the foot
// of the walls, and a coffered ceiling and an inlaid marble floor (an eight-pointed
// star at its middle, a walnut border round it) complete it. A standing brass lamp in
// each back corner. The two exhibits, a newspaper on its reading stand and a ring-bound
// calendar, open their readers when clicked (onExhibit).

const BACK_Z = ROOM.z1
const H = ROOM.h
const DEPTH = ROOM.z0 - BACK_Z
const MID_Z = (ROOM.z0 + BACK_Z) / 2
const WARM = '#ffc777'
const STAR = { z: -9.6, r: 1.3 }
const LAMPS = [
  { position: [-5.0, 0, -13.75], scale: 1.5, yaw: 0 },
  { position: [5.0, 0, -13.75], scale: 1.5, yaw: Math.PI },
]
const LAMP_POOLS = LAMPS.map(({ position: [x, , z] }) => [x, 0.012, z, 3.2, 'floor'])
// the coffered ceiling: a tray of three coffers between walnut beams
const TRAY = { x: 3.7, z0: -5.2, z1: -14.0, beam: 0.28, drop: 0.16 }

function useRoomMaterials() {
  return useMemo(
    () => ({
      // polished pale cream marble, a tile every three metres or so
      floor: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(4, 4), color: '#f2ebe0', roughness: 0.26, metalness: 0.08, envMapIntensity: 0.9 }),
      // the floor's border band: a warm walnut-brown marble
      border: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(6, 1), color: '#7a4f30', roughness: 0.25, metalness: 0.1, envMapIntensity: 0.9 }),
      cream: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(1, 2), color: '#fbf3e6', roughness: 0.45, emissive: '#fff1dc', emissiveIntensity: 0.2 }),
      mahogany: new THREE.MeshStandardMaterial({ color: '#5c2f15', roughness: 0.34, metalness: 0.08, emissive: '#2c1407', emissiveIntensity: 0.65 }),
      walnut: new THREE.MeshStandardMaterial({ color: '#4a2614', roughness: 0.38, metalness: 0.06, emissive: '#22100a', emissiveIntensity: 0.6 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2d1608', roughness: 0.4, emissive: '#160904', emissiveIntensity: 0.7 }),
      brass: new THREE.MeshStandardMaterial({ color: '#e2b35b', metalness: 0.92, roughness: 0.28, emissive: '#7a5114', emissiveIntensity: 0.7 }),
      shade: new THREE.MeshBasicMaterial({ color: '#ffe7b8', toneMapped: false }),
      led: new THREE.MeshBasicMaterial({ color: WARM, toneMapped: false }),
    }),
    [],
  )
}

function Glow({ position, rotation, size, opacity = 0.5, color = [1, 0.66, 0.28] }) {
  return (
    <mesh position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// A flat painted piece on a wall.
function Art({ map, position, size, rotation }) {
  return (
    <mesh position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

// A gilt moulding round a w × h rectangle centred on the origin, in its own plane (+z out).
function GiltFrame({ w, h, m, width = 0.085, depth = 0.06 }) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, s * (h / 2 + width / 2), depth / 2]} material={m.brass}>
            <boxGeometry args={[w + width * 2, width, depth]} />
          </mesh>
          <mesh position={[s * (w / 2 + width / 2), 0, depth / 2]} material={m.brass}>
            <boxGeometry args={[width, h, depth]} />
          </mesh>
        </group>
      ))}
      {/* a dark walnut bead just inside the gilt */}
      {[-1, 1].map((s) => (
        <group key={`b${s}`}>
          <mesh position={[0, s * (h / 2 - 0.012), 0.012]} material={m.walnut}>
            <boxGeometry args={[w, 0.024, 0.024]} />
          </mesh>
          <mesh position={[s * (w / 2 - 0.012), 0, 0.012]} material={m.walnut}>
            <boxGeometry args={[0.024, h, 0.024]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// A brass wall sconce: a backplate, a curved arm and a lit cream shade, and its glow on
// the wall. Built facing +z from the wall.
function Sconce({ m }) {
  return (
    <group>
      <Glow position={[0, 0.25, 0.01]} size={[1.5, 2.1]} opacity={0.5} />
      <mesh position={[0, 0, 0.02]} material={m.brass}>
        <boxGeometry args={[0.12, 0.32, 0.03]} />
      </mesh>
      <mesh position={[0, -0.04, 0.12]} rotation-x={Math.PI / 2} material={m.brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.2, 8]} />
      </mesh>
      <mesh position={[0, 0.02, 0.22]} material={m.brass}>
        <cylinderGeometry args={[0.05, 0.035, 0.08, 16]} />
      </mesh>
      <mesh position={[0, 0.16, 0.22]} material={m.shade}>
        <cylinderGeometry args={[0.075, 0.11, 0.2, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 0.265, 0.22]} material={m.brass}>
        <torusGeometry args={[0.076, 0.008, 6, 24]} />
      </mesh>
      <Glow position={[0, 0.16, 0.3]} size={[0.6, 0.6]} opacity={0.55} color={[1, 0.8, 0.5]} />
    </group>
  )
}

/* ---------- the walls ---------- */

function BackWall({ m }) {
  const bay = useMemo(() => backBayTexture(), [])
  const bh = BAY.top - BAY.bottom
  return (
    <group>
      <group position={[0, BAY.bottom + bh / 2, BACK_Z + 0.02]}>
        <Art map={bay} position={[0, 0, 0]} size={[BAY.w, bh]} />
        <GiltFrame w={BAY.w} h={bh} m={m} />
      </group>
      {/* a sconce on the marble either side of the bay */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (ROOM.w / 2 - 0.62), 3.25, BACK_Z]}>
          <Sconce m={m} />
        </group>
      ))}
      {/* the cornice along the head of the wall, a warm light line beneath it */}
      <mesh position={[0, H - 0.12, BACK_Z + 0.1]} material={m.cream}>
        <boxGeometry args={[ROOM.w, 0.24, 0.2]} />
      </mesh>
      <mesh position={[0, H - 0.25, BACK_Z + 0.19]} material={m.brass}>
        <boxGeometry args={[ROOM.w, 0.025, 0.03]} />
      </mesh>
      <Strip position={[0, H - 0.29, BACK_Z + 0.2]} size={[ROOM.w - 0.4, 0.02, 0.02]} color={WARM} />
    </group>
  )
}

// On each side wall: two silk panels in gilt frames, a sconce between them and one
// nearer the door, and the cornice.
function SideWalls({ m }) {
  const panel = useMemo(() => sidePanelTexture(), [])
  const ph = SIDE_PANELS.top - SIDE_PANELS.bottom
  return [-1, 1].map((s) => (
    <group key={s} position={[s * (ROOM.w / 2), 0, 0]} rotation-y={-s * (Math.PI / 2)}>
      {/* (in this frame +z points into the room and x = s × the room's z) */}
      {SIDE_PANELS.zs.map((z) => (
        <group key={z} position={[s * z, SIDE_PANELS.bottom + ph / 2, 0.02]}>
          <Art map={panel} position={[0, 0, 0]} size={[SIDE_PANELS.w, ph]} />
          <GiltFrame w={SIDE_PANELS.w} h={ph} m={m} />
        </group>
      ))}
      {[(SIDE_PANELS.zs[0] + SIDE_PANELS.zs[1]) / 2, SIDE_PANELS.zs[1] + SIDE_PANELS.w / 2 + 0.75].map((z) => (
        <group key={z} position={[s * z, 3.25, 0]}>
          <Sconce m={m} />
        </group>
      ))}
      <mesh position={[s * MID_Z, H - 0.12, 0.1]} material={m.cream}>
        <boxGeometry args={[DEPTH, 0.24, 0.2]} />
      </mesh>
      <mesh position={[s * MID_Z, H - 0.25, 0.19]} material={m.brass}>
        <boxGeometry args={[DEPTH, 0.025, 0.03]} />
      </mesh>
    </group>
  ))
}

// The walnut wainscot round the foot of the walls, under a projecting rail.
function Wainscot({ m }) {
  const back = useMemo(() => wainscotTexture(ROOM.w / WAINSCOT.tile), [])
  const side = useMemo(() => wainscotTexture(DEPTH / WAINSCOT.tile), [])
  return (
    <group>
      <Art map={back} position={[0, WAINSCOT.h / 2, BACK_Z + 0.015]} size={[ROOM.w, WAINSCOT.h]} />
      <mesh position={[0, WAINSCOT.h, BACK_Z + 0.04]} material={m.walnut}>
        <boxGeometry args={[ROOM.w, 0.06, 0.07]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Art map={side} position={[s * (ROOM.w / 2 - 0.015), WAINSCOT.h / 2, MID_Z]} rotation={[0, -s * (Math.PI / 2), 0]} size={[DEPTH, WAINSCOT.h]} />
          <mesh position={[s * (ROOM.w / 2 - 0.04), WAINSCOT.h, MID_Z]} material={m.walnut}>
            <boxGeometry args={[0.07, 0.06, DEPTH]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- floor and ceiling ---------- */

// Polished cream marble with a walnut-marble border band, fine brass lines either side
// of it, and the star at the middle.
function Floor({ m }) {
  const star = useMemo(() => floorStarTexture(), [])
  const inset = 0.55 // the border band's distance from the walls
  const band = 0.42
  const [x0, x1, z0, z1] = [-ROOM.w / 2 + inset, ROOM.w / 2 - inset, ROOM.z0 - inset, BACK_Z + inset]
  const strips = [
    // along the back, along the front, then down each side
    [0, z1 + band / 2, x1 - x0, band],
    [0, z0 - band / 2, x1 - x0, band],
    [x0 + band / 2, (z0 + z1) / 2, band, z0 - z1 - band * 2],
    [x1 - band / 2, (z0 + z1) / 2, band, z0 - z1 - band * 2],
  ]
  return (
    <group>
      <mesh position={[0, 0.004, MID_Z]} rotation-x={-Math.PI / 2} material={m.floor}>
        <planeGeometry args={[ROOM.w, DEPTH]} />
      </mesh>
      {strips.map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.007, z]} rotation-x={-Math.PI / 2} material={m.border}>
          <planeGeometry args={[w, d]} />
        </mesh>
      ))}
      {/* brass lines inside and outside the band */}
      {[-0.03, band + 0.03].map((o) => (
        <group key={o}>
          {[
            [0, z1 + o, x1 - x0 + 0.06 - (o > 0 ? band * 2 + 0.12 : 0), 0.02],
            [0, z0 - o, x1 - x0 + 0.06 - (o > 0 ? band * 2 + 0.12 : 0), 0.02],
            [x0 + o, (z0 + z1) / 2, 0.02, z0 - z1 + 0.06 - (o > 0 ? band * 2 + 0.12 : 0)],
            [x1 - o, (z0 + z1) / 2, 0.02, z0 - z1 + 0.06 - (o > 0 ? band * 2 + 0.12 : 0)],
          ].map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, 0.009, z]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[w, d]} />
              <meshBasicMaterial color="#c9a055" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.01, STAR.z]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[STAR.r, 96]} />
        <meshStandardMaterial map={star} transparent roughness={0.22} metalness={0.1} />
      </mesh>
      {/* the warm reflections of the bay, the exhibits and the lamps in the polish */}
      {[
        [0, -13.4, 7.4, 2.4, 0.14],
        [-2.14, -11.4, 3.6, 2.4, 0.2],
        [2.02, -11.4, 2.8, 2.4, 0.18],
        [-5, -13.2, 0.8, 2.6, 0.35],
        [5, -13.2, 0.8, 2.6, 0.35],
      ].map(([x, z, w, d, o], i) => (
        <Glow key={i} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} size={[w, d]} opacity={o} />
      ))}
    </group>
  )
}

const DOWNLIGHTS = [
  [-4.85, -6.4],
  [4.85, -6.4],
  [-4.85, -10.2],
  [4.85, -10.2],
  [-4.85, -13.6],
  [4.85, -13.6],
]

// The cream ceiling: a tray of three coffers framed in walnut beams, each coffer lit
// from a cove along its edges with a brass downlight at its middle, and a row of
// downlights either side.
function Ceiling({ m }) {
  const y = H - 0.012
  const len = TRAY.z0 - TRAY.z1
  const coffer = len / 3
  const cross = [1, 2].map((i) => TRAY.z0 - coffer * i)
  const centres = [0, 1, 2].map((i) => TRAY.z0 - coffer * (i + 0.5))
  const beamY = H - TRAY.drop / 2
  return (
    <group>
      <mesh position={[0, y, MID_Z]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[ROOM.w, DEPTH]} />
        <meshStandardMaterial color="#f4eadb" roughness={0.6} emissive="#fff1dc" emissiveIntensity={0.25} />
      </mesh>
      {/* the tray's beams */}
      {[-1, 1].map((s) => (
        <mesh key={`l${s}`} position={[s * TRAY.x, beamY, (TRAY.z0 + TRAY.z1) / 2]} material={m.walnut}>
          <boxGeometry args={[TRAY.beam, TRAY.drop, len + TRAY.beam]} />
        </mesh>
      ))}
      {[TRAY.z0, ...cross, TRAY.z1].map((z) => (
        <mesh key={`c${z}`} position={[0, beamY, z]} material={m.walnut}>
          <boxGeometry args={[TRAY.x * 2, TRAY.drop, TRAY.beam]} />
        </mesh>
      ))}
      {/* a gilt fillet under each beam */}
      {[-1, 1].map((s) => (
        <mesh key={`fl${s}`} position={[s * TRAY.x, H - TRAY.drop - 0.004, (TRAY.z0 + TRAY.z1) / 2]} rotation-x={Math.PI / 2} material={m.brass}>
          <planeGeometry args={[0.05, len + TRAY.beam]} />
        </mesh>
      ))}
      {[TRAY.z0, ...cross, TRAY.z1].map((z) => (
        <mesh key={`fc${z}`} position={[0, H - TRAY.drop - 0.004, z]} rotation-x={Math.PI / 2} material={m.brass}>
          <planeGeometry args={[TRAY.x * 2, 0.05]} />
        </mesh>
      ))}
      {/* each coffer's cove glow and its downlight */}
      {centres.map((z) => (
        <group key={z}>
          <Glow rotation={[Math.PI / 2, 0, 0]} position={[0, y - 0.004, z]} size={[TRAY.x * 2.2, coffer * 1.2]} opacity={0.22} />
          <Downlight position={[0, y - 0.012, z]} m={m} />
        </group>
      ))}
      {DOWNLIGHTS.map(([x, z]) => (
        <Downlight key={`${x}${z}`} position={[x, y - 0.012, z]} m={m} />
      ))}
    </group>
  )
}

function Downlight({ position, m }) {
  return (
    <group position={position} rotation-x={Math.PI / 2}>
      <mesh material={m.brass}>
        <torusGeometry args={[0.13, 0.02, 8, 32]} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.11, 28]} />
        <meshBasicMaterial color="#fff0c9" toneMapped={false} />
      </mesh>
      <Glow size={[1, 1]} position={[0, 0, 0.002]} opacity={0.5} />
    </group>
  )
}

/* ---------- the exhibits ---------- */

// Either exhibit: glows when pointed at, and opens its reader when clicked.
function Exhibit({ id, position, interactive, onExhibit, glow, children }) {
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  return (
    <group
      position={position}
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
        playSFX('click')
        onExhibit?.(id)
      }}
    >
      <Glow position={glow.position} size={glow.size} opacity={active ? 0.72 : 0.34} />
      {children}
    </group>
  )
}

function Pill({ map, position, width = 2.55 }) {
  return (
    <mesh position={position}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  )
}

const LEAN = -0.3 // how far the boards lean back

// A sheet of the open newspaper, bowed up either side of the fold.
function newspaperGeometry(w, h) {
  const g = new THREE.PlaneGeometry(w, h, 60, 1)
  const pos = g.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const u = Math.abs(pos.getX(i) / (w / 2))
    pos.setZ(i, 0.11 * Math.sin(Math.PI * u ** 0.75))
  }
  g.computeVertexNormals()
  return g
}

// The page caught mid-turn: rising from the fold, its free edge curling back.
function turningGeometry(w, h) {
  const g = new THREE.PlaneGeometry(w, h, 30, 6).translate(w / 2, 0, 0)
  const pos = g.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / w
    const v = pos.getY(i) / h
    const bend = u * 2.35
    pos.setXYZ(i, (w / 2.35) * Math.sin(bend) - 0.42 * u * u * (v + 0.5), pos.getY(i) + 0.2 * u * u * (v + 0.5), (w / 2.35) * (1 - Math.cos(bend)) * 0.82 + 0.05)
  }
  g.computeVertexNormals()
  return g
}

function NewspaperStand({ m, interactive, onExhibit }) {
  const page = useMemo(() => newspaperTexture(), [])
  const turning = useMemo(() => turningPageTexture(), [])
  const pill = useMemo(() => pillTexture('CICT News', 'நிறுவனச் செய்திகள்', 'news'), [])
  const sheet = useMemo(() => newspaperGeometry(4.12, 1.95), [])
  const leaf = useMemo(() => turningGeometry(1.32, 1.92), [])
  return (
    <Exhibit id="news" position={[-2.14, 0, -12.7]} interactive={interactive} onExhibit={onExhibit} glow={{ position: [0, 1.8, -0.5], size: [6.3, 3.9] }}>
      {/* gilt turned legs and the plinth */}
      {[-1.48, 1.48].map((x) => (
        <group key={x} position={[x, 0, 0.1]}>
          <mesh position-y={0.34} material={m.brass}>
            <cylinderGeometry args={[0.1, 0.13, 0.68, 16]} />
          </mesh>
          <mesh position-y={0.16} material={m.brass}>
            <sphereGeometry args={[0.16, 16, 12]} />
          </mesh>
          <mesh position-y={0.5} material={m.brass}>
            <sphereGeometry args={[0.14, 16, 12]} />
          </mesh>
          <mesh position-y={0.03} material={m.dark}>
            <boxGeometry args={[0.44, 0.06, 0.6]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.5, 0.02]} material={m.dark}>
        <boxGeometry args={[3.0, 0.68, 0.34]} />
      </mesh>
      <mesh position={[0, 0.92, 0.1]} material={m.mahogany}>
        <boxGeometry args={[4.62, 0.13, 0.62]} />
      </mesh>
      <mesh position={[0, 0.99, 0.32]} material={m.brass}>
        <boxGeometry args={[4.5, 0.03, 0.03]} />
      </mesh>
      <Pill map={pill} position={[0, 0.5, 0.2]} />
      {/* the leaning board, with the paper on it */}
      <group position={[0, 0.98, 0.2]} rotation-x={LEAN}>
        <mesh position={[0, 1.04, -0.09]} material={m.mahogany}>
          <boxGeometry args={[4.5, 2.2, 0.1]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 2.24, 1.04, -0.02]} material={m.dark}>
            <boxGeometry args={[0.1, 2.2, 0.16]} />
          </mesh>
        ))}
        <group position={[0, 1.04, 0]}>
          {/* the edges of the pages beneath */}
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} geometry={sheet} position={[i * 0.006, -i * 0.009, -0.005 - i * 0.008]}>
              <meshStandardMaterial color={i % 2 ? '#d8c9a7' : '#efe2c6'} roughness={0.9} emissive="#a08a60" emissiveIntensity={0.35} side={THREE.DoubleSide} />
            </mesh>
          ))}
          <mesh geometry={sheet} position-z={0.004}>
            <meshStandardMaterial map={page} roughness={0.92} emissive="#ffffff" emissiveMap={page} emissiveIntensity={0.62} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={leaf} position={[0.12, 0.03, 0.02]}>
            <meshStandardMaterial map={turning} roughness={0.9} emissive="#ffffff" emissiveMap={turning} emissiveIntensity={0.56} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </Exhibit>
  )
}

function CalendarStand({ m, interactive, onExhibit }) {
  // the page follows the event picked in the Events Calendar
  const selected = useCalendarSelection()
  const page = useMemo(() => calendarPageTexture(calendarEventById(selected)), [selected])
  const pill = useMemo(() => pillTexture('Events Calendar', 'நிகழ்ச்சி நாட்காட்டி', 'calendar'), [])
  const rings = Array.from({ length: 13 }, (_, i) => -1.14 + (i * 2.28) / 12)
  return (
    <Exhibit id="calendar" position={[2.02, 0, -12.7]} interactive={interactive} onExhibit={onExhibit} glow={{ position: [0, 1.9, -0.45], size: [4.3, 3.8] }}>
      <mesh position={[0, 0.42, 0.04]} material={m.dark}>
        <boxGeometry args={[2.86, 0.84, 0.42]} />
      </mesh>
      {[-1.45, 1.45].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.04]} material={m.mahogany}>
          <boxGeometry args={[0.16, 0.86, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, 0.9, 0.08]} material={m.mahogany}>
        <boxGeometry args={[3.12, 0.12, 0.64]} />
      </mesh>
      <mesh position={[0, 0.97, 0.29]} material={m.brass}>
        <boxGeometry args={[2.96, 0.03, 0.03]} />
      </mesh>
      <Pill map={pill} position={[0, 0.46, 0.27]} />
      {/* the A-frame, seen from the front as a tall triangle of wood */}
      <group position={[0, 0.96, 0.2]} rotation-x={LEAN}>
        <mesh position={[0, 1.04, -0.08]} material={m.mahogany}>
          <boxGeometry args={[2.8, 2.24, 0.1]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 1.42, 1.0, -0.02]} rotation-z={s * 0.05} material={m.dark}>
            <boxGeometry args={[0.1, 2.36, 0.16]} />
          </mesh>
        ))}
        {[3, 2, 1, 0].map((i) => (
          <mesh key={i} position={[i * 0.004, 0.96 - i * 0.012, -0.005 - i * 0.01]}>
            <planeGeometry args={[2.44, 1.85]} />
            <meshStandardMaterial color={i % 2 ? '#d9cbab' : '#efe5cd'} roughness={0.9} emissive="#a08a60" emissiveIntensity={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 0.96, 0.01]}>
          <planeGeometry args={[2.44, 1.85]} />
          <meshStandardMaterial map={page} roughness={0.88} emissive="#ffffff" emissiveMap={page} emissiveIntensity={0.6} />
        </mesh>
        {rings.map((x) => (
          <mesh key={x} position={[x, 1.88, 0.03]} rotation-y={Math.PI / 2} material={m.brass}>
            <torusGeometry args={[0.075, 0.012, 8, 20]} />
          </mesh>
        ))}
      </group>
    </Exhibit>
  )
}


/* ---------- the room ---------- */

function NewsRoom({ interactive, onExhibit }) {
  const m = useRoomMaterials()
  return (
    <group>
      <RoomShell floorAndCeiling={false} cove={false} />
      <Frozen>
        <BackWall m={m} />
        <SideWalls m={m} />
        <Wainscot m={m} />
        <Floor m={m} />
        <Ceiling m={m} />
        <KuthuVilakku lamps={LAMPS} glows={LAMP_POOLS} />
      </Frozen>
      <NewspaperStand m={m} interactive={interactive} onExhibit={onExhibit} />
      <CalendarStand m={m} interactive={interactive} onExhibit={onExhibit} />
    </group>
  )
}

export default memo(NewsRoom)
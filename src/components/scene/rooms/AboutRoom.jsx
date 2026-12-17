import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import Frozen from '../Frozen'
import { useImageTexture } from './useImageTexture'
import { RoomShell } from './shared'
import { roomWallMaterial } from './roomWall'
import { ROOM } from '../geometry'
import { glowTexture } from '../textures'
import { ABOUT_WALL, TEAM, TEAM_PLAQUE } from '../../../data/aboutRoom'
import {
  FRAME,
  GALLERY,
  HEADING,
  PANEL,
  PLAQUE,
  SECTION,
  STRIP,
  aboutWallTexture,
  frameTexture,
  headingTexture,
  panelTexture,
  plaqueTexture,
  stripCells,
  stripTexture,
  teamWallTexture,
} from './aboutRoomArt'
import { playSFX } from '../../../utils/AudioManager'

// The About Us room: one gallery with two exhibition walls. About CICT fills the wall
// ahead and Meet the Team runs down the wall to the right, in the art from
// public/ui/about room/ (prepared by scripts/build-about-room-art.mjs). The visitor
// stands still and looks around (ROOM_VIEWS.about), so nothing can be walked into.
// Light is painted in rather than computed, and nothing casts or receives shadows.

const ART = '/ui/about room/cut'
const H = 5.3 // ceiling
const BOUNDS = { left: -5, right: 4.4, back: -12.4, front: ROOM.z0 }
const FRIEZE_Y = SECTION.h // the frieze runs from here to the ceiling
const FRIEZE_ART = { w: 2138, h: 333 }
const MAIN_X = 0.675 // the centre of the About CICT section
const TEAM_Z = -8.6 // the centre of the Meet the Team section
const PILLAR = { w: 0.61, out: 0.1 }
const LED = '#ffd79a'

const FLOOR_MEDALLION = { x: -0.3, z: -9.9, r: 1.72 }
const CEILING_MEDALLION = { x: -0.3, z: -9.2, r: 1.55 }

const M = (props) => <mesh castShadow={false} receiveShadow={false} {...props} />

function Glow({ position, rotation, size, color = [1, 0.74, 0.4], opacity = 0.3 }) {
  return (
    <M position={position} rotation={rotation} raycast={() => null}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </M>
  )
}

// A flat piece showing a canvas or picture.
const Art = ({ map, size, position, transparent = false }) => (
  <M position={position}>
    <planeGeometry args={size} />
    <meshBasicMaterial map={map} transparent={transparent} toneMapped={false} />
  </M>
)

/* ---------- walls ---------- */

// the walls in the rooms' shared cream marble, with gold rails at the frieze and skirting
const Walls = memo(function Walls() {
  const wall = roomWallMaterial()
  const depth = BOUNDS.front - BOUNDS.back
  const width = BOUNDS.right - BOUNDS.left
  const midX = (BOUNDS.left + BOUNDS.right) / 2
  const midZ = (BOUNDS.front + BOUNDS.back) / 2
  const rails = useMemo(
    () =>
      mergeGeometries([
        new THREE.BoxGeometry(width, 0.05, 0.05).translate(midX, FRIEZE_Y, BOUNDS.back + 0.03),
        new THREE.BoxGeometry(0.05, 0.05, depth).translate(BOUNDS.left + 0.03, FRIEZE_Y, midZ),
        new THREE.BoxGeometry(0.05, 0.05, depth).translate(BOUNDS.right - 0.03, FRIEZE_Y, midZ),
        new THREE.BoxGeometry(width, 0.05, 0.05).translate(midX, 0.26, BOUNDS.back + 0.03),
        new THREE.BoxGeometry(0.05, 0.05, depth).translate(BOUNDS.left + 0.03, 0.26, midZ),
        new THREE.BoxGeometry(0.05, 0.05, depth).translate(BOUNDS.right - 0.03, 0.26, midZ),
      ]),
    [width, depth, midX, midZ],
  )
  return (
    <group>
      <M position={[midX, H / 2, BOUNDS.back]} material={wall}>
        <planeGeometry args={[width, H]} />
      </M>
      <M position={[BOUNDS.left, H / 2, midZ]} rotation-y={Math.PI / 2} material={wall}>
        <planeGeometry args={[depth, H]} />
      </M>
      <M position={[BOUNDS.right, H / 2, midZ]} rotation-y={-Math.PI / 2} material={wall}>
        <planeGeometry args={[depth, H]} />
      </M>
      <M geometry={rails}>
        <meshBasicMaterial color="#c99b4d" toneMapped={false} />
      </M>
    </group>
  )
})

// The frieze at any width: its carved ends and lotus keep their shape, and only the
// plain wood either side of the lotus stretches.
function friezeGeometry(width, height) {
  const scale = height / FRIEZE_ART.h
  const pieces = [
    [0, 0.245],
    [0.245, 0.255, true],
    [0.255, 0.745],
    [0.745, 0.755, true],
    [0.755, 1],
  ]
  const fixed = pieces.reduce((sum, [u0, u1, stretch]) => (stretch ? sum : sum + (u1 - u0) * FRIEZE_ART.w * scale), 0)
  const stretched = (width - fixed) / 2
  let x = -width / 2
  return mergeGeometries(
    pieces.map(([u0, u1, stretch]) => {
      const w = stretch ? stretched : (u1 - u0) * FRIEZE_ART.w * scale
      const g = new THREE.PlaneGeometry(w, height).translate(x + w / 2, 0, 0)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) ? u1 : u0)
      x += w
      return g
    }),
  )
}

const Friezes = memo(function Friezes() {
  const map = useImageTexture(`${ART}/frieze.webp`)
  const geometry = useMemo(() => {
    const height = H - FRIEZE_Y
    const y = FRIEZE_Y + height / 2
    return mergeGeometries([
      friezeGeometry(SECTION.w, height).translate(MAIN_X, y, BOUNDS.back + 0.03),
      friezeGeometry(SECTION.w, height).rotateY(-Math.PI / 2).translate(BOUNDS.right - 0.03, y, TEAM_Z),
    ])
  }, [])
  if (!map) return null
  return (
    <M key={map.uuid} geometry={geometry}>
      <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} />
    </M>
  )
})

const Pillars = memo(function Pillars() {
  const map = useImageTexture(`${ART}/pillar.webp`)
  const geometry = useMemo(() => {
    const pillar = () => new THREE.PlaneGeometry(PILLAR.w, FRIEZE_Y).translate(0, FRIEZE_Y / 2, 0)
    const z = BOUNDS.back + PILLAR.out
    const x = BOUNDS.right - PILLAR.out
    return mergeGeometries([
      pillar().translate(MAIN_X - SECTION.w / 2, 0, z),
      pillar().translate(MAIN_X + SECTION.w / 2, 0, z),
      pillar().rotateY(-Math.PI / 2).translate(x, 0, TEAM_Z - SECTION.w / 2),
      pillar().rotateY(-Math.PI / 2).translate(x, 0, TEAM_Z + SECTION.w / 2),
    ])
  }, [])
  if (!map) return null
  return (
    <M key={map.uuid} geometry={geometry}>
      <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} />
    </M>
  )
})

/* ---------- ceiling and floor ---------- */

// The room's floor or ceiling with a round hole for its medallion, the texture
// repeating by the metre.
function surfaceWithHole(hole, sign) {
  const [z0, z1] = [BOUNDS.front * sign, BOUNDS.back * sign]
  const shape = new THREE.Shape()
  shape.moveTo(BOUNDS.left, z0)
  shape.lineTo(BOUNDS.right, z0)
  shape.lineTo(BOUNDS.right, z1)
  shape.lineTo(BOUNDS.left, z1)
  shape.closePath()
  const circle = new THREE.Path()
  circle.absarc(hole.x, hole.z * sign, hole.r * 0.985, 0, Math.PI * 2, false)
  shape.holes.push(circle)
  return new THREE.ShapeGeometry(shape, 64)
}

const COVE_INSET = 0.62
const DOWNLIGHTS = [
  [-3.6, -11.4],
  [-1, -11.4],
  [1.6, -11.4],
  [3.3, -11],
  [3.3, -8.6],
  [3.3, -6.2],
  [-3.9, -8.6],
  [-3.9, -5.4],
]

const Ceiling = memo(function Ceiling() {
  const map = useImageTexture(`${ART}/ceiling-medallion.webp`)
  const surface = useMemo(() => surfaceWithHole(CEILING_MEDALLION, 1), [])
  const flat = [Math.PI / 2, 0, 0]
  const { left, right, back, front } = BOUNDS
  const [w, d] = [right - left - COVE_INSET * 2, front - back - COVE_INSET * 2]
  const [cx, cz] = [(left + right) / 2, (front + back) / 2]
  const cove = useMemo(
    () =>
      mergeGeometries([
        new THREE.BoxGeometry(w, 0.03, 0.045).translate(cx, H - 0.02, cz - d / 2),
        new THREE.BoxGeometry(w, 0.03, 0.045).translate(cx, H - 0.02, cz + d / 2),
        new THREE.BoxGeometry(0.045, 0.03, d).translate(cx - w / 2, H - 0.02, cz),
        new THREE.BoxGeometry(0.045, 0.03, d).translate(cx + w / 2, H - 0.02, cz),
      ]),
    [w, d, cx, cz],
  )
  return (
    <group>
      <M geometry={surface} position-y={H} rotation={flat}>
        <meshBasicMaterial color="#f6e7cd" side={THREE.DoubleSide} toneMapped={false} />
      </M>
      <M geometry={cove}>
        <meshBasicMaterial color={LED} toneMapped={false} />
      </M>
      {[
        [cx, cz - d / 2, w + 1.2, 1.3],
        [cx, cz + d / 2, w + 1.2, 1.3],
        [cx - w / 2, cz, 1.3, d + 1.2],
        [cx + w / 2, cz, 1.3, d + 1.2],
      ].map(([x, z, sx, sz]) => (
        <Glow key={`${x}${z}`} position={[x, H - 0.012, z]} rotation={flat} size={[sx, sz]} color={[1, 0.72, 0.36]} opacity={0.5} />
      ))}
      {map && (
        <M key={map.uuid} position={[CEILING_MEDALLION.x, H - 0.008, CEILING_MEDALLION.z]} rotation={flat}>
          <circleGeometry args={[CEILING_MEDALLION.r, 96]} />
          <meshBasicMaterial map={map} transparent side={THREE.DoubleSide} toneMapped={false} />
        </M>
      )}
      {DOWNLIGHTS.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, H - 0.006, z]} rotation={flat}>
          <M>
            <circleGeometry args={[0.07, 20]} />
            <meshBasicMaterial color="#fff6e0" side={THREE.DoubleSide} toneMapped={false} />
          </M>
          <Glow position={[0, 0, 0.002]} size={[0.6, 0.6]} color={[1, 0.8, 0.5]} opacity={0.6} />
        </group>
      ))}
    </group>
  )
})

const repeatFloor = (t) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(0.22, 0.22)
}

const FLOOR_BORDER = 0.55
const Floor = memo(function Floor() {
  const marble = useImageTexture(`${ART}/floor-marble.jpg`, repeatFloor)
  const medallion = useImageTexture(`${ART}/floor-medallion.webp`)
  const surface = useMemo(() => surfaceWithHole(FLOOR_MEDALLION, -1), [])
  const flat = [-Math.PI / 2, 0, 0]
  const { left, right, back, front } = BOUNDS
  const border = useMemo(() => {
    const [x0, x1, z0, z1] = [left + FLOOR_BORDER, right - FLOOR_BORDER, back + FLOOR_BORDER, front]
    const line = (w, d, x, z) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.006, z)
    return mergeGeometries([line(x1 - x0, 0.035, (x0 + x1) / 2, z0), line(0.035, z1 - z0, x0, (z0 + z1) / 2), line(0.035, z1 - z0, x1, (z0 + z1) / 2)])
  }, [left, right, back, front])
  return (
    <group>
      <M geometry={surface} position-y={0.003} rotation={flat}>
        {marble ? <meshBasicMaterial key="marble" map={marble} color="#f4e8d4" toneMapped={false} /> : <meshBasicMaterial key="plain" color="#e8d6b8" toneMapped={false} />}
      </M>
      <M geometry={border}>
        <meshBasicMaterial color="#c99b4d" toneMapped={false} />
      </M>
      {/* the walls' lights, soft in the polish */}
      {[-2.75, -0.6, 2, 4.1].map((x) => (
        <Glow key={x} position={[x, 0.007, back + 1.1]} rotation={flat} size={[0.8, 2.2]} color={[1, 0.72, 0.36]} opacity={0.26} />
      ))}
      {medallion && (
        <M key={medallion.uuid} position={[FLOOR_MEDALLION.x, 0.009, FLOOR_MEDALLION.z]} rotation={flat}>
          <circleGeometry args={[FLOOR_MEDALLION.r, 96]} />
          <meshBasicMaterial map={medallion} transparent depthWrite={false} toneMapped={false} />
        </M>
      )}
    </group>
  )
})

/* ---------- About CICT ---------- */

const AboutWall = memo(function AboutWall() {
  const wall = useMemo(() => aboutWallTexture(), [])
  const plaque = useMemo(() => plaqueTexture(ABOUT_WALL.plaque), [])
  const heading = useMemo(() => headingTexture(), [])
  const panel = useMemo(() => panelTexture(), [])
  const strip = useMemo(() => stripTexture(), [])
  const logo = useImageTexture('/cict-logo.png')
  const fixtures = useMemo(
    () => mergeGeometries([-2, 0, 2].map((x) => new THREE.BoxGeometry(0.2, 0.05, 0.12).translate(x, SECTION.h - 0.03, 0.08))),
    [],
  )
  return (
    <group position={[MAIN_X, 0, BOUNDS.back + 0.01]}>
      <Art map={wall} size={[SECTION.w, SECTION.h]} position={[0, SECTION.h / 2, 0]} />
      <M geometry={fixtures}>
        <meshBasicMaterial color="#a87a33" toneMapped={false} />
      </M>
      <Art map={plaque} size={[PLAQUE.w, PLAQUE.h]} position={[0, PLAQUE.y, 0.02]} transparent />
      <Art map={heading} size={[HEADING.w, HEADING.h]} position={[HEADING.x, HEADING.y, 0.02]} transparent />
      {logo && (
        <group position={[HEADING.logoX, HEADING.y, 0.02]}>
          <M>
            <circleGeometry args={[HEADING.logoR + 0.03, 48]} />
            <meshBasicMaterial color="#e7c27a" toneMapped={false} />
          </M>
          <M key={logo.uuid} position-z={0.005}>
            <circleGeometry args={[HEADING.logoR, 48]} />
            <meshBasicMaterial map={logo} toneMapped={false} />
          </M>
        </group>
      )}
      <Art map={panel} size={[PANEL.w, PANEL.h]} position={[0, PANEL.y, 0.02]} />
      <Art map={strip} size={[STRIP.w, STRIP.h]} position={[0, STRIP.y, 0.02]} />
    </group>
  )
})

// Follows a link from the strip: web pages in a new tab, tel: and mailto: in place.
function follow(href) {
  if (href.startsWith('http')) window.open(href, '_blank', 'noopener,noreferrer')
  else window.location.href = href
}

function LinkTarget({ cell, interactive }) {
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const halo = useRef()
  useFrame((_, delta) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, active ? 0.28 : 0, 12, Math.min(delta, 0.1))
  })
  const w = (cell.x1 - cell.x0) * STRIP.w
  const x = ((cell.x0 + cell.x1) / 2 - 0.5) * STRIP.w
  return (
    <M
      position={[x, STRIP.y, 0.035]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (!interactive || e.delta > 6) return
        playSFX('click')
        follow(cell.href)
      }}
    >
      <planeGeometry args={[w, STRIP.h]} />
      <meshBasicMaterial ref={halo} color={[1, 0.78, 0.42]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </M>
  )
}

/* ---------- Meet the Team ---------- */

// Six frames in three columns over two rows, or fewer if the list is shorter.
const framePosition = (i) => [GALLERY.columns[i % GALLERY.columns.length], GALLERY.rows[Math.floor(i / GALLERY.columns.length)]]

function Portrait({ member, index }) {
  const frame = useMemo(() => frameTexture(member), [member])
  const photo = useImageTexture(`/ui/team/${member.photo}`)
  const [x, y] = framePosition(index)
  return (
    <group position={[x, y, 0.02]}>
      <Art map={frame} size={[FRAME.w, FRAME.h]} position={[0, 0, 0]} />
      <M position={[0, FRAME.h / 2 + 0.05, 0.05]}>
        <boxGeometry args={[0.62, 0.035, 0.09]} />
        <meshBasicMaterial color="#c99b4d" toneMapped={false} />
      </M>
      {photo && (
        <group position={[0, FRAME.portraitY, 0.006]}>
          <M>
            <circleGeometry args={[FRAME.portraitR + 0.018, 48]} />
            <meshBasicMaterial color="#3b82f6" toneMapped={false} />
          </M>
          <M key={photo.uuid} position-z={0.003}>
            <circleGeometry args={[FRAME.portraitR, 48]} />
            <meshBasicMaterial map={photo} toneMapped={false} />
          </M>
        </group>
      )}
    </group>
  )
}

const TeamWall = memo(function TeamWall() {
  const wall = useMemo(() => teamWallTexture(), [])
  const plaque = useMemo(() => plaqueTexture(TEAM_PLAQUE), [])
  return (
    <>
      <Art map={wall} size={[SECTION.w, SECTION.h]} position={[0, SECTION.h / 2, 0]} />
      <Art map={plaque} size={[PLAQUE.w, PLAQUE.h]} position={[0, PLAQUE.y, 0.02]} transparent />
      {TEAM.slice(0, 6).map((member, i) => (
        <Portrait key={member.id} member={member} index={i} />
      ))}
    </>
  )
})

function PortraitTarget({ member, index, interactive, onFocus }) {
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const halo = useRef()
  useFrame((_, delta) => {
    halo.current.opacity = THREE.MathUtils.damp(halo.current.opacity, active ? 0.45 : 0, 10, Math.min(delta, 0.1))
  })
  const [x, y] = framePosition(index)
  return (
    <group position={[x, y, 0.1]}>
      <M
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
          onFocus(member.id)
        }}
      >
        <planeGeometry args={[FRAME.w, FRAME.h]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </M>
      <M raycast={() => null} position-z={-0.01}>
        <planeGeometry args={[FRAME.w * 1.5, FRAME.h * 1.4]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.76, 0.38]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
    </group>
  )
}

/* ---------- plants ---------- */

const LEAVES = 16
const SPOTS = [
  [-2.75, -11.75],
  [3.72, -11.75],
]
const potProfile = [[0.14, 0], [0.17, 0.03], [0.23, 0.17], [0.24, 0.28], [0.2, 0.33], [0.23, 0.37], [0.19, 0.38]].map(([r, y]) => new THREE.Vector2(r, y))

function leafGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 2, 8).translate(0, 0.5, 0)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i)
    const across = pos.getX(i) * 2
    const width = 0.13 * Math.sin(Math.PI * t ** 0.8)
    pos.setXYZ(i, across * width, t * 0.68, t * t * 0.34 - Math.abs(across) * width * 0.3)
  }
  g.computeVertexNormals()
  return g
}

const Planters = memo(function Planters() {
  const pot = useMemo(() => new THREE.LatheGeometry(potProfile, 24), [])
  const leaf = useMemo(() => leafGeometry(), [])
  const ref = useRef()
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    SPOTS.forEach(([x, z], p) => {
      for (let i = 0; i < LEAVES; i++) {
        dummy.position.set(x, 0.32, z)
        dummy.rotation.set(0, 0, 0)
        dummy.rotateY(i * 2.4 + p)
        dummy.rotateX(0.1 + (i % 4) * 0.2)
        dummy.scale.setScalar(0.8 + ((i * 7) % 5) * 0.08)
        dummy.updateMatrix()
        ref.current.setMatrixAt(p * LEAVES + i, dummy.matrix)
      }
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      {SPOTS.map(([x, z]) => (
        <M key={x} geometry={pot} position={[x, 0, z]}>
          <meshStandardMaterial color="#e0ad4a" metalness={0.88} roughness={0.27} emissive="#80581a" emissiveIntensity={0.65} side={THREE.DoubleSide} />
        </M>
      ))}
      <instancedMesh ref={ref} args={[leaf, undefined, SPOTS.length * LEAVES]} castShadow={false} receiveShadow={false}>
        <meshStandardMaterial color="#2f7036" emissive="#123a18" emissiveIntensity={0.55} roughness={0.45} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  )
})

const CELLS = stripCells().filter((cell) => cell.href)

export default function AboutRoom({ onFocus, interactive }) {
  return (
    <group>
      <RoomShell cove={false} floorAndCeiling={false} />
      <Frozen>
        <Walls />
        <Floor />
        <Ceiling />
        <AboutWall />
        <Friezes />
        <Pillars />
        <group position={[BOUNDS.right - 0.01, 0, TEAM_Z]} rotation-y={-Math.PI / 2}>
          <TeamWall />
        </group>
        <Planters />
      </Frozen>
      <group position={[MAIN_X, 0, BOUNDS.back + 0.01]}>
        {CELLS.map((cell) => (
          <LinkTarget key={cell.id} cell={cell} interactive={interactive} />
        ))}
      </group>
      <group position={[BOUNDS.right - 0.01, 0, TEAM_Z]} rotation-y={-Math.PI / 2}>
        {TEAM.slice(0, 6).map((member, i) => (
          <PortraitTarget key={member.id} member={member} index={i} interactive={interactive} onFocus={onFocus} />
        ))}
      </group>
    </group>
  )
}

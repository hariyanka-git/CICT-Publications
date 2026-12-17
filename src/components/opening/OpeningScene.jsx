import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { useImageTexture } from '../scene/rooms/useImageTexture'
import { creamMarbleTexture, flutedWoodTexture, glowTexture, whiteMarbleTexture } from '../scene/textures'
import LandingProps from './LandingProps'
import { ARCH, MEDALLION_R, TITLE_AREA, medallionTexture, titleTexture, walnutFieldTexture } from './openingTextures'

/*
 * The landing page: the entrance hall from the design reference
 * (design/landing-reference.png), built as a 3D room seen from a fixed viewpoint.
 * Dimensions come from measuring the reference: eye height 2.6 m, the arched
 * wall 8 m ahead with a carved pillar either side of it, then side walls turning
 * 40° towards the viewer with the murals, peacock columns and carved far panels.
 * Mural, far panel and spandrel artwork is cut from the reference (npm run
 * extract:landing); the columns use public/textures/timeline/WALL.png, the pillars framing the arch
 * public/ui/room pillar.png, and the logo public/cict-logo.png.
 */

const EYE = 2.6
const WALL_Z = -8
const FRONT_HALF = 5.33 // end of the frontal (flat) section
const SOFFIT = 5.54 // ceiling over the walls
const CENTER_HALF = 4.48
const PILLAR = { w: FRONT_HALF - CENTER_HALF, d: 0.2, x: (FRONT_HALF + CENTER_HALF) / 2 }
const SIDE = (40 * Math.PI) / 180
const COS = Math.cos(SIDE)
const SIN = Math.sin(SIDE)
const RING = { r: 7.6, z: 0.7, y: 5.88 } // the raised circular ceiling and its slatted face
const MEDALLION = { z: -5.73, depth: 0.37 } // drawn flatter than true perspective on the reference
const RIM = 4.38 // outer edge of the arch's band; ARCH.r is its inner edge
const GOLD = { color: '#e3b467', metalness: 1, roughness: 0.22, envMapIntensity: 1.2, emissive: '#6e430f', emissiveIntensity: 0.45 }
const LED = new THREE.Color(1, 0.8, 0.5)
const ART = '/ui/opening/'

// A point on a side wall: `side` −1 left / +1 right, `s` metres along the
// wall from the end of the frontal section, `out` metres off the wall.
const sidePos = (side, s, y, out = 0) => [side * (FRONT_HALF + s * COS - out * SIN), y, WALL_Z + s * SIN + out * COS]
const sideRot = (side) => -side * SIDE

const PILLAR_URL = '/ui/room pillar.png'
const cropRoomPillar = (t) => {
  t.offset.set(0.281, 0)
  t.repeat.set(0.724 - 0.281, 1)
}
const cropColumn = (t) => {
  t.offset.set(0.2579, 0.0018)
  t.repeat.set(0.7407 - 0.2579, 0.9991 - 0.0018)
}

/* ---------- small shared pieces ---------- */

// A soft vertical wash for LED strips: bright along a centre line, even
// along its length and fading at the ends (a round glow makes hotspots).
let stripGlow
const stripGlowTexture = () => {
  if (stripGlow) return stripGlow
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(64, 256)
  for (let y = 0; y < 256; y++) {
    const ends = Math.min(1, Math.min(y, 255 - y) / 40)
    for (let x = 0; x < 64; x++) {
      const d = (x - 31.5) / 32
      const a = Math.exp(-d * d * 9) * ends
      const i = (y * 64 + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
      img.data[i + 3] = Math.round(255 * a)
    }
  }
  ctx.putImageData(img, 0, 0)
  stripGlow = new THREE.CanvasTexture(canvas)
  return stripGlow
}

function Glow({ position, rotation, size, color = [1, 0.72, 0.4], opacity = 0.5, map }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map ?? glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function LedBar({ position, rotation, size }) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={LED} toneMapped={false} />
    </mesh>
  )
}

// A picture cut from the reference, shown unlit (its lighting is in the art).
function Art({ file, position, rotation, size, transparent = false, opacity = 1 }) {
  const map = useImageTexture(ART + file)
  if (!map) return null
  return (
    <mesh key={map.uuid} position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent={transparent} opacity={opacity} depthWrite={!transparent} toneMapped={false} />
    </mesh>
  )
}

// each call gets its own repeating copy of the shared marble
function useMarble(repeatX, repeatY) {
  return useMemo(() => creamMarbleTexture(repeatX, repeatY), [repeatX, repeatY])
}

/* ---------- the arch ---------- */

// The arch's outline at radius r: up one leg, over the semicircle, down the other.
function archPoints(r) {
  const pts = [new THREE.Vector2(-r, ARCH.foot)]
  for (let i = 0; i <= 128; i++) {
    const a = Math.PI - (i / 128) * Math.PI
    pts.push(new THREE.Vector2(Math.cos(a) * r, ARCH.y + Math.sin(a) * r))
  }
  pts.push(new THREE.Vector2(r, ARCH.foot))
  return pts
}

function ArchLine({ r, tube, z, material }) {
  const geometry = useMemo(() => {
    const path = new THREE.CurvePath()
    const pts = archPoints(r).map((p) => new THREE.Vector3(p.x, p.y, 0))
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]))
    return new THREE.TubeGeometry(path, 300, tube, 8, false)
  }, [r, tube])
  return (
    <mesh geometry={geometry} position-z={z}>
      {material}
    </mesh>
  )
}

// The walnut field: a flat shape, its texture spread over its bounding box.
function Field() {
  const map = useMemo(() => walnutFieldTexture(), [])
  const geometry = useMemo(() => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(archPoints(ARCH.r)), 64)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    const top = ARCH.y + ARCH.r
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + ARCH.r) / (ARCH.r * 2), (pos.getY(i) - ARCH.foot) / (top - ARCH.foot))
    return g
  }, [])
  return (
    <mesh geometry={geometry} position-z={WALL_Z + 0.03}>
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

// The band around the arch: walnut, between its concentric gold lines, standing
// proud of the wall.
function ArchBand() {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape([...archPoints(RIM), ...archPoints(ARCH.r).reverse()])
    return new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 4 })
  }, [])
  const gold = <meshStandardMaterial {...GOLD} />
  return (
    <group>
      <mesh geometry={geometry} position-z={WALL_Z + 0.02}>
        <meshStandardMaterial color="#6a401c" metalness={0.5} roughness={0.34} emissive="#7a4516" emissiveIntensity={0.9} />
      </mesh>
      <group position-z={WALL_Z}>
        <ArchLine r={RIM} tube={0.035} z={0.15} material={gold} />
        <ArchLine r={RIM - 0.1} tube={0.016} z={0.15} material={gold} />
        <ArchLine r={ARCH.r + 0.1} tube={0.022} z={0.15} material={gold} />
        <ArchLine r={ARCH.r + 0.012} tube={0.03} z={0.13} material={gold} />
        <ArchLine r={ARCH.r - 0.022} tube={0.024} z={0.06} material={<meshBasicMaterial color={LED} toneMapped={false} />} />
      </group>
    </group>
  )
}

// One petal of the lotus: `len` tall, standing on the origin, pointing up.
function petalShape(len, wide) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(wide, len * 0.3, wide * 0.86, len * 0.72, 0, len)
  s.bezierCurveTo(-wide * 0.86, len * 0.72, -wide, len * 0.3, 0, 0)
  return s
}

// The gold lotus over the arch: back petals, then front ones, carved in depth.
const LOTUS = [
  { a: 1.28, len: 0.66, wide: 0.13, z: 0 },
  { a: -1.28, len: 0.66, wide: 0.13, z: 0 },
  { a: 0.82, len: 0.56, wide: 0.15, z: 0.02 },
  { a: -0.82, len: 0.56, wide: 0.15, z: 0.02 },
  { a: 0.42, len: 0.5, wide: 0.15, z: 0.04 },
  { a: -0.42, len: 0.5, wide: 0.15, z: 0.04 },
  { a: 0, len: 0.46, wide: 0.17, z: 0.06 },
]

function Lotus({ position }) {
  const petals = useMemo(() => LOTUS.map((p) => new THREE.ExtrudeGeometry(petalShape(p.len, p.wide), { depth: 0.015, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 10 })), [])
  return (
    <group position={position}>
      {LOTUS.map((p, i) => (
        <mesh key={p.a} geometry={petals[i]} position-z={p.z} rotation-z={p.a}>
          <meshStandardMaterial color="#efc26f" metalness={0.9} roughness={0.28} emissive="#a06a1e" emissiveIntensity={0.85} />
        </mesh>
      ))}
    </group>
  )
}

// The hood at the crown of the arch, under the lotus.
function Crown() {
  const geometry = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-1, 4.92)
    s.bezierCurveTo(-0.72, 5.34, -0.34, 5.5, 0, 5.5)
    s.bezierCurveTo(0.34, 5.5, 0.72, 5.34, 1, 4.92)
    s.bezierCurveTo(0.5, 5.2, -0.5, 5.2, -1, 4.92)
    return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 24 })
  }, [])
  return (
    <group position-z={WALL_Z + 0.03}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#5c3517" metalness={0.5} roughness={0.34} emissive="#6b3d14" emissiveIntensity={0.85} />
      </mesh>
      <Lotus position={[0, 4.92, 0.2]} />
      <Glow position={[0, 5.15, 0.32]} size={[2.1, 1.3]} color={[1, 0.72, 0.34]} opacity={0.22} />
    </group>
  )
}

function CenterWall() {
  const marble = useMarble(2, 1.2)
  const logo = useImageTexture('/cict-logo.png')
  const title = useMemo(() => titleTexture(), [])
  const z = WALL_Z
  return (
    <group>
      <mesh position={[0, SOFFIT / 2, z]}>
        <planeGeometry args={[CENTER_HALF * 2, SOFFIT]} />
        <meshStandardMaterial map={marble} color="#f0d6a6" roughness={0.3} emissive="#ffe2b4" emissiveMap={marble} emissiveIntensity={0.3} />
      </mesh>
      {/* the carved corners, cut from the reference; the arch covers their inner edges */}
      <Art file="landing-spandrel-left.png" position={[-4.48 + 1.316, 5.4 - 2.28, z + 0.01]} size={[2.632, 4.564]} />
      <Art file="landing-spandrel-right.png" position={[4.48 - 1.316, 5.4 - 2.28, z + 0.01]} size={[2.632, 4.564]} />
      {/* the cream frame's top rail above them */}
      <mesh position={[0, 5.47, z + 0.012]}>
        <planeGeometry args={[CENTER_HALF * 2, 0.14]} />
        <meshStandardMaterial color="#ecd3a3" roughness={0.4} emissive="#c99a58" emissiveIntensity={0.6} />
      </mesh>
      <Field />
      <ArchBand />
      <Crown />
      {/* the tone-on-tone temples, low on the walnut */}
      <Art file="landing-engrave-left.png" position={[-3.07, 1.12, z + 0.035]} size={[2.14, 1.7]} transparent opacity={0.5} />
      <Art file="landing-engrave-right.png" position={[3.07, 1.12, z + 0.035]} size={[2.14, 1.7]} transparent opacity={0.46} />
      {/* logo in a gold ring */}
      <group position={[0, 4.15, z + 0.06]}>
        <Glow position={[0, 0, -0.01]} size={[2.5, 2.5]} color={[1, 0.72, 0.36]} opacity={0.42} />
        {logo && (
          <mesh key={logo.uuid}>
            <circleGeometry args={[0.77, 96]} />
            <meshBasicMaterial map={logo} transparent toneMapped={false} />
          </mesh>
        )}
        <mesh>
          <torusGeometry args={[0.785, 0.032, 12, 128]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
      </group>
      <mesh position={[0, (TITLE_AREA.y0 + TITLE_AREA.y1) / 2, z + 0.04]}>
        <planeGeometry args={[TITLE_AREA.w, TITLE_AREA.y1 - TITLE_AREA.y0]} />
        <meshBasicMaterial map={title} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------- carved pillars framing the arch ---------- */

// A stepped gold capital, or base when `flip`ped.
function Capital({ width, depth, y, flip = false }) {
  const dir = flip ? -1 : 1
  return (
    <group position-y={y}>
      <mesh position-y={dir * -0.035}>
        <boxGeometry args={[width, 0.07, depth]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position-y={dir * -0.115}>
        <boxGeometry args={[width * 0.92, 0.09, depth * 0.85]} />
        <meshStandardMaterial {...GOLD} color="#c9974f" />
      </mesh>
    </group>
  )
}

// The picture on the front of a slim teak box standing proud of the wall, unlit
// so its carving stays crisp (its lighting is in the art), under a gold capital.
function FrontPillar({ side }) {
  const map = useImageTexture(PILLAR_URL, cropRoomPillar)
  const front = PILLAR.d / 2
  return (
    <group position={[side * PILLAR.x, SOFFIT / 2, WALL_Z + front]}>
      <mesh>
        <boxGeometry args={[PILLAR.w, SOFFIT, PILLAR.d]} />
        <meshStandardMaterial color="#3a2212" roughness={0.4} />
      </mesh>
      {map && (
        <mesh key={map.uuid} position-z={front + 0.002}>
          <planeGeometry args={[PILLAR.w, SOFFIT]} />
          <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} />
        </mesh>
      )}
      <Capital width={PILLAR.w + 0.1} depth={PILLAR.d + 0.14} y={SOFFIT / 2} />
      <Capital width={PILLAR.w + 0.1} depth={PILLAR.d + 0.14} y={-SOFFIT / 2} flip />
    </group>
  )
}

/* ---------- side walls ---------- */

const MURAL = { s0: 0.02, s1: 1.1, top: 5.37 }
const COLUMN = { s0: 1.12, s1: 1.75 }
const FAR = { s0: 1.78, s1: 2.33 }

function SideWall({ side }) {
  const marble = useMarble(3, 2.6)
  const column = useImageTexture('/textures/timeline/WALL.png', cropColumn)
  const rot = [0, sideRot(side), 0]
  const LEN = 7
  const mural = { foot: side < 0 ? 0.6 : 1.1, mid: (MURAL.s0 + MURAL.s1) / 2, w: MURAL.s1 - MURAL.s0 }
  const colMid = (COLUMN.s0 + COLUMN.s1) / 2
  const colW = COLUMN.s1 - COLUMN.s0
  return (
    <group>
      <mesh position={sidePos(side, LEN / 2, SOFFIT / 2)} rotation={rot}>
        <planeGeometry args={[LEN, SOFFIT]} />
        <meshStandardMaterial map={marble} color="#e6c790" roughness={0.32} emissive="#ffd9a0" emissiveMap={marble} emissiveIntensity={0.3} />
      </mesh>
      {/* the mural, with plain parchment below where the props stand before it */}
      <mesh position={sidePos(side, mural.mid, mural.foot / 2, 0.015)} rotation={rot}>
        <planeGeometry args={[mural.w, mural.foot]} />
        <meshBasicMaterial color="#eed4a0" toneMapped={false} />
      </mesh>
      <Art file={side < 0 ? 'landing-mural-left.png' : 'landing-mural-right.png'} position={sidePos(side, mural.mid, (mural.foot + MURAL.top) / 2, 0.02)} rotation={rot} size={[mural.w, MURAL.top - mural.foot]} />
      <mesh position={sidePos(side, mural.mid, mural.foot, 0.026)} rotation={rot}>
        <planeGeometry args={[mural.w, 0.025]} />
        <meshBasicMaterial color="#a97a3c" toneMapped={false} />
      </mesh>
      <LedBar position={sidePos(side, mural.mid, MURAL.top - 0.005, 0.05)} rotation={rot} size={[mural.w, 0.02, 0.02]} />
      {/* the cornice over the mural */}
      <mesh position={sidePos(side, mural.mid, (MURAL.top + SOFFIT) / 2, 0.03)} rotation={rot}>
        <boxGeometry args={[mural.w, SOFFIT - MURAL.top, 0.06]} />
        <meshStandardMaterial color="#8a5c2a" metalness={0.5} roughness={0.35} emissive="#7a4e20" emissiveIntensity={0.9} />
      </mesh>
      {/* the carved walnut column */}
      <group position={sidePos(side, colMid, SOFFIT / 2, 0.12)} rotation={rot}>
        <mesh>
          <boxGeometry args={[colW, SOFFIT, 0.24]} />
          <meshStandardMaterial color="#2b1a0e" roughness={0.45} />
        </mesh>
        {column && (
          <mesh key={column.uuid} position-z={0.122}>
            <planeGeometry args={[colW, SOFFIT - 0.28]} />
            <meshBasicMaterial map={column} toneMapped={false} />
          </mesh>
        )}
        <Capital width={colW + 0.1} depth={0.38} y={SOFFIT / 2} />
        <Capital width={colW + 0.1} depth={0.38} y={-SOFFIT / 2} flip />
      </group>
      {/* the far panel: an inscription over carved marble */}
      <Art file={side < 0 ? 'landing-far-left.png' : 'landing-far-right.png'} position={sidePos(side, (FAR.s0 + FAR.s1) / 2, SOFFIT / 2, 0.02)} rotation={rot} size={[FAR.s1 - FAR.s0, SOFFIT]} />
      {/* the plinth running along the foot of the wall */}
      <mesh position={sidePos(side, LEN / 2, 0.05, 0.04)} rotation={rot}>
        <boxGeometry args={[LEN, 0.1, 0.08]} />
        <meshStandardMaterial {...GOLD} color="#8a5c2a" />
      </mesh>
    </group>
  )
}

/* ---------- ceiling ---------- */

const CEILING_LIGHTS = [
  [-4.97, -6.34],
  [-4.15, -6.88],
  [-1.37, -7.43],
  [1.37, -7.43],
  [4.15, -6.88],
  [4.97, -6.34],
]

function Ceiling() {
  const fluted = useMemo(() => {
    const t = flutedWoodTexture().clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(70, 0.4)
    t.needsUpdate = true
    return t
  }, [])
  return (
    <group>
      {/* soffit over the walls, outside the raised ring */}
      <mesh position={[0, SOFFIT, RING.z]} rotation-x={Math.PI / 2}>
        <ringGeometry args={[RING.r, 22, 128]} />
        <meshStandardMaterial color="#f2dcb2" roughness={0.5} emissive="#e0ae68" emissiveIntensity={0.42} side={THREE.DoubleSide} />
      </mesh>
      {/* warmth thrown up from the cove along the top of the arched wall */}
      <mesh position={[0, SOFFIT - 0.002, WALL_Z + 0.9]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[FRONT_HALF * 2.2, 2.4]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.62, 0.26]} transparent opacity={0.34} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* cream bead at the ring's lip */}
      <mesh position={[0, SOFFIT, RING.z]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[RING.r, 0.05, 10, 256]} />
        <meshStandardMaterial color="#f7ebd3" roughness={0.4} emissive="#c99a58" emissiveIntensity={0.6} />
      </mesh>
      {/* the walnut slats up the ring's face */}
      <mesh position={[0, (SOFFIT + RING.y) / 2, RING.z]}>
        <cylinderGeometry args={[RING.r, RING.r, RING.y - SOFFIT, 192, 1, true]} />
        <meshStandardMaterial map={fluted} color="#946030" roughness={0.42} emissive="#6e3f18" emissiveMap={fluted} emissiveIntensity={1} side={THREE.BackSide} />
      </mesh>
      {/* the LED at its head, then a bronze step up to the cream ceiling */}
      <mesh position={[0, RING.y, RING.z]} rotation-x={Math.PI / 2}>
        <ringGeometry args={[RING.r - 0.2, RING.r, 192]} />
        <meshBasicMaterial color={[1, 0.74, 0.34]} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, RING.y + 0.1, RING.z]}>
        <cylinderGeometry args={[RING.r - 0.2, RING.r - 0.2, 0.2, 192, 1, true]} />
        <meshStandardMaterial color="#6e4519" metalness={0.6} roughness={0.3} emissive="#6e4519" emissiveIntensity={0.45} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, RING.y + 0.2, RING.z]} rotation-x={Math.PI / 2}>
        <circleGeometry args={[RING.r - 0.2, 128]} />
        <meshStandardMaterial color="#e8c88e" roughness={0.5} emissive="#c98f45" emissiveIntensity={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* recessed downlights */}
      {CEILING_LIGHTS.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, SOFFIT - 0.005, z]} rotation-x={Math.PI / 2}>
          <mesh>
            <circleGeometry args={[0.075, 24]} />
            <meshBasicMaterial color="#fff4dc" toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position-z={0.004}>
            <ringGeometry args={[0.075, 0.105, 24]} />
            <meshStandardMaterial {...GOLD} side={THREE.DoubleSide} />
          </mesh>
          <mesh position-z={0.006}>
            <planeGeometry args={[0.9, 0.9]} />
            <meshBasicMaterial map={glowTexture()} color={[1, 0.75, 0.42]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- floor ---------- */

function Floor() {
  const marble = useMemo(() => whiteMarbleTexture(5, 5), [])
  const medallion = useMemo(() => medallionTexture(), [])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -6]}>
        <planeGeometry args={[30, 24]} />
        <MeshReflectorMaterial
          map={marble}
          color="#8d7659"
          roughness={0.18}
          metalness={0.1}
          blur={[200, 60]}
          resolution={1024}
          mixBlur={0.6}
          mixStrength={1.45}
          mirror={0.5}
          depthScale={0.6}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
        />
      </mesh>
      {/* The kolam medallion, matched to its outline on the reference (which is
          drawn rather than photographed, so its floor is flatter than true
          perspective): a circle scaled to that ellipse. */}
      <mesh position={[0, 0.004, MEDALLION.z]} rotation-x={-Math.PI / 2} scale={[1, MEDALLION.depth, 1]}>
        <planeGeometry args={[MEDALLION_R * 2, MEDALLION_R * 2]} />
        <meshBasicMaterial map={medallion} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------- the plinth and light along the foot of the arched wall ---------- */

function BaseStrip() {
  const onFloor = [-Math.PI / 2, 0, Math.PI / 2]
  return (
    <group>
      <mesh position={[0, 0.05, WALL_Z + 0.06]}>
        <boxGeometry args={[CENTER_HALF * 2, 0.1, 0.12]} />
        <meshStandardMaterial {...GOLD} color="#a8743a" />
      </mesh>
      <LedBar position={[0, 0.012, WALL_Z + 0.14]} size={[CENTER_HALF * 2, 0.012, 0.012]} />
      <Glow position={[0, 0.006, WALL_Z + 0.2]} rotation={onFloor} size={[0.9, CENTER_HALF * 2]} map={stripGlowTexture()} opacity={0.42} />
      {/* the pools thrown by the two lights low in the arch */}
      {[-2.42, 2.42].map((x) => (
        <Glow key={x} position={[x, 0.007, WALL_Z + 0.4]} rotation={[-Math.PI / 2, 0, 0]} size={[1.5, 0.75]} color={[1, 0.68, 0.3]} opacity={0.7} />
      ))}
    </group>
  )
}

/* ---------- lights, camera, overlays ---------- */

function Lights({ breathe }) {
  const key = useRef()
  useFrame(({ clock }) => {
    if (breathe) key.current.intensity = 20 + Math.sin(clock.elapsedTime * 0.7) * 2
  })
  return (
    <>
      <ambientLight color="#ffd9a6" intensity={0.55} />
      <hemisphereLight args={['#ffe9c8', '#a8763e', 0.5]} />
      <pointLight ref={key} color="#ffd59a" intensity={20} distance={16} position={[0, 4.6, -5]} />
      {[-1, 1].map((s) => (
        <pointLight key={s} color="#ffc37a" intensity={24} distance={11} position={[s * 4.2, 3.2, -4.6]} />
      ))}
    </>
  )
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.2} color="#ffe2b4" scale={[20, 3, 1]} position={[0, 5, -8]} />
      <Lightformer form="ring" intensity={1.6} color="#ffd08a" scale={8} position={[0, 6, -2]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={1} color="#fff0d8" scale={[20, 4, 1]} position={[0, 2, 6]} rotation-y={Math.PI} />
    </Environment>
  )
}

// Fixed viewpoint matching the reference: horizontal field of view held for
// wide screens (taller views show more floor and ceiling), a gentle parallax
// with the pointer, and a dolly through the arch when entering.
function CameraRig({ entering, still }) {
  const pointer = useRef([0, 0])
  const look = useRef(new THREE.Vector3())
  const progress = useRef(0)
  useEffect(() => {
    const move = (e) => {
      pointer.current = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1]
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.1)
    const aspect = size.width / size.height
    const vTan = Math.min(0.8, 1.0913 / aspect) // 1.0913 = tan(47.5°): the reference's horizontal field
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(vTan))
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    progress.current = entering ? Math.min(1, progress.current + dt / (still ? 0.3 : 1.8)) : 0
    const p = progress.current
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
    const [px, py] = still ? [0, 0] : pointer.current
    const tx = px * 0.14 * (1 - e)
    const ty = -py * 0.07 * (1 - e)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, EYE + ty, 3, dt)
    camera.position.z = -3.4 * e
    look.current.set(camera.position.x * 0.4, EYE + 0.02, -30)
    camera.lookAt(look.current)
  })
  return null
}

// The button is an ordinary page element over the canvas (an in-scene <Html> root
// warns when the canvas is torn down). It is placed and sized with the camera's own
// projection: the field of view is fixed horizontally, so a point straight ahead
// at height y, distance d sits (y − EYE) / d / vTan of the half-height from the
// centre of the screen.
const vTanFor = (aspect) => Math.min(0.8, 1.0913 / aspect)
const screenTop = (y, d, aspect) => 50 - ((y - EYE) / d / vTanFor(aspect)) * 50
// One metre on the arched wall, as a share of the screen's height.
const wallMetre = (aspect) => 50 / (-WALL_Z * vTanFor(aspect))

function useAspect() {
  const [aspect, setAspect] = useState(() => window.innerWidth / window.innerHeight)
  useEffect(() => {
    const on = () => setAspect(window.innerWidth / window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return aspect
}

function Overlay({ loading, entering, onEnter }) {
  const aspect = useAspect()
  return (
    <div className={`op-overlay${entering ? ' is-entering' : ''}`}>
      <button
        type="button"
        className={`op-enter${entering ? ' is-pressed' : ''}`}
        style={{ top: `${screenTop(0.7, -WALL_Z, aspect)}%`, '--wall-m': `${wallMetre(aspect)}vh` }}
        onClick={onEnter}
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? 'Preparing the hallway…' : 'Enter 360° Interactive Hallway'}
        {!loading && <span aria-hidden="true">→</span>}
      </button>
    </div>
  )
}

// Everything on the walls, fetched before the hall is uncovered so that the seal
// and side art are there from the first moment. A slow connection isn't kept
// waiting: after COVER_MAX_MS the hall shows and the rest arrives as it loads.
const HALL_IMAGES = ['/cict-logo.png', '/textures/timeline/WALL.png', PILLAR_URL, ...['mural', 'far', 'spandrel', 'engrave'].flatMap((name) => [`${ART}landing-${name}-left.png`, `${ART}landing-${name}-right.png`])]
const COVER_MAX_MS = 5000

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = img.onerror = resolve
    img.src = url
  })
}

export default function OpeningScene({ loading, entering, reducedMotion, onEnter }) {
  const [ready, setReady] = useState(false)
  const [uncovered, setUncovered] = useState(false)
  useEffect(() => {
    let alive = true
    const timeout = new Promise((resolve) => setTimeout(resolve, COVER_MAX_MS))
    Promise.race([Promise.all(HALL_IMAGES.map(loadImage)), timeout]).then(() => alive && setUncovered(true))
    return () => {
      alive = false
    }
  }, [])
  useEffect(() => {
    let alive = true
    // the lettering is drawn on a canvas, so wait for its fonts
    Promise.all([document.fonts.load('600 60px Cinzel'), document.fonts.load('700 60px "Noto Serif Tamil"', 'அ'), document.fonts.load('600 60px "Noto Serif Tamil"', 'அ'), document.fonts.load('500 60px Outfit')])
      .catch(() => {})
      .then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return (
    <>
    <Canvas
      className="op-canvas"
      dpr={[1, 1.25]}
      camera={{ position: [0, EYE, 0], fov: 52, near: 0.1, far: 80 }}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMappingExposure: 0.86 }}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = false
      }}
    >
      <color attach="background" args={['#2a1b10']} />
      <Studio />
      <Lights breathe={!reducedMotion} />
      <CameraRig entering={entering} still={reducedMotion} />
      {ready && <CenterWall />}
      <FrontPillar side={-1} />
      <FrontPillar side={1} />
      <SideWall side={-1} />
      <SideWall side={1} />
      <Ceiling />
      <Floor />
      <BaseStrip />
      {ready && <LandingProps still={reducedMotion} />}
    </Canvas>
    <div className={`op-cover${uncovered && ready ? ' is-clear' : ''}`} aria-hidden="true" />
    <Overlay loading={loading} entering={entering} onEnter={onEnter} />
    </>
  )
}

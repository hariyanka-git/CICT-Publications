import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { glowTexture } from '../scene/textures'
import { brassTexture, flameTexture, pageEdgeTexture, palmLeafTexture, quillTexture, rollEndTexture, spineTexture } from './openingTextures'

// The objects in front of the arch: on the left three books and a kuthuvilakku,
// on the right a kudam, and a palm-leaf manuscript with its quill. Each stands
// where it does on the reference: floor position from its foot's screen height,
// size from its width there.

const BRASS = { color: '#e0ac55', metalness: 1, roughness: 0.2, envMapIntensity: 1.5, emissive: '#6e430f', emissiveIntensity: 0.55 }

const lathe = (points, segments = 64) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments)

// A soft dark pool on the floor, in place of a costly real-time shadow.
function ContactShadow({ position, rotation = 0, size, opacity = 0.55 }) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotation]}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={glowTexture()} color="#000000" transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/* ---------- three books ---------- */

const BOOK = { w: 1.52, h: 0.37, d: 1 }
const STACK = [
  { title: 'வரலாறு', x: -0.04, yaw: 0 },
  { title: 'இலக்கணம்', x: 0.03, yaw: 0.025 },
  { title: 'இலக்கியம்', x: 0.07, yaw: -0.02 },
]

// The spine, bowed out: a plane bent into a half ellipse, so its title stays flat
// in the texture and needs no turning.
function spineGeometry() {
  const g = new THREE.PlaneGeometry(BOOK.w, BOOK.h, 1, 16)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = (pos.getY(i) / BOOK.h) * Math.PI
    pos.setY(i, (Math.sin(a) * BOOK.h) / 2)
    pos.setZ(i, Math.cos(a) * 0.09)
  }
  g.computeVertexNormals()
  return g
}

function Book({ title, y, x, yaw, geometry }) {
  const spine = useMemo(() => spineTexture(title), [title])
  const pages = useMemo(() => pageEdgeTexture(), [])
  const LEATHER = '#3c1e0d'
  return (
    <group position={[x, y + BOOK.h / 2, 0]} rotation-y={yaw}>
      {[-1, 1].map((s) => (
        <mesh key={s} position-y={(s * (BOOK.h - 0.03)) / 2}>
          <boxGeometry args={[BOOK.w, 0.03, BOOK.d]} />
          <meshStandardMaterial color={LEATHER} roughness={0.5} emissive="#2a1206" />
        </mesh>
      ))}
      {/* the page block, set in from the covers */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[BOOK.w - 0.05, BOOK.h - 0.05, BOOK.d - 0.07]} />
        <meshStandardMaterial map={pages} roughness={0.85} emissive="#ffffff" emissiveMap={pages} emissiveIntensity={0.35} />
      </mesh>
      <mesh geometry={geometry} position-z={BOOK.d / 2 - 0.02}>
        <meshStandardMaterial map={spine} roughness={0.42} metalness={0.15} emissive="#ffffff" emissiveMap={spine} emissiveIntensity={0.34} />
      </mesh>
    </group>
  )
}

function Books() {
  const geometry = useMemo(() => spineGeometry(), [])
  return (
    <group position={[-4.98, 0, -6.42]} rotation-y={0.86}>
      <ContactShadow position={[0, 0.006, 0]} size={[BOOK.w * 1.5, BOOK.d * 1.7]} />
      {STACK.map((b, i) => (
        <Book key={b.title} {...b} y={i * BOOK.h} geometry={geometry} />
      ))}
    </group>
  )
}

/* ---------- kuthuvilakku ---------- */

const LAMP = [[0, 0], [0.3, 0], [0.31, 0.03], [0.27, 0.07], [0.17, 0.12], [0.09, 0.19], [0.06, 0.28], [0.09, 0.31], [0.06, 0.34], [0.04, 0.45], [0.042, 0.72], [0.085, 0.77], [0.1, 0.8], [0.085, 0.83], [0.045, 0.88], [0.04, 1.05], [0.07, 1.1], [0.04, 1.15], [0.04, 1.24], [0.06, 1.26], [0.2, 1.31], [0.32, 1.37], [0.34, 1.41], [0.32, 1.42], [0.2, 1.38], [0.06, 1.37], [0.055, 1.42], [0.11, 1.48], [0.06, 1.54], [0.05, 1.6], [0.1, 1.66], [0.05, 1.72], [0.08, 1.78], [0.03, 1.86], [0, 1.92]]

// Each flame flickers on its own phase; still when motion is reduced.
function Flame({ position, phase, still }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (still) return
    const t = clock.elapsedTime * 7 + phase
    ref.current.scale.set(0.11 + Math.sin(t * 1.3) * 0.007, 0.23 + Math.sin(t) * 0.016 + Math.sin(t * 2.7) * 0.009, 1)
  })
  return (
    <group position={position}>
      <sprite ref={ref} scale={[0.11, 0.23, 1]}>
        <spriteMaterial map={flameTexture()} transparent depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite scale={0.62}>
        <spriteMaterial map={glowTexture()} color={[1, 0.62, 0.24]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}

function Kuthuvilakku({ still }) {
  const body = useMemo(() => lathe(LAMP), [])
  const flames = [0.35, 1.2, 2.0, 2.85, -0.9]
  return (
    <group position={[-3.48, 0, -6.26]}>
      <ContactShadow position={[0, 0.006, 0]} size={[1.1, 0.8]} />
      <mesh geometry={body}>
        <meshStandardMaterial {...BRASS} side={THREE.DoubleSide} />
      </mesh>
      {flames.map((a, i) => (
        <Flame key={a} position={[Math.cos(a) * 0.3, 1.5, Math.sin(a) * 0.3]} phase={i * 1.7} still={still} />
      ))}
    </group>
  )
}

/* ---------- kudam ---------- */

const KUDAM = [[0, 0], [0.2, 0], [0.22, 0.025], [0.19, 0.05], [0.33, 0.19], [0.41, 0.36], [0.395, 0.5], [0.28, 0.62], [0.16, 0.69], [0.13, 0.74], [0.17, 0.79], [0.205, 0.83], [0.19, 0.84], [0.12, 0.76]]

function Kudam() {
  const body = useMemo(() => lathe(KUDAM, 96), [])
  const map = useMemo(() => brassTexture(), [])
  return (
    <group position={[3.24, 0, -6.49]}>
      <ContactShadow position={[0, 0.006, 0]} size={[1.25, 0.8]} />
      <mesh geometry={body}>
        <meshStandardMaterial {...BRASS} map={map} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ---------- palm-leaf manuscript and quill ---------- */

const LEAF = { w: 1.74, d: 0.56, t: 0.05 }

function quillGeometry() {
  const g = new THREE.PlaneGeometry(1.3, 0.33, 24, 1)
  const pos = g.attributes.position
  // the shaft bows gently under the vane
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 0.65
    pos.setY(i, pos.getY(i) - u * u * 0.05)
    pos.setZ(i, Math.sin((u + 1) * 1.3) * 0.05)
  }
  g.computeVertexNormals()
  return g
}

function Manuscript() {
  const top = useMemo(() => palmLeafTexture(), [])
  const end = useMemo(() => rollEndTexture(), [])
  const quillMap = useMemo(() => quillTexture(), [])
  const quill = useMemo(() => quillGeometry(), [])
  const edge = '#a97a3c'
  return (
    <group position={[4.3, 0, -5.95]} rotation-y={-0.14}>
      <ContactShadow position={[0, 0.006, 0]} size={[3, 1.15]} opacity={0.6} />
      {/* the stand */}
      <mesh position-y={0.05}>
        <boxGeometry args={[2.2, 0.1, 0.72]} />
        <meshStandardMaterial color="#8a5428" roughness={0.42} emissive="#5e3214" emissiveIntensity={0.8} />
      </mesh>
      {/* the leaf, tilted to the reader, running into its roll at the right */}
      <group position={[-0.16, 0.36, 0]} rotation-x={0.92}>
        <mesh>
          <boxGeometry args={[LEAF.w, LEAF.t, LEAF.d]} />
          <meshStandardMaterial attach="material-0" color={edge} />
          <meshStandardMaterial attach="material-1" color={edge} />
          <meshStandardMaterial attach="material-2" map={top} roughness={0.6} emissive="#ffffff" emissiveMap={top} emissiveIntensity={0.42} />
          <meshStandardMaterial attach="material-3" color={edge} />
          <meshStandardMaterial attach="material-4" color={edge} emissive="#5e3a14" />
          <meshStandardMaterial attach="material-5" color={edge} />
        </mesh>
        {/* the roll, its axis across the leaf */}
        <group position={[LEAF.w / 2 + 0.03, -0.01, 0]} rotation-x={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.19, 0.19, LEAF.d + 0.02, 32, 1]} />
            <meshStandardMaterial attach="material-0" color="#c49250" roughness={0.55} emissive="#5e3a14" />
            <meshStandardMaterial attach="material-1" map={end} roughness={0.6} emissive="#ffffff" emissiveMap={end} emissiveIntensity={0.3} />
            <meshStandardMaterial attach="material-2" map={end} roughness={0.6} emissive="#ffffff" emissiveMap={end} emissiveIntensity={0.3} />
          </mesh>
        </group>
        {/* the cord, wound twice about the middle and knotted */}
        {[-0.045, 0.045].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.3, 0.014, 8, 48]} />
            <meshStandardMaterial color="#7a4c22" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.06, 0.14]}>
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshStandardMaterial color="#7a4c22" roughness={0.8} />
        </mesh>
      </group>
      {/* the quill, resting in the cord, leaning up and to the right */}
      <mesh geometry={quill} position={[0.5, 1.02, -0.12]} rotation={[0, 0.18, 0.72]}>
        <meshStandardMaterial map={quillMap} transparent alphaTest={0.3} side={THREE.DoubleSide} roughness={0.7} emissive="#ffffff" emissiveMap={quillMap} emissiveIntensity={0.55} />
      </mesh>
    </group>
  )
}

export default function LandingProps({ still }) {
  return (
    <group>
      <Books />
      <Kuthuvilakku still={still} />
      <Kudam />
      <Manuscript />
    </group>
  )
}

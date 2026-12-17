import { memo, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import Frozen from './Frozen'
import { useImageTexture } from './rooms/useImageTexture'
import { ART, ART_SIZE, maroonTexture } from './atriumArt'
import { burstTexture, creamMarbleTexture, glowTexture, ringGlowTexture, seeded, turningPageTexture } from './textures'
import { playSFX } from '../../utils/AudioManager'

const GOLD = new THREE.Color(1, 0.74, 0.4)
// The book floats well above its dais, as in the atrium's design; the halo, orbit rings
// and sparkles are scaled with it (AURA).
const BOOK_Y = 2.1
const AURA = 0.66

// The dais (the user's picture public/ui/atrium-design/v5/dais.png), round, from the
// floor up: two gold steps; the crimson drum wrapped in its gold relief band (lamp, tree
// and hills, gopuram between palms, scrolls, peacock, between emerald teal lotus panels;
// unrolled by scripts/build-atrium-v5.mjs) under a gold rim; a shallower polished
// maroon tier edged in gold; and the glowing cream marble top in a gold ring. A bright
// golden burst on the top lights the book from below.
const STEPS = [
  { r: 2.6, h: 0.12, y: 0 },
  { r: 2.48, h: 0.12, y: 0.12 },
]
const DRUM = { r: 2.36, y: 0.24, h: 0.6 }
const TIER = { r: 2.18, y: DRUM.y + DRUM.h, h: 0.2 }
const TOP = TIER.y + TIER.h + 0.05
const LED = new THREE.Color(1, 0.82, 0.5)
// the whole dais is drawn at this scale, a little smaller than the measurements above
const DAIS_SCALE = 0.85

function Pedestal() {
  const band = useImageTexture(ART.band)
  const m = useMemo(() => {
    const maroon = maroonTexture()
    return {
      gold: new THREE.MeshStandardMaterial({ color: '#f0c46a', metalness: 0.85, roughness: 0.22, emissive: '#b07820', emissiveIntensity: 0.95 }),
      maroon: new THREE.MeshStandardMaterial({ map: maroon, roughness: 0.22, metalness: 0.15, emissive: '#ffffff', emissiveMap: maroon, emissiveIntensity: 0.4 }),
      maroonTop: new THREE.MeshStandardMaterial({ color: '#6e141a', roughness: 0.18, metalness: 0.2, emissive: '#3a0a0c', emissiveIntensity: 0.6 }),
      marble: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(1.4), color: '#efe0c6', roughness: 0.2, metalness: 0.05, emissive: '#fff1dc', emissiveIntensity: 0.12 }),
    }
  }, [])
  const bandMat = useMemo(() => {
    if (!band) return m.maroon
    const t = band.clone()
    // mirrored twice round the drum, so the teal panels meet without a seam
    t.wrapS = THREE.MirroredRepeatWrapping
    t.repeat.set(2, 1)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55 })
  }, [band, m])
  const ring = (r, y, h, key) => (
    <mesh key={key} position-y={y} material={m.gold}>
      <cylinderGeometry args={[r, r, h, 128, 1, true]} />
    </mesh>
  )
  return (
    <Frozen>
      <group scale={DAIS_SCALE}>
        {STEPS.map(({ r, h, y }) => (
          <mesh key={r} position-y={y + h / 2} material={m.gold}>
            <cylinderGeometry args={[r, r + 0.02, h, 128]} />
          </mesh>
        ))}
        <mesh position-y={0.012} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[((STEPS[0].r + 0.5) * 2) / 0.712, ((STEPS[0].r + 0.5) * 2) / 0.712]} />
          <meshBasicMaterial map={ringGlowTexture()} color={[1, 0.7, 0.35]} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        {/* the drum and its relief band (a new mesh once the band has loaded) */}
        <mesh key={band ? 'band' : 'plain'} position-y={DRUM.y + DRUM.h / 2} material={[bandMat, m.maroonTop, m.maroonTop]}>
          <cylinderGeometry args={[DRUM.r, DRUM.r, DRUM.h, 160]} />
        </mesh>
        {ring(DRUM.r + 0.02, DRUM.y + DRUM.h - 0.02, 0.05, 'drumRim')}
        {ring(DRUM.r + 0.015, DRUM.y + 0.015, 0.03, 'drumFoot')}
        <mesh position-y={DRUM.y + DRUM.h - 0.04}>
          <cylinderGeometry args={[DRUM.r + 0.01, DRUM.r + 0.01, 0.02, 128, 1, true]} />
          <meshBasicMaterial color={LED} toneMapped={false} />
        </mesh>
        {/* the maroon tier, edged in gold with a light line under its rim */}
        <mesh position-y={TIER.y + TIER.h / 2} material={[m.maroon, m.maroonTop, m.maroonTop]}>
          <cylinderGeometry args={[TIER.r, TIER.r, TIER.h, 128]} />
        </mesh>
        {ring(TIER.r + 0.02, TIER.y + TIER.h - 0.02, 0.045, 'tierRim')}
        <mesh position-y={TIER.y + TIER.h - 0.055}>
          <cylinderGeometry args={[TIER.r + 0.01, TIER.r + 0.01, 0.02, 128, 1, true]} />
          <meshBasicMaterial color={LED} toneMapped={false} />
        </mesh>
        {/* the marble top in its gold ring */}
        <mesh position-y={TIER.y + TIER.h + 0.025} material={[m.gold, m.marble, m.marble]}>
          <cylinderGeometry args={[TIER.r - 0.12, TIER.r - 0.1, 0.05, 128]} />
        </mesh>
        {/* the golden burst on the top, under the book */}
        <mesh position-y={TOP + 0.004} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[TIER.r * 1.5, TIER.r * 1.5]} />
          <meshBasicMaterial map={glowTexture()} color={[1, 0.82, 0.5]} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        <sprite position-y={TOP + 0.55} scale={[1.7, 1.5, 1]}>
          <spriteMaterial map={burstTexture()} color={[1, 0.85, 0.55]} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </sprite>
        <sprite position-y={TOP + 0.25} scale={[1.5, 0.8, 1]}>
          <spriteMaterial map={glowTexture()} color={[1, 0.85, 0.55]} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </sprite>
      </group>
    </Frozen>
  )
}

/* ---------- the floating open book ---------- */

// The user's picture of the book (public/ui/atrium-design/v5/book.png, cut out by
// scripts/build-atrium-v5.mjs): the open book in its crimson, teal and gold binding with
// the lamp crest, the bells and the ribbon; the gopuram, manuscripts and lamp on the
// left page, CICT and the institute's name on the right. It always turns to face the
// visitor, so the picture is seen square-on.
const BOOK_W = 2.4
const BOOK_H = (BOOK_W * ART_SIZE.book[1]) / ART_SIZE.book[0]
// the right page on the picture (fractions of its width and height, from its middle
// and its top), for the sheet that turns when the book is clicked
const RIGHT_PAGE = { w: 0.43 * BOOK_W, h: 0.6 * BOOK_H, y: (0.5 - 0.47) * BOOK_H }

// Clicking the book turns a page and opens the institute's "About Us"; hovering makes
// it pulse and glow a little brighter.
function Book({ interactive, onOpen }) {
  const map = useImageTexture(ART.book)
  const ref = useRef()
  const pages = useRef()
  const face = useRef()
  const burst = useRef()
  const sheet = useRef()
  const turn = useRef(-1) // -1 = idle, otherwise 0 → 1 progress
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const sheetGeo = useMemo(() => new THREE.PlaneGeometry(RIGHT_PAGE.w, RIGHT_PAGE.h, 12, 1).translate(RIGHT_PAGE.w / 2, 0, 0), [])
  const sheetTex = useMemo(() => turningPageTexture(), [])

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.1)
    const book = ref.current
    book.position.y = BOOK_Y + Math.sin(clock.elapsedTime * 0.6) * 0.06
    // turn gently to face the visitor wherever they stand
    const facing = Math.atan2(camera.position.x, camera.position.z)
    const diff = Math.atan2(Math.sin(facing - book.rotation.y), Math.cos(facing - book.rotation.y))
    book.rotation.y += diff * (1 - Math.exp(-2.5 * dt))
    // hover: a soft breathing pulse, a brighter face and halo
    const pulse = active ? 1.04 + Math.sin(clock.elapsedTime * 4) * 0.012 : 1
    pages.current.scale.setScalar(THREE.MathUtils.damp(pages.current.scale.x, pulse, 8, dt))
    if (face.current) face.current.color.setScalar(THREE.MathUtils.damp(face.current.color.r, active ? 1.12 : 1, 6, dt))
    burst.current.opacity = THREE.MathUtils.damp(burst.current.opacity, active ? 0.7 : 0.45, 6, dt)
    // page turn: the sheet sweeps from the right page over the spine to the left
    if (turn.current >= 0) {
      turn.current = Math.min(1, turn.current + dt / 0.85)
      const p = turn.current
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      sheet.current.visible = true
      sheet.current.rotation.y = -eased * Math.PI
      sheet.current.position.z = 0.04 + Math.sin(p * Math.PI) * 0.25
      if (p >= 1) {
        turn.current = -1
        sheet.current.visible = false
      }
    }
  })

  return (
    <group ref={ref} position-y={BOOK_Y}>
      {/* warm radiant burst behind the book */}
      <sprite scale={7 * AURA} position={[0, 0.15, -0.4]}>
        <spriteMaterial ref={burst} map={burstTexture()} color={[1, 0.9, 0.75]} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <group
        ref={pages}
        rotation-x={-0.08}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 6 || !interactive) return
          if (turn.current < 0) turn.current = 0
          setHovered(false)
          playSFX('book-flip')
          onOpen?.({ x: e.nativeEvent.clientX, y: e.nativeEvent.clientY })
        }}
      >
        {/* (mounted once the picture has loaded: a map added to a compiled material shows nothing) */}
        {map ? (
          <mesh key="book">
            <planeGeometry args={[BOOK_W, BOOK_H]} />
            <meshBasicMaterial ref={face} map={map} transparent alphaTest={0.4} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ) : (
          <mesh key="placeholder">
            <planeGeometry args={[BOOK_W * 0.9, BOOK_H * 0.75]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        <mesh ref={sheet} geometry={sheetGeo} visible={false} position={[0, RIGHT_PAGE.y, 0.04]}>
          <meshStandardMaterial map={sheetTex} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- two orbiting light rings ---------- */

const ORBITS = [
  { radius: 2.3, tilt: [1.3, 0.2, 0.25], speed: 0.32 },
  { radius: 2.0, tilt: [1.05, -0.45, -0.15], speed: -0.42 },
]

function Orbit({ radius, tilt, speed }) {
  const bead = useRef()
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * speed
    bead.current.position.set(Math.cos(a) * radius, Math.sin(a) * radius * 0.82, 0)
  })
  return (
    <group rotation={tilt}>
      <mesh scale={[1, 0.82, 1]}>
        <torusGeometry args={[radius, 0.012, 6, 220]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <group ref={bead}>
        <mesh>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color="#fff3d6" toneMapped={false} />
        </mesh>
        <sprite scale={0.6}>
          <spriteMaterial map={glowTexture()} color={[1, 0.78, 0.45]} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      </group>
    </group>
  )
}

/* ---------- soft rings of orbiting light particles ---------- */

const PARTICLE_RINGS = [
  { radius: 2.7, tilt: [1.35, 0, 0.18], speed: 0.12, count: 160 },
  { radius: 3.1, tilt: [1.2, 0, -0.25], speed: -0.08, count: 180 },
]

function ParticleRing({ radius, tilt, speed, count }) {
  const ref = useRef()
  const geometry = useMemo(() => {
    const rand = seeded(Math.round(radius * 100))
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.04
      const r = radius + (rand() - 0.5) * 0.18
      positions.set([Math.cos(a) * r, Math.sin(a) * r * 0.85, (rand() - 0.5) * 0.12], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [radius, count])
  useFrame((_, delta) => {
    ref.current.rotation.z += Math.min(delta, 0.1) * speed
  })
  return (
    <group rotation={tilt}>
      <points ref={ref} geometry={geometry}>
        <pointsMaterial map={glowTexture()} color={[1, 0.85, 0.6]} size={0.11} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  )
}

function Centerpiece({ interactive, onOpenBook }) {
  return (
    <group>
      <Pedestal />
      <Book interactive={interactive} onOpen={onOpenBook} />
      <group position-y={BOOK_Y} scale={AURA}>
        {ORBITS.map((o) => (
          <Orbit key={o.radius} {...o} />
        ))}
        {PARTICLE_RINGS.map((r) => (
          <ParticleRing key={r.radius} {...r} />
        ))}
      </group>
      <Sparkles count={70} scale={[4 * AURA, 4 * AURA, 4 * AURA]} position={[0, BOOK_Y, 0]} size={2.2} speed={0.25} opacity={0.5} color="#ffe2a8" />
    </group>
  )
}

export default memo(Centerpiece)

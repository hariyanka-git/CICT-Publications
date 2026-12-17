import { memo, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, MeshReflectorMaterial, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { playSFX } from '../../utils/AudioManager'
import { useLanguage } from '../../context/LanguageContext'
import Frozen from './Frozen'
import { useImageTexture } from './rooms/useImageTexture'
import { petal } from './lotus'
import { ALCOVE, ALCOVES, ATRIUM, BANNERS, LOTUS_BOWLS, MURALS, VASES, polar } from './geometry'
import { creamMarbleTexture, glowTexture, whiteMarbleTexture } from './textures'
import { ART, ART_SIZE, PALETTE, crimsonTexture, goldLatticeTexture, walnutTexture } from './atriumArt'

// The Main Atrium, after the design in public/ui/atrium-design/v5/reference.png and the
// user's pieces for it (scripts/build-atrium-v5.mjs): a bright round hall of warm
// marble about the floating book. Ahead, the layered ogee arch of the Hall of Knowledge
// (cream marble ribs, a crimson band and an emerald teal tympanum with a gold lotus,
// every edge in glowing gold), open onto the hallway's corridor. On each side: a gold
// vase of white blossoms at the arch's foot; a gold-framed mural (the gopuram on the
// left, Nataraja on the right) on a crimson bay; a teal silk banner; a crimson alcove
// of lit shelves (manuscripts and a lamp, the yazh or the veena, the horse or a gold
// wheel) under a gold lattice; (the columns were taken out at the user's request) another
// vase, and a gold bowl of pink lotuses in the foreground. Overhead, the lotus skylight
// with its gold halo ring; underfoot, polished marble with the lotus-and-kolam medallion
// under the book's dais. Behind the visitor the round wall is glass, onto the institute.

// the doorway's hover hint, in the site's language
function EnterTip() {
  const { t } = useLanguage()
  return t('atrium.enterTip')
}

const { radius: R, back: BACK, bayHalf: BAY_HALF, ceiling: CEIL, domeR: DOME_R, windowHalf: WINDOW_HALF, thickness: THICK, bayAngle: BAY_A, bayCorner: BAY_Z } = ATRIUM
const LED = new THREE.Color(1, 0.88, 0.62)
// angles here are from +z (the arch) towards +x, as curvedPanel takes them: a = π − phi
const WINDOW_A = Math.PI - WINDOW_HALF

/* ---------- shapes ---------- */

// An opening's outline from the floor: straight jambs to `spring`, then a half ellipse
// to `top`, from (half, 0) round to (−half, 0).
function openingPath({ half, spring, top }, steps = 48) {
  const pts = [new THREE.Vector2(half, 0), new THREE.Vector2(half, spring)]
  for (let i = 1; i < steps; i++) {
    const a = (i / steps) * Math.PI
    pts.push(new THREE.Vector2(Math.cos(a) * half, spring + Math.sin(a) * (top - spring)))
  }
  pts.push(new THREE.Vector2(-half, spring), new THREE.Vector2(-half, 0))
  return pts
}

// A wall from x0 to x1 and 0 to `height` with an opening cut up from the floor; its UVs
// are in metres.
function wallShape(x0, x1, height, opening) {
  const s = new THREE.Shape()
  s.moveTo(x0, 0)
  s.lineTo(x0, height)
  s.lineTo(x1, height)
  s.lineTo(x1, 0)
  for (const p of opening) s.lineTo(p.x, p.y)
  s.lineTo(x0, 0)
  return s
}

// A stretch of round wall: radius `r`, from angle `a0` to `a1` (from +z towards +x)
// and `y0` to `y1`, facing the middle of the room; u runs left to right as seen from
// inside, in metres if `metres`, else 0…1.
function curvedPanel(r, a0, a1, y0, y1, { segs = 48, metres = false } = {}) {
  const pos = []
  const uv = []
  const index = []
  const L = r * (a1 - a0)
  for (let i = 0; i <= segs; i++) {
    const a = a0 + ((a1 - a0) * i) / segs
    for (const [y, v] of [[y0, 0], [y1, 1]]) {
      pos.push(Math.sin(a) * r, y, Math.cos(a) * r)
      uv.push(metres ? (1 - i / segs) * L : 1 - i / segs, metres ? v * (y1 - y0) : v)
    }
  }
  for (let i = 0; i < segs; i++) {
    const [a, b, c, d] = [i * 2, (i + 1) * 2, (i + 1) * 2 + 1, i * 2 + 1]
    index.push(a, c, b, a, d, c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// both sides of the room: a geometry made for the left (+x) half, and its mirror
function bothSides(make) {
  return mergeGeometries([make(1), make(-1)].map((g) => (g.index ? g.toNonIndexed() : g)))
}
const span = (s, a0, a1) => (s > 0 ? [a0, a1] : [-a1, -a0])
const asNonIndexed = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)))

// a texture copy repeating `rx` × `ry` times
function tiled(texture, rx, ry) {
  const t = texture.clone()
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.needsUpdate = true
  return t
}

// A gold tube along a list of [x, y] points at depth z (in the caller's frame).
function goldLine(points, z, radius = 0.03) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, z)),
    false,
    'catmullrom',
    0.05,
  )
  return new THREE.TubeGeometry(curve, Math.max(60, points.length * 4), radius, 6)
}

/* ---------- materials ---------- */

function useMaterials() {
  return useMemo(() => {
    // the walls' warm sand marble (the user's picture, v4/wall.png): UVs in metres, a tile
    // 4.4 m × 2 m, mirrored so its edges meet without seams; loaded straight into the
    // material, so the map is there from the first compile
    const sand = new THREE.TextureLoader().load(ART.wall)
    sand.colorSpace = THREE.SRGBColorSpace
    sand.wrapS = sand.wrapT = THREE.MirroredRepeatWrapping
    sand.repeat.set(1 / 4.4, 1 / 2)
    sand.anisotropy = 8
    const marble = tiled(creamMarbleTexture(1), 0.4, 0.4)
    const walnut = tiled(walnutTexture(), 0.5, 0.25)
    const crimson = tiled(crimsonTexture(), 1, 1)
    return {
      // shown in the picture's own colours (unlit, not tone mapped): the room's white
      // lights otherwise wash the sand out towards cream
      wall: new THREE.MeshBasicMaterial({ map: sand, toneMapped: false }),
      marble: new THREE.MeshStandardMaterial({ map: marble, color: PALETTE.cream, roughness: 0.25, emissive: '#fff4e2', emissiveIntensity: 0.32 }),
      creamPlain: new THREE.MeshStandardMaterial({ color: '#f6ecdc', roughness: 0.4, emissive: '#fff4e2', emissiveIntensity: 0.34 }),
      walnut: new THREE.MeshStandardMaterial({ map: walnut, roughness: 0.38, emissive: '#ffffff', emissiveMap: walnut, emissiveIntensity: 0.45 }),
      crimson: new THREE.MeshStandardMaterial({ map: crimson, roughness: 0.3, emissive: '#ffffff', emissiveMap: crimson, emissiveIntensity: 0.4 }),
      teal: new THREE.MeshStandardMaterial({ color: PALETTE.teal, roughness: 0.28, metalness: 0.15, emissive: '#0c3a36', emissiveIntensity: 0.7 }),
      gold: new THREE.MeshStandardMaterial({ color: '#ecc46a', metalness: 0.85, roughness: 0.25, emissive: '#a87420', emissiveIntensity: 0.9 }),
      goldGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.86, 0.46), toneMapped: false }),
      bronze: new THREE.MeshStandardMaterial({ color: '#7a4a1c', metalness: 0.7, roughness: 0.4, emissive: '#4a2608', emissiveIntensity: 0.6 }),
      led: new THREE.MeshBasicMaterial({ color: LED, toneMapped: false }),
    }
  }, [])
}

// A soft additive pool of light.
function Glow({ size, opacity = 0.5, color = [1, 0.75, 0.42], ...props }) {
  return (
    <mesh {...props} raycast={() => null}>
      <planeGeometry args={Array.isArray(size) ? size : [size, size]} />
      <meshBasicMaterial map={glowTexture()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

// A picture standing upright in the hall, turned to face the visitor about its upright
// axis (for round things: the vases).
function Standing({ map, position, w, h }) {
  const ref = useRef()
  useFrame(({ camera }) => {
    if (ref.current) ref.current.rotation.y = Math.atan2(camera.position.x - position[0], camera.position.z - position[2])
  })
  return (
    <mesh ref={ref} position={[position[0], position[1] + h / 2, position[2]]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} color="#f6efe6" />
    </mesh>
  )
}

/* ---------- floor ---------- */

// Polished marble with the user's lotus-and-kolam medallion laid in round the dais, and
// small gold kolam knots in the marble either side.
const MEDALLION_R = 6.3
const KNOTS = [1.25, 1.9].flatMap((a) => [a, -a]).map((phi) => [phi, 7.7])

function Floor({ reflect }) {
  const marble = useMemo(() => whiteMarbleTexture(6, 6), [])
  const medallion = useImageTexture(ART.medallion)
  const knot = useImageTexture(ART.knot)
  const z0 = -R - 0.3
  const z1 = BACK + 0.05
  const knotW = 1.3
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, (z0 + z1) / 2]}>
        <planeGeometry args={[R * 2 + 1, z1 - z0]} />
        {reflect ? (
          <MeshReflectorMaterial map={marble} color="#fbf3e8" blur={[300, 80]} resolution={512} mixBlur={0.6} mixStrength={2.4} mirror={0.65} depthScale={0.4} minDepthThreshold={0.4} maxDepthThreshold={1.2} roughness={0.15} metalness={0.1} />
        ) : (
          <meshStandardMaterial map={marble} color="#fbf3e8" roughness={0.15} metalness={0.05} envMapIntensity={1.1} />
        )}
      </mesh>
      {/* the picture's top towards the arch */}
      {medallion && (
        <mesh rotation={[-Math.PI / 2, 0, Math.PI]} position-y={0.006} renderOrder={1}>
          <circleGeometry args={[MEDALLION_R, 160]} />
          <meshStandardMaterial map={medallion} transparent roughness={0.18} metalness={0.05} emissive="#ffffff" emissiveMap={medallion} emissiveIntensity={0.35} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
      {knot &&
        KNOTS.map(([phi, r]) => (
          <mesh key={phi} position={polar(phi, r, 0.008)} rotation={[-Math.PI / 2, 0, -phi]} renderOrder={1}>
            <planeGeometry args={[knotW, (knotW * ART_SIZE.knot[1]) / ART_SIZE.knot[0]]} />
            <meshStandardMaterial map={knot} transparent alphaTest={0.3} metalness={0.6} roughness={0.3} emissive="#ffffff" emissiveMap={knot} emissiveIntensity={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        ))}
    </group>
  )
}

/* ---------- ceiling and halo ---------- */

// Round the room's edge a dark walnut band with a gold line, then cream with downlights;
// a lit cove steps up to the user's lotus skylight ceiling over the middle.
const DOME_Y = CEIL + 0.45
const DOWNLIGHTS = Array.from({ length: 32 }, (_, i) => (i / 32) * Math.PI * 2).map((a) => [Math.sin(a) * (DOME_R + 0.55), Math.cos(a) * (DOME_R + 0.55)])

function Ceiling({ m }) {
  const picture = useImageTexture(ART.ceiling)
  const parts = useMemo(
    () => ({
      flat: new THREE.RingGeometry(DOME_R, R - 0.8, 160, 1).rotateX(Math.PI / 2).translate(0, CEIL, 0),
      band: new THREE.RingGeometry(R - 0.8, R + 0.3, 160, 1).rotateX(Math.PI / 2).translate(0, CEIL - 0.002, 0),
      bandGold: new THREE.RingGeometry(R - 0.84, R - 0.8, 160, 1).rotateX(Math.PI / 2).translate(0, CEIL - 0.004, 0),
      cove: curvedPanel(DOME_R, -Math.PI, Math.PI, CEIL, DOME_Y, { segs: 160 }),
      coveLed: curvedPanel(DOME_R - 0.02, -Math.PI, Math.PI, CEIL, CEIL + 0.06, { segs: 160 }),
      lights: mergeGeometries(DOWNLIGHTS.map(([x, z]) => new THREE.CircleGeometry(0.08, 20).rotateX(Math.PI / 2).translate(x, CEIL - 0.004, z))),
      halos: mergeGeometries(DOWNLIGHTS.map(([x, z]) => new THREE.PlaneGeometry(0.75, 0.75).rotateX(Math.PI / 2).translate(x, CEIL - 0.008, z))),
    }),
    [],
  )
  return (
    <group>
      <mesh geometry={parts.flat} material={m.creamPlain} />
      <mesh geometry={parts.band} material={m.walnut} />
      <mesh geometry={parts.bandGold} material={m.gold} />
      <mesh geometry={parts.cove} material={m.creamPlain} />
      <mesh geometry={parts.coveLed} material={m.led} />
      {/* mounted once its picture has loaded (a map added to a compiled material shows nothing) */}
      {picture && (
        <mesh position-y={DOME_Y - 0.005} rotation-x={Math.PI / 2}>
          <circleGeometry args={[DOME_R, 160]} />
          <meshBasicMaterial map={picture} toneMapped={false} />
        </mesh>
      )}
      <mesh geometry={parts.lights}>
        <meshBasicMaterial color="#fffaf0" toneMapped={false} />
      </mesh>
      <mesh geometry={parts.halos} raycast={() => null}>
        <meshBasicMaterial map={glowTexture()} color={[1, 0.85, 0.6]} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

// The gold halo ring hanging on slender gold rods under the skylight, over the book,
// with a warm light round its inside and a soft glow.
const HALO = { r: 2.6, y: CEIL - 0.7, tube: 0.085 }
function HaloRing({ m }) {
  const rods = useMemo(
    () =>
      asNonIndexed(
        [0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4
          const h = DOME_Y - HALO.y
          return new THREE.CylinderGeometry(0.012, 0.012, h, 6).translate(Math.sin(a) * HALO.r, h / 2, Math.cos(a) * HALO.r)
        }),
      ),
    [],
  )
  return (
    <group position-y={HALO.y}>
      <mesh rotation-x={Math.PI / 2} material={m.gold}>
        <torusGeometry args={[HALO.r, HALO.tube, 16, 160]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={-0.03} material={m.led}>
        <torusGeometry args={[HALO.r - HALO.tube * 0.7, 0.03, 8, 160]} />
      </mesh>
      <mesh geometry={rods} material={m.gold} />
      <sprite scale={[HALO.r * 3, HALO.r * 0.9, 1]}>
        <spriteMaterial map={glowTexture()} color={[1, 0.82, 0.5]} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}

/* ---------- the walls, the bay and the window ---------- */

// The round wall from the arch's bay round to the window on each side: the warm sand
// marble with a walnut skirting edged in gold, and a walnut cornice with a gold line and
// a warm light along its top.
function Walls({ m }) {
  const parts = useMemo(() => {
    const run = (r, y0, y1, opts) => bothSides((s) => curvedPanel(r, ...span(s, BAY_A, WINDOW_A), y0, y1, opts))
    return {
      wall: run(R, 0, CEIL, { metres: true }),
      skirting: run(R - 0.03, 0, 0.22, { metres: true }),
      skirtingGold: run(R - 0.035, 0.22, 0.25),
      cornice: run(R - 0.08, CEIL - 0.4, CEIL - 0.08, { metres: true }),
      corniceGold: run(R - 0.085, CEIL - 0.43, CEIL - 0.4),
      corniceLed: run(R - 0.09, CEIL - 0.08, CEIL - 0.03),
    }
  }, [])
  return (
    <group>
      <mesh geometry={parts.wall} material={m.wall} />
      <mesh geometry={parts.skirting} material={m.walnut} />
      <mesh geometry={parts.skirtingGold} material={m.gold} />
      <mesh geometry={parts.cornice} material={m.walnut} />
      <mesh geometry={parts.corniceGold} material={m.gold} />
      <mesh geometry={parts.corniceLed} material={m.led} />
    </group>
  )
}

// The arch's opening, through the bay's wall into the hallway
// (inside the arch picture's own opening, which at 9.4 m wide and 7.9 m tall is 2.95 m
// either side and springs at 3.0 m to a top at 4.8 m: its gold rims hide the cut's edge)
const OPEN = { half: 2.85, spring: 2.9, top: 4.65 }

// The arch's bay: a flat wall of the sand marble with the opening cut through it (cream
// in its reveal), and short returns back to the round wall.
function Bay({ m }) {
  const parts = useMemo(() => {
    const shape = wallShape(-BAY_HALF, BAY_HALF, CEIL, openingPath(OPEN))
    return {
      front: new THREE.ShapeGeometry(shape, 1),
      reveal: new THREE.ExtrudeGeometry(shape, { depth: THICK, bevelEnabled: false, curveSegments: 1 }),
      returns: mergeGeometries(
        [-1, 1].map((s) => {
          const len = BACK - BAY_Z
          const g = new THREE.PlaneGeometry(len, CEIL)
          const uv = g.attributes.uv
          for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * CEIL)
          return g.rotateY(-s * (Math.PI / 2)).translate(s * BAY_HALF, CEIL / 2, (BACK + BAY_Z) / 2)
        }),
      ),
    }
  }, [])
  const revealMats = useMemo(() => [new THREE.MeshBasicMaterial({ visible: false }), m.creamPlain], [m])
  return (
    <group>
      <mesh geometry={parts.reveal} position-z={BACK} material={revealMats} />
      <mesh geometry={parts.front} position-z={BACK} rotation-y={Math.PI} material={m.wall} />
      <mesh geometry={parts.front} position-z={BACK + THICK}>
        <meshStandardMaterial color="#efe2cd" roughness={0.45} />
      </mesh>
      <mesh geometry={parts.returns} material={m.wall} />
    </group>
  )
}

// The panorama window behind the visitor, as the atrium has always had: the round wall
// glazed from a low sill to high up, looking out on the whole institute
// (public/ui/cict-window-photo.jpg), which is a wide, shallow arc far beyond the glass
// so the building's lines stay straight.
const VIEW = { r: 38, half: 1.3, bottom: -9.23, height: 32.93 }
const GLASS = { sill: 0.5, head: 7.6 }

function RearWindow({ m, view }) {
  const parts = useMemo(() => {
    const [a0, a1] = [WINDOW_A, 2 * Math.PI - WINDOW_A]
    const n = Math.round((R * (a1 - a0)) / 2.2)
    const mullions = []
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      mullions.push(new THREE.BoxGeometry(0.06, GLASS.head - GLASS.sill, 0.06).translate(0, (GLASS.head + GLASS.sill) / 2, R - 0.03).rotateY(a).toNonIndexed())
    }
    return {
      sill: curvedPanel(R, a0, a1, 0, GLASS.sill, { metres: true }),
      ledge: new THREE.RingGeometry(R - 0.3, R, 64, 1, Math.PI / 2 - a1, a1 - a0).rotateX(-Math.PI / 2).translate(0, GLASS.sill, 0),
      head: curvedPanel(R, a0, a1, GLASS.head, CEIL, { metres: true }),
      glass: curvedPanel(R, a0, a1, GLASS.sill, GLASS.head),
      mullions: mergeGeometries(mullions),
      led: curvedPanel(R - 0.04, a0, a1, GLASS.head - 0.05, GLASS.head),
    }
  }, [])
  return (
    <group>
      {/* the view beyond (the texture is mirrored to read correctly from inside) */}
      <mesh position-y={VIEW.bottom + VIEW.height / 2}>
        <cylinderGeometry args={[VIEW.r, VIEW.r, VIEW.height, 96, 1, true, Math.PI - VIEW.half, VIEW.half * 2]} />
        <meshBasicMaterial map={view} toneMapped={false} side={THREE.BackSide} />
      </mesh>
      {/* lawn running out to the foot of the view, for high viewpoints */}
      <mesh position-y={VIEW.bottom} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[R + 0.2, VIEW.r + 0.1, 64, 1, Math.PI / 2 - VIEW.half, VIEW.half * 2]} />
        <meshBasicMaterial color="#3c5013" toneMapped={false} />
      </mesh>
      <mesh geometry={parts.sill} material={m.wall} />
      <mesh geometry={parts.ledge} material={m.creamPlain} />
      <mesh geometry={parts.head} material={m.wall} />
      <mesh geometry={parts.glass}>
        <meshBasicMaterial color="#e4f1fb" transparent opacity={0.05} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={parts.mullions} material={m.bronze} />
      <mesh geometry={parts.led} material={m.led} />
    </group>
  )
}

/* ---------- the arch ---------- */

// The user's picture of the arch (public/ui/atrium-design/v5/arch.png, cut out by
// scripts/build-atrium-v5.mjs): cream marble ribs flaring to a pointed crown, the teal
// tympanum with its gold lotus, the crimson band and the glowing gold rims round the
// opening. It stands in front of the bay, 9.4 m wide; copies of it, darkened and stepped
// back to the wall, give it thickness. Its opening (on the picture: x 0.1848–0.8123,
// spring 0.6202 and top 0.3929 from the top) is where the bay's wall is cut (OPEN).
// It is drawn 7.9 m tall, taller than the picture's own proportions (6.8 m at this
// width), so its crown and lotus rise clear above the floating book.
const ARCH = { w: 9.4, h: 7.9, z: 0.32 }
const ARCH_DEPTHS = [0.08, 0.16, 0.24]
const LIT = { idle: 1, hot: 1.18 }

// The Hall of Knowledge arch, the doorway into the hallway. It is one clickable target
// while the visitor stands in the atrium: hovering brightens it and the light round the
// opening and shows "click here to enter"; clicking plays the door sound and asks to
// enter the hallway (the Director then dollies through it).
function Arch({ interactive, onEnter }) {
  const map = useImageTexture(ART.arch)
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const face = useRef()
  const halo = useRef()
  const level = useRef(0)
  useFrame((_, delta) => {
    level.current = THREE.MathUtils.damp(level.current, active ? 1 : 0, 6, Math.min(delta, 0.1))
    if (face.current) face.current.color.setScalar(LIT.idle + (LIT.hot - LIT.idle) * level.current)
    halo.current.opacity = 0.22 + level.current * 0.3
  })
  const handlers = {
    onPointerOver: (e) => {
      e.stopPropagation()
      setHovered(true)
    },
    onPointerOut: () => setHovered(false),
    onClick: (e) => {
      e.stopPropagation()
      if (!interactive || e.delta > 6) return
      setHovered(false)
      playSFX('door-open')
      onEnter?.()
    },
  }
  return (
    // turned to face the atrium: local +z towards the room, z = 0 the bay's face
    <group position-z={BACK} rotation-y={Math.PI} {...handlers}>
      {/* (mounted once the picture has loaded: a map added to a compiled material shows nothing) */}
      {map && (
        <group position-y={ARCH.h / 2}>
          <mesh position-z={ARCH.z}>
            <planeGeometry args={[ARCH.w, ARCH.h]} />
            <meshBasicMaterial ref={face} map={map} transparent alphaTest={0.4} toneMapped={false} />
          </mesh>
          {ARCH_DEPTHS.map((z) => (
            <mesh key={z} position-z={z} raycast={() => null}>
              <planeGeometry args={[ARCH.w, ARCH.h]} />
              <meshBasicMaterial map={map} color="#7a5428" alphaTest={0.5} />
            </mesh>
          ))}
        </group>
      )}
      {/* the corridor's light spilling out of the opening */}
      <mesh position={[0, OPEN.top * 0.5, ARCH.z + 0.06]} raycast={() => null}>
        <planeGeometry args={[OPEN.half * 3, OPEN.top * 1.4]} />
        <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.82, 0.52]} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* the whole arch answers the pointer, the opening too */}
      <mesh position={[0, ARCH.h / 2, ARCH.z + 0.1]}>
        <planeGeometry args={[ARCH.w, ARCH.h]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {active && (
        <Html position={[0, OPEN.top - 0.6, ARCH.z + 0.2]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="portal-tip">
            <EnterTip />
          </div>
        </Html>
      )}
    </group>
  )
}

/* ---------- murals and banners ---------- */

// A gold-framed mural panel (the user's pictures) on a crimson bay edged in gold.
const MURAL = { h: 4.5, y: 0.45 }

function Mural({ phi, map, size, m }) {
  const w = (MURAL.h * size[0]) / size[1]
  const parts = useMemo(() => {
    const a = Math.PI - Math.abs(phi)
    const half = (w / 2 + 0.3) / R
    const s = phi > 0 ? 1 : -1
    const [a0, a1] = span(s, a - half, a + half)
    const top = MURAL.y + MURAL.h + 0.55
    return {
      bay: curvedPanel(R - 0.03, a0, a1, 0.25, top, { metres: true, segs: 12 }),
      trim: asNonIndexed([curvedPanel(R - 0.04, a0, a1, top - 0.05, top, { segs: 12 }), curvedPanel(R - 0.04, a0, a1, 0.25, 0.3, { segs: 12 })]),
    }
  }, [phi, w])
  return (
    <group>
      <mesh geometry={parts.bay} material={m.crimson} />
      <mesh geometry={parts.trim} material={m.goldGlow} />
      {map && (
        <mesh position={polar(phi, R - 0.12, MURAL.y + MURAL.h / 2)} rotation-y={-phi}>
          <planeGeometry args={[w, MURAL.h]} />
          <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} color="#f6efe6" />
        </mesh>
      )}
    </group>
  )
}

// The teal silk banners (the user's picture), hung a little off the wall and swaying
// very gently.
const BANNER = { w: 1.05, top: 7.5 }
BANNER.h = (BANNER.w * ART_SIZE.banner[1]) / ART_SIZE.banner[0]

function Banners() {
  const map = useImageTexture(ART.banner)
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (g) g.rotation.z = Math.sin(clock.elapsedTime * 0.7 + i * 1.7) * 0.012
    })
  })
  if (!map) return null
  return BANNERS.map((phi, i) => (
    <group key={phi} position={polar(phi, R - 0.32, BANNER.top)} rotation-y={-phi}>
      <group ref={(g) => (refs.current[i] = g)}>
        <mesh position-y={-BANNER.h / 2}>
          <planeGeometry args={[BANNER.w, BANNER.h]} />
          <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} side={THREE.DoubleSide} color="#f4ede4" />
        </mesh>
      </group>
    </group>
  ))
}

/* ---------- the alcoves ---------- */

// A crimson alcove of lit shelves in a cream marble arch edged in gold, on a crimson
// cabinet with a gold lotus, under a backlit gold lattice. On the shelves: the
// manuscripts on the lowest, the yazh or the veena on the
// middle (GlassShowcase.jsx), and the horse (left) or a gold wheel (right) on the top.
// Local frame: x across, y up, +z out of the wall.
const FRAME = { half: ALCOVE.halfW + 0.3, top: ALCOVE.top + 0.5, depth: ALCOVE.depth }

function Wheel({ m }) {
  const parts = useMemo(() => {
    const r = 0.47
    const spokes = Array.from({ length: 12 }, (_, i) => new THREE.CylinderGeometry(0.014, 0.014, r * 2 - 0.06, 6).rotateZ((i / 12) * Math.PI))
    return {
      rim: asNonIndexed([new THREE.TorusGeometry(r, 0.035, 10, 64), new THREE.TorusGeometry(r * 0.82, 0.012, 6, 64), new THREE.CylinderGeometry(0.08, 0.08, 0.06, 24).rotateX(Math.PI / 2), ...spokes.slice(0, 6)]),
      stand: asNonIndexed([new THREE.CylinderGeometry(0.2, 0.26, 0.1, 32).translate(0, 0.05, 0), new THREE.CylinderGeometry(0.03, 0.04, 0.12, 12).translate(0, 0.16, 0)]),
      r,
    }
  }, [])
  return (
    <group>
      <mesh geometry={parts.stand} material={m.gold} />
      <mesh geometry={parts.rim} material={m.gold} position-y={0.22 + parts.r} />
    </group>
  )
}

function Alcove({ phi, m, lotus, horse, manuscripts }) {
  const left = phi > 0
  const parts = useMemo(() => {
    const inner = openingPath({ half: ALCOVE.halfW, spring: ALCOVE.top - 0.75, top: ALCOVE.top })
    const outer = openingPath({ half: FRAME.half, spring: ALCOVE.top - 0.6, top: FRAME.top })
    const frame = new THREE.Shape([...outer, ...inner.slice().reverse()])
    const back = new THREE.ShapeGeometry(new THREE.Shape(inner), 1)
    const shelves = ALCOVE.shelves.map((y) => new THREE.BoxGeometry(ALCOVE.halfW * 2, 0.06, ALCOVE.depth).translate(0, y - 0.03, ALCOVE.depth / 2).toNonIndexed())
    const leds = ALCOVE.shelves.map((y) => new THREE.BoxGeometry(ALCOVE.halfW * 2 - 0.04, 0.025, 0.02).translate(0, y - 0.075, ALCOVE.depth - 0.03).toNonIndexed())
    return {
      frame: new THREE.ExtrudeGeometry(frame, { depth: FRAME.depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 1 }),
      back,
      gold: goldLine(inner.slice(1, -1).map((p) => [p.x, p.y]), FRAME.depth + 0.018, 0.028),
      shelves: asNonIndexed(shelves),
      shelfGold: asNonIndexed(ALCOVE.shelves.map((y) => new THREE.BoxGeometry(ALCOVE.halfW * 2, 0.025, 0.01).translate(0, y - 0.035, ALCOVE.depth + 0.005).toNonIndexed())),
      leds: asNonIndexed(leds),
      cabinet: new THREE.BoxGeometry(ALCOVE.halfW * 2, ALCOVE.shelves[0] - 0.06, ALCOVE.depth).translate(0, (ALCOVE.shelves[0] - 0.06) / 2, ALCOVE.depth / 2),
    }
  }, [])
  const jali = useMemo(() => new THREE.MeshBasicMaterial({ map: tiled(goldLatticeTexture(), 1.7 / 0.55, 1.5 / 0.55), toneMapped: false }), [])
  return (
    <group position={polar(phi, ALCOVE.back)} rotation-y={-phi}>
      <mesh geometry={parts.back} material={m.crimson} position-z={0.01} />
      <mesh geometry={parts.frame} material={m.marble} />
      <mesh geometry={parts.gold} material={m.goldGlow} />
      <mesh geometry={parts.cabinet} material={m.crimson} />
      <mesh geometry={parts.shelves} material={m.creamPlain} />
      <mesh geometry={parts.shelfGold} material={m.gold} />
      <mesh geometry={parts.leds} material={m.led} />
      {/* the warm light each shelf's strip throws on the crimson above the shelf below */}
      {ALCOVE.shelves.map((y) => (
        <Glow key={y} size={[ALCOVE.halfW * 2.2, 1.1]} opacity={0.32} position={[0, y - 0.55, 0.03]} />
      ))}
      {lotus && (
        <mesh position={[0, (ALCOVE.shelves[0] - 0.06) / 2, ALCOVE.depth + 0.01]}>
          <planeGeometry args={[0.5, (0.5 * lotus.image.height) / lotus.image.width]} />
          <meshBasicMaterial map={lotus} transparent alphaTest={0.3} toneMapped={false} />
        </mesh>
      )}
      {/* the backlit gold lattice above, in a gold frame */}
      <mesh position={[0, FRAME.top + 0.95, 0.04]} material={jali}>
        <planeGeometry args={[1.7, 1.5]} />
      </mesh>
      <mesh position={[0, FRAME.top + 0.95, 0.015]} material={m.gold}>
        <boxGeometry args={[1.82, 1.62, 0.02]} />
      </mesh>
      {/* the manuscripts, centred on the lowest shelf */}
      {manuscripts && (
        <mesh position={[0, ALCOVE.shelves[0] + 0.45, ALCOVE.depth / 2]}>
          <planeGeometry args={[(0.9 * ART_SIZE.manuscripts[0]) / ART_SIZE.manuscripts[1], 0.9]} />
          <meshBasicMaterial map={manuscripts} transparent alphaTest={0.4} toneMapped={false} />
        </mesh>
      )}
      {/* the horse, or the wheel, on the top shelf */}
      <group position={[0, ALCOVE.shelves[2], ALCOVE.depth / 2]}>
        {left
          ? horse && (
              <mesh position-y={0.65}>
                <planeGeometry args={[(1.3 * ART_SIZE.horse[0]) / ART_SIZE.horse[1], 1.3]} />
                <meshBasicMaterial map={horse} transparent alphaTest={0.4} toneMapped={false} />
              </mesh>
            )
          : <Wheel m={m} />}
      </group>
    </group>
  )
}

/* ---------- vases and lotus bowls ---------- */

// The gold vases of white blossoms (the user's picture), turned to the visitor.
const VASE_H = 1.6
function Vases() {
  const map = useImageTexture(ART.vase)
  if (!map) return null
  return VASES.map((p) => <Standing key={p.join()} map={map} position={p} w={(VASE_H * ART_SIZE.vase[0]) / ART_SIZE.vase[1]} h={VASE_H} />)
}

// A low hammered gold bowl (urli) of water with lily pads and pink lotuses.
function lotusFlower() {
  const parts = []
  for (const [n, len, w, tilt, twist] of [[8, 0.2, 0.07, 0.95, 0], [8, 0.17, 0.06, 0.55, Math.PI / 8], [6, 0.12, 0.05, 0.25, 0]]) {
    for (let i = 0; i < n; i++) {
      const g = petal(len, w, 0.02)
      g.rotateX(-Math.PI / 2 + tilt) // from lying flat, lifted towards upright
      g.rotateY((i / n) * Math.PI * 2 + twist)
      parts.push(g)
    }
  }
  return mergeGeometries(parts)
}
function LotusBowls({ m }) {
  const parts = useMemo(() => {
    // the outside up to a rolled rim, then in and down to the water (no lid over it)
    const profile = [[0, 0], [0.32, 0], [0.4, 0.05], [0.58, 0.16], [0.68, 0.3], [0.72, 0.4], [0.77, 0.43], [0.75, 0.46], [0.69, 0.43], [0.65, 0.37]]
    const flower = lotusFlower()
    const pads = asNonIndexed(
      [[0.3, 0.1, 0.2], [-0.25, 0.3, 0.17], [0.05, -0.35, 0.19], [-0.35, -0.15, 0.15]].map(([x, z, r]) => new THREE.CircleGeometry(r, 24, 0.3, Math.PI * 2 - 0.4).rotateX(-Math.PI / 2).translate(x, 0.37, z)),
    )
    return {
      bowl: new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48),
      flowers: asNonIndexed([[0, 0.37, 0.05, 1.7], [0.32, 0.37, -0.2, 1.35], [-0.3, 0.37, 0.22, 1.45]].map(([x, y, z, s]) => flower.clone().scale(s, s, s).translate(x, y, z))),
      pads,
    }
  }, [])
  const mats = useMemo(
    () => ({
      water: new THREE.MeshStandardMaterial({ color: '#2a4a3e', roughness: 0.1, metalness: 0.3 }),
      pad: new THREE.MeshStandardMaterial({ color: '#3f7a2c', roughness: 0.5, emissive: '#1e3a12', emissiveIntensity: 0.5, side: THREE.DoubleSide }),
      pink: new THREE.MeshStandardMaterial({ color: '#f29ab8', roughness: 0.45, emissive: '#a03a62', emissiveIntensity: 0.45, side: THREE.DoubleSide }),
    }),
    [],
  )
  return LOTUS_BOWLS.map((p) => (
    <group key={p.join()} position={p}>
      <mesh geometry={parts.bowl} material={m.gold} />
      <mesh position-y={0.36} rotation-x={-Math.PI / 2} material={mats.water}>
        <circleGeometry args={[0.66, 40]} />
      </mesh>
      <mesh geometry={parts.pads} material={mats.pad} />
      <mesh geometry={parts.flowers} material={mats.pink} />
    </group>
  ))
}

/* ---------- the room ---------- */

// Everything that never changes, apart from the arch's hover, the banners' sway, the
// vases turning to the visitor and the floor's quality switch, which would otherwise
// re-render it all.
const Scenery = memo(function Scenery({ view, m, art }) {
  return (
    <Frozen>
      <Bay m={m} />
      <Walls m={m} />
      <RearWindow m={m} view={view} />
      <Ceiling m={m} />
      <HaloRing m={m} />
      <Mural phi={MURALS[0]} map={art.gopuram} size={ART_SIZE.muralGopuram} m={m} />
      <Mural phi={MURALS[1]} map={art.nataraja} size={ART_SIZE.muralNataraja} m={m} />
      {ALCOVES.map((phi) => (
        <Alcove key={phi} phi={phi} m={m} lotus={art.lotus} horse={art.horse} manuscripts={art.manuscripts} />
      ))}
      <LotusBowls m={m} />
    </Frozen>
  )
})

// `interactive`: the visitor is standing in the atrium, so the arch responds;
// `onEnterHall` is called when it is clicked. `view` is the window's picture,
// loaded once by Scene3D.
function Atrium({ reflect, interactive, onEnterHall, view }) {
  const m = useMaterials()
  const lotus = useImageTexture(ART.lotus)
  const gopuram = useImageTexture(ART.muralGopuram)
  const nataraja = useImageTexture(ART.muralNataraja)
  const horse = useImageTexture(ART.horse)
  const manuscripts = useImageTexture(ART.manuscripts)
  // the scenery is frozen once mounted: it waits for its pictures
  const ready = lotus && gopuram && nataraja && horse && manuscripts
  const art = useMemo(() => ({ lotus, gopuram, nataraja, horse, manuscripts }), [lotus, gopuram, nataraja, horse, manuscripts])
  return (
    <group>
      {ready && <Scenery view={view} m={m} art={art} />}
      <Banners />
      <Vases />
      <Floor reflect={reflect} />
      <Arch interactive={interactive} onEnter={onEnterHall} />
    </group>
  )
}

export default memo(Atrium)

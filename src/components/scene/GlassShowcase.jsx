import { memo, useEffect, useMemo, useState } from 'react'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import Frozen from './Frozen'
import { SHOWCASES, polar } from './geometry'
import { budGeometry } from './lotus'
import { creamMarbleTexture, cutoutTexture, glowTexture, plaqueTexture, vineScrollTexture, woodPanelTexture } from './textures'
import { playSFX } from '../../utils/AudioManager'

// Illuminated glass museum cases for the atrium's instruments, standing against
// the walls: a carved base, a red velvet mat, glass on three sides, and a walnut
// cornice crowned with a gold lotus. Each case's parts are merged by material, so
// a case costs a handful of draw calls however many pieces it has. The downlights
// inside are drawn; real light on the ground-floor cases comes from LightRig.

// Case dimensions before each case's own scale; x across, y up, +z towards the room.
const W = 3.4
const D = 1.4
const BASE_TOP = 0.94
const VELVET_TOP = BASE_TOP + 0.05
const CEIL = 3.02
const LAMPS = [-1.05, 0, 1.05]
const LED = '#ffb830'

const PLAQUES = {
  yazh: { ta: 'மயில் யாழ்', en: 'Peacock Yazh', height: 1.75, x: -0.42, artifact: 'yaazh' },
  veena: { ta: 'வீணை', en: 'Veena', height: 1.18, x: -0.3, artifact: 'veena' },
}

// The balconies' floors, as in Atrium.jsx. Pointer events only test objects with
// handlers, so a case on the upper floor would otherwise answer through the
// floor it stands on.
const BALCONIES = [6, 10]
const BALCONY_INNER = 14.4

function behindBalcony({ ray, distance }) {
  return BALCONIES.some((y) => {
    const t = (y - ray.origin.y) / ray.direction.y
    return t > 0 && t < distance && Math.hypot(ray.origin.x + ray.direction.x * t, ray.origin.z + ray.direction.z * t) >= BALCONY_INNER
  })
}

function box(w, h, d, x, y, z) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed()
}

// The header's outline, as on the design's cases: a low gabled roof with short
// upright ends and a little eave either side.
const HEADER = { half: 1.38, side: 0.12, peak: 0.5 }
function headerGeometry() {
  const { half, side, peak } = HEADER
  const s = new THREE.Shape()
  s.moveTo(-half, 0)
  s.lineTo(-half, side)
  s.lineTo(-half - 0.06, side + 0.02)
  s.lineTo(0, peak)
  s.lineTo(half + 0.06, side + 0.02)
  s.lineTo(half, side)
  s.lineTo(half, 0)
  s.closePath()
  // the extrusion's uvs are in metres, so the wood texture tiles over a metre or so
  return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 1 })
}

function glowPlane(w, h, x, y, z) {
  return new THREE.PlaneGeometry(w, h).translate(x, y, z).toNonIndexed()
}

function buildCase() {
  const frontZ = D / 2
  const gold = [
    // foot, the base's cap, and the frame around the glass
    box(W + 0.16, 0.1, D + 0.16, 0, 0.05, 0),
    box(W + 0.1, 0.1, D + 0.1, 0, BASE_TOP - 0.05, 0),
    box(W + 0.1, 0.09, D + 0.1, 0, CEIL + 0.05, 0),
    box(W + 0.3, 0.05, D + 0.26, 0, CEIL + 0.37, 0),
    // the stone panel's frame
    box(2.56, 0.03, 0.02, 0, 0.75, frontZ + 0.025),
    box(2.56, 0.03, 0.02, 0, 0.15, frontZ + 0.025),
    box(0.03, 0.63, 0.02, -1.28, 0.45, frontZ + 0.025),
    box(0.03, 0.63, 0.02, 1.28, 0.45, frontZ + 0.025),
  ]
  // corner posts
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) gold.push(box(0.045, CEIL - BASE_TOP, 0.045, x, (CEIL + BASE_TOP) / 2, z))
  const lotus = (scale, y, z) => budGeometry().scale(scale, scale, scale * 0.7).translate(0, y, z)
  gold.push(lotus(0.34, CEIL + 0.3 + HEADER.peak + 0.02, frontZ + 0.12), lotus(0.5, 0.45, frontZ + 0.06))
  for (const g of gold) g.deleteAttribute('uv')

  const header = headerGeometry().translate(0, CEIL + 0.3, frontZ + 0.08)
  const wood = [box(W - 0.02, 0.74, D - 0.04, 0, 0.47, 0), box(W + 0.16, 0.28, D + 0.12, 0, CEIL + 0.22, 0), header]

  const led = [
    box(W + 0.14, 0.018, 0.018, 0, BASE_TOP + 0.012, frontZ + 0.055),
    box(W + 0.14, 0.018, 0.018, 0, CEIL + 0.005, frontZ + 0.055),
    box(W + 0.18, 0.018, 0.018, 0, 0.105, frontZ + 0.085),
    box(W + 0.34, 0.018, 0.018, 0, CEIL + 0.345, frontZ + 0.135),
  ]
  for (const x of LAMPS) led.push(new THREE.CircleGeometry(0.075, 20).rotateX(Math.PI / 2).translate(x, CEIL - 0.012, 0).toNonIndexed())
  for (const g of led) g.deleteAttribute('uv')

  // the pool each lamp throws down the back wall, its halo on the ceiling, and
  // a wash over the velvet
  const glows = []
  for (const x of LAMPS) {
    glows.push(glowPlane(1.5, 2.1, x, CEIL - 0.85, -D / 2 + 0.035))
    glows.push(new THREE.PlaneGeometry(0.75, 0.75).rotateX(Math.PI / 2).translate(x, CEIL - 0.008, 0).toNonIndexed())
  }
  glows.push(new THREE.PlaneGeometry(W - 0.2, D - 0.2).rotateX(-Math.PI / 2).translate(0, VELVET_TOP + 0.004, 0).toNonIndexed())

  const glass = [new THREE.PlaneGeometry(W, CEIL - BASE_TOP).translate(0, (CEIL + BASE_TOP) / 2, D / 2).toNonIndexed()]
  for (const s of [-1, 1]) glass.push(new THREE.PlaneGeometry(D, CEIL - BASE_TOP).rotateY((s * Math.PI) / 2).translate((s * W) / 2, (CEIL + BASE_TOP) / 2, 0).toNonIndexed())

  return {
    gold: mergeGeometries(gold),
    wood: mergeGeometries(wood),
    led: mergeGeometries(led),
    glows: mergeGeometries(glows),
    glass: mergeGeometries(glass),
    target: new THREE.BoxGeometry(W + 0.16, CEIL + 0.42, D + 0.16).translate(0, (CEIL + 0.42) / 2, 0),
    velvet: new THREE.BoxGeometry(W - 0.1, 0.05, D - 0.1).translate(0, BASE_TOP + 0.025, 0),
    back: new THREE.BoxGeometry(W, CEIL - BASE_TOP, 0.05).translate(0, (CEIL + BASE_TOP) / 2, -D / 2),
    ceiling: new THREE.BoxGeometry(W, 0.02, D).translate(0, CEIL, 0),
    stone: new THREE.PlaneGeometry(2.52, 0.58).translate(0, 0.45, frontZ + 0.012),
    baseVine: new THREE.PlaneGeometry(2.46, 0.58).translate(0, 0.45, frontZ + 0.02),
    headerVine: new THREE.PlaneGeometry(1.1, 0.16).translate(0, CEIL + 0.42, frontZ + 0.175),
  }
}

// What the glass reflects: a soft warm gradient. Being this metallic, it would
// otherwise mirror the scene's studio environment, whose hard shapes show as
// bands across the case.
function glassReflection() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 32 })
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 32)
  g.addColorStop(0, '#fff1d6')
  g.addColorStop(0.5, '#a88a62')
  g.addColorStop(1, '#5c4630')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 32)
  const texture = new THREE.CanvasTexture(canvas)
  texture.mapping = THREE.EquirectangularReflectionMapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Each instrument is shown at its own proportions, as large as fits the same box in
// every case, so the pair matches; it stands a little to the inner side, and its
// plaque on the velvet to the outer side (the cases mirror each other).
const FIT = { w: 2.2, h: 1.78, shift: 0.28, plaque: 1.15 }

function Showcase({ phi, r, y, scale, yaw, art, map, parts, m, interactive, onSelect }) {
  const { ta, en, artifact } = PLAQUES[art]
  const plaque = useMemo(() => plaqueTexture(ta, en), [ta, en])
  const aspect = map.userData.aspect
  const width = Math.min(FIT.w, FIT.h * aspect)
  const height = width / aspect
  // local −x is the visitor's left: the outer side of a case on the left (phi > 0)
  const outer = phi > 0 ? -1 : 1
  const x = -outer * FIT.shift
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const track = (e) => {
    const inView = !behindBalcony(e)
    if (inView) e.stopPropagation()
    setHovered(inView)
  }
  return (
    <group position={polar(phi, r, y)} rotation-y={yaw ?? -phi} scale={scale}>
      <group>
        <mesh geometry={parts.gold} material={m.gold} />
        <mesh geometry={parts.wood} material={m.wood} />
        <mesh geometry={parts.stone} material={m.stone} />
        <mesh geometry={parts.baseVine} material={m.vine} />
        <mesh geometry={parts.headerVine} material={m.vine} />
        <mesh geometry={parts.velvet} material={m.velvet} />
        <mesh geometry={parts.back} material={m.back} />
        <mesh geometry={parts.ceiling} material={m.ceiling} />
        <mesh geometry={parts.led} material={m.led} />
        <mesh geometry={parts.glows} material={m.glow} />
        {/* the instrument, at its own proportions */}
        <mesh position={[x, VELVET_TOP + height / 2, -0.08]} scale={[width, height, 1]} renderOrder={1}>
          <planeGeometry />
          <meshStandardMaterial map={map} transparent alphaTest={0.5} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.42} roughness={0.45} metalness={0.2} />
        </mesh>
        {/* the plaque, propped up on the velvet beside it */}
        <mesh position={[outer * FIT.plaque, VELVET_TOP + 0.17, 0.32]} rotation-x={-0.32}>
          <boxGeometry args={[0.8, 0.46, 0.018]} />
          <meshStandardMaterial attach="material-0" {...m.plaqueEdge} />
          <meshStandardMaterial attach="material-1" {...m.plaqueEdge} />
          <meshStandardMaterial attach="material-2" {...m.plaqueEdge} />
          <meshStandardMaterial attach="material-3" {...m.plaqueEdge} />
          <meshStandardMaterial attach="material-4" map={plaque} roughness={0.35} metalness={0.25} emissive="#ffffff" emissiveMap={plaque} emissiveIntensity={0.4} />
          <meshStandardMaterial attach="material-5" {...m.plaqueEdge} />
        </mesh>
        <mesh geometry={parts.glass} material={active ? m.glassLit : m.glass} renderOrder={2} />
        {/* the whole case answers the pointer; a click only counts if it wasn't a drag */}
        <mesh
          geometry={parts.target}
          visible={false}
          onPointerOver={track}
          onPointerMove={track}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => {
            if (behindBalcony(e)) return
            e.stopPropagation()
            if (!interactive || e.delta > 6) return
            setHovered(false)
            playSFX('click')
            onSelect(artifact)
          }}
        />
      </group>
      {/* warm light spilling onto the floor in front */}
      <mesh position={[0, 0.012, D / 2 + 0.9]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W + 1.4, 2]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.72, 0.28]} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

// An instrument shown without a glass case, at its own proportions and as large as fits
// the same box for both, so the pair matches. `display` 'niche': standing on a cream
// marble plinth on the floor, its plaque on the plinth's front; 'shelf': on an alcove's
// shelf (its top at `y`), its plaque on the shelf's front edge below it. Hovering
// brightens it; clicking opens it, as the cases do. Local frame: +z towards the room.
const PLINTH = { w: 1.7, h: 0.7, d: 0.55 }
const FITS = { niche: { w: 1.85, h: 2.3 }, shelf: { w: 2.45, h: 1.45 } }
const SHELF_DEPTH = 0.58 // geometry.js ALCOVE.depth: the group stands mid-shelf

function InstrumentDisplay({ display, phi, r, y = 0, art, map, m, interactive, onSelect }) {
  const { ta, en, artifact } = PLAQUES[art]
  const plaque = useMemo(() => plaqueTexture(ta, en), [ta, en])
  const fit = FITS[display]
  const aspect = map.userData.aspect
  const width = Math.min(fit.w, fit.h * aspect)
  const height = width / aspect
  const onPlinth = display === 'niche'
  const base = onPlinth ? PLINTH.h : 0
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  return (
    <group position={polar(phi, r, y)} rotation-y={-phi}>
      {onPlinth && (
        <>
          <mesh position-y={PLINTH.h / 2} material={m.marble}>
            <boxGeometry args={[PLINTH.w, PLINTH.h, PLINTH.d]} />
          </mesh>
          {/* gold edges round its top and foot */}
          {[PLINTH.h - 0.015, 0.03].map((h) => (
            <mesh key={h} position-y={h} material={m.gold}>
              <boxGeometry args={[PLINTH.w + 0.02, 0.03, PLINTH.d + 0.02]} />
            </mesh>
          ))}
        </>
      )}
      {/* stood on its plinth or shelf: lowered by the clear margin under the object in
          its picture, and a centimetre into the surface, so it never floats */}
      <mesh position={[0, base + height / 2 - height * (map.userData.bottomGap ?? 0) - 0.01, -0.05]} scale={[width, height, 1]} renderOrder={1}>
        <planeGeometry />
        <meshStandardMaterial map={map} transparent alphaTest={0.5} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={map} emissiveIntensity={active ? 0.75 : 0.5} roughness={0.45} metalness={0.2} />
      </mesh>
      {/* the plaque: on the plinth's front, or hung on the shelf's front edge */}
      {onPlinth ? (
        <mesh position={[0, PLINTH.h * 0.5, PLINTH.d / 2 + 0.006]}>
          <planeGeometry args={[0.62, 0.36]} />
          <meshStandardMaterial map={plaque} roughness={0.35} metalness={0.25} emissive="#ffffff" emissiveMap={plaque} emissiveIntensity={0.45} />
        </mesh>
      ) : (
        <mesh position={[0, -0.17, SHELF_DEPTH / 2 + 0.02]}>
          <planeGeometry args={[0.5, 0.29]} />
          <meshStandardMaterial map={plaque} roughness={0.35} metalness={0.25} emissive="#ffffff" emissiveMap={plaque} emissiveIntensity={0.5} />
        </mesh>
      )}
      {/* the light on the instrument (and, on the floor, in front of it) */}
      <mesh position={[0, base + height * 0.6, -0.1]} raycast={() => null}>
        <planeGeometry args={[width * 1.8, height * 1.5]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.75, 0.4]} transparent opacity={active ? 0.32 : 0.18} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {onPlinth && (
        <mesh position={[0, 0.012, PLINTH.d / 2 + 0.6]} rotation-x={-Math.PI / 2} raycast={() => null}>
          <planeGeometry args={[2.4, 1.4]} />
          <meshBasicMaterial map={glowTexture()} color={[1, 0.72, 0.32]} transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* it answers the pointer; a click only counts if it wasn't a drag */}
      <mesh
        position={[0, (base + height) / 2, 0]}
        visible={false}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (!interactive || e.delta > 6) return
          setHovered(false)
          playSFX('click')
          onSelect(artifact)
        }}
      >
        <boxGeometry args={[Math.max(onPlinth ? PLINTH.w : 0, width), base + height, onPlinth ? PLINTH.d : SHELF_DEPTH]} />
      </mesh>
    </group>
  )
}

// `yazhImage` and `veenaImage`: the shared photos, shot on a plain studio
// backdrop, which is cut away here. They keep their mipmaps: such fine detail,
// drawn this small, sparkles without them.
function GlassShowcases({ yazhImage, veenaImage, interactive, onSelect }) {
  const maps = useMemo(() => ({ yazh: cutoutTexture(yazhImage), veena: cutoutTexture(veenaImage) }), [yazhImage, veenaImage])
  useEffect(
    () => () => {
      maps.yazh.dispose()
      maps.veena.dispose()
    },
    [maps],
  )
  const parts = useMemo(() => buildCase(), [])
  const m = useMemo(() => {
    const walnut = woodPanelTexture(1)
    const vine = vineScrollTexture()
    const glass = new THREE.MeshStandardMaterial({ color: '#fff4dc', transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.9, envMap: glassReflection(), envMapIntensity: 0.55, depthWrite: false, side: THREE.DoubleSide })
    const glassLit = glass.clone()
    glassLit.emissive.set('#ffe066')
    glassLit.emissiveIntensity = 0.2
    return {
      gold: new THREE.MeshStandardMaterial({ color: '#e0b050', metalness: 0.9, roughness: 0.28, emissive: '#9a6a1c', emissiveIntensity: 0.75 }),
      wood: new THREE.MeshStandardMaterial({ map: walnut, color: '#e6c8a8', roughness: 0.42, emissive: '#a87440', emissiveMap: walnut, emissiveIntensity: 1 }),
      stone: new THREE.MeshStandardMaterial({ color: '#b0935f', roughness: 0.8, emissive: '#6e5228', emissiveIntensity: 0.7 }),
      vine: new THREE.MeshStandardMaterial({ map: vine, transparent: true, alphaTest: 0.25, depthWrite: false, metalness: 0.35, roughness: 0.4, emissive: '#ffffff', emissiveMap: vine, emissiveIntensity: 0.5 }),
      velvet: new THREE.MeshStandardMaterial({ color: '#9c0f1e', roughness: 0.95, emissive: '#4a040c', emissiveIntensity: 0.9 }),
      back: new THREE.MeshStandardMaterial({ color: '#8c6a45', roughness: 0.6, emissive: '#4e351c', emissiveIntensity: 0.75 }),
      ceiling: new THREE.MeshStandardMaterial({ color: '#7a5a30', roughness: 0.5, emissive: '#6a4a20', emissiveIntensity: 0.7 }),
      led: new THREE.MeshBasicMaterial({ color: LED, toneMapped: false, side: THREE.DoubleSide }),
      glow: new THREE.MeshBasicMaterial({ map: glowTexture(), color: [1, 0.72, 0.34], transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
      glass,
      glassLit,
      plaqueEdge: { color: '#c9973f', metalness: 0.9, roughness: 0.3 },
      marble: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(0.6), color: '#f6ead6', roughness: 0.25, emissive: '#fff1dc', emissiveIntensity: 0.3 }),
    }
  }, [])
  return (
    <Frozen>
      {SHOWCASES.map(({ id, display, ...rest }) =>
        display === 'niche' || display === 'shelf' ? (
          <InstrumentDisplay key={id} display={display} {...rest} map={maps[rest.art]} m={m} interactive={interactive} onSelect={onSelect} />
        ) : (
          <Showcase key={id} {...rest} map={maps[rest.art]} parts={parts} m={m} interactive={interactive} onSelect={onSelect} />
        ),
      )}
    </Frozen>
  )
}

export default memo(GlassShowcases)

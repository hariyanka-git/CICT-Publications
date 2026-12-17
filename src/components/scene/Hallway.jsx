import { memo, useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import Frozen from './Frozen'
import KuthuVilakku from './KuthuVilakku'
import { HallDoor, HallShrine } from './HallDoor'
import { ROOMS, PLACES } from '../../data/rooms'
import { ARCH_TOP, BAY_Z, DOORS, END_ROOM, HALL, HALL_LAMPS, HALL_PEDESTALS, HALL_PEDESTAL_H, SIDE_DOOR_Z } from './geometry'
import { creamMarbleTexture, glowTexture, labelTexture } from './textures'
import { DOOR_OPENING, HALL_ART, HALL_SIZE, SHRINE_OPENING, ceilingCrimsonTexture, reliefTexture, useDoorMaps } from './hallArt'
import { useImageTexture } from './rooms/useImageTexture'

// The Hall of Knowledge (அறிவுக் கூடம்), after the user's design
// (public/ui/hall-design/reference.png) and pieces (scripts/build-hall-design.mjs): a
// long corridor of cream marble out of the Main Atrium. Four doorways down each side,
// each the user's pointed archway with walnut doors and a walnut signboard over it;
// between them crimson pilasters edged in gold, a narrow niche with a heritage mural
// under a crimson lamp hood, a carved cream relief higher up, and brass lamps on cream
// pedestals either side of each door. Overhead, a crimson coffer down the middle with a
// line of glowing gold lotuses, framed in gold over cream soffits with downlights;
// underfoot, polished marble with crimson and gold borders, the lotus medallion in front
// of each pair of doors and gold kolam knots between. At the far end, the user's lotus
// shrine: the way into Achievements. The palette is the CICT heritage one.

const W = HALL.halfWidth
const H = HALL.height
const LENGTH = HALL.z1 - HALL.z0
const MID_Z = (HALL.z0 + HALL.z1) / 2
const doorsOn = (side) => (side < 0 ? SIDE_DOOR_Z.left : SIDE_DOOR_Z.right)
const OPEN_HALF = DOOR_OPENING.half
const OPEN_H = DOOR_OPENING.h
const CREAM_TILE = 4 // metres per tile of the cream marble
// the piers between the doorways (and before the first and after the last), where the
// niches, pilasters and reliefs stand
const PIERS = [HALL.z0 + 7, ...BAY_Z.slice(0, -1).map((z, i) => (z + BAY_Z[i + 1]) / 2), (BAY_Z[BAY_Z.length - 1] + HALL.z1) / 2]

// z-ranges of solid wall between the door openings on a side wall
function wallRuns(side) {
  const runs = []
  let z = HALL.z0
  for (const dz of doorsOn(side)) {
    runs.push([z, dz - OPEN_HALF])
    z = dz + OPEN_HALF
  }
  runs.push([z, HALL.z1])
  return runs
}

function useMaterials() {
  return useMemo(
    () => ({
      cream: new THREE.MeshStandardMaterial({ map: creamMarbleTexture(1, 1), color: '#fbf1e2', roughness: 0.35, emissive: '#fff1dc', emissiveIntensity: 0.2 }),
      creamPlain: new THREE.MeshStandardMaterial({ color: '#f6ead6', roughness: 0.4, emissive: '#fff1dc', emissiveIntensity: 0.3 }),
      crimson: new THREE.MeshStandardMaterial({ color: '#6e141a', roughness: 0.3, metalness: 0.1, emissive: '#3a0a0c', emissiveIntensity: 0.6 }),
      gold: new THREE.MeshStandardMaterial({ color: '#ecc46a', metalness: 0.85, roughness: 0.25, emissive: '#a87420', emissiveIntensity: 0.9 }),
      led: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.86, 0.58), toneMapped: false }),
    }),
    [],
  )
}

// A wall panel from `s0` to `s1` along the wall (in the direction of the plane's own
// x) and `y0` to `y1` up it, its UVs in metres over the cream marble's tile.
function Panel({ position, rotationY, s0, s1, y0, y1, material }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(s1 - s0, y1 - y0)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ((s0 + s1) / 2 + pos.getX(i)) / CREAM_TILE, ((y0 + y1) / 2 + pos.getY(i)) / CREAM_TILE)
    return g
  }, [s0, s1, y0, y1])
  return <mesh position={position} rotation-y={rotationY} geometry={geometry} material={material} />
}

// a box along a side wall, `d` out from it, from z a to b and y0 to y1
const wallBox = (side, a, b, y0, y1, d, out = 0) => new THREE.BoxGeometry(d, y1 - y0, b - a).translate(side * (W - out - d / 2), (y0 + y1) / 2, (a + b) / 2).toNonIndexed()

function SideWall({ side, m }) {
  const x = side * W
  // the plane's x runs towards −z on the −x wall and +z on the +x wall
  const dir = side < 0 ? -1 : 1
  const rotationY = (-side * Math.PI) / 2
  const stretch = (zA, zB, y0, y1) => {
    const s = [dir * zA, dir * zB].sort((p, q) => p - q)
    return <Panel key={`${zA}-${y0}`} position={[x, (y0 + y1) / 2, (zA + zB) / 2]} rotationY={rotationY} s0={s[0]} s1={s[1]} y0={y0} y1={y1} material={m.cream} />
  }
  const parts = useMemo(() => {
    const runs = wallRuns(side)
    return {
      // a crimson skirting with a gold line along its top, stopping at each door
      skirting: mergeGeometries(runs.map(([a, b]) => wallBox(side, a, b, 0, 0.2, 0.04))),
      skirtingGold: mergeGeometries(runs.map(([a, b]) => wallBox(side, a, b, 0.2, 0.23, 0.05))),
      // a cream cornice under the soffit, a gold line along its foot, a light along its top
      cornice: wallBox(side, HALL.z0, HALL.z1, H - 0.5, H - 0.12, 0.08),
      corniceGold: wallBox(side, HALL.z0, HALL.z1, H - 0.53, H - 0.5, 0.09),
      corniceLed: wallBox(side, HALL.z0, HALL.z1, H - 0.12, H - 0.06, 0.1),
    }
  }, [side])
  return (
    <group>
      {wallRuns(side).map(([a, b]) => stretch(a, b, 0, H))}
      {doorsOn(side).map((z) => stretch(z - OPEN_HALF, z + OPEN_HALF, OPEN_H, H))}
      <mesh geometry={parts.skirting} material={m.crimson} />
      <mesh geometry={parts.skirtingGold} material={m.gold} />
      <mesh geometry={parts.cornice} material={m.creamPlain} />
      <mesh geometry={parts.corniceGold} material={m.gold} />
      <mesh geometry={parts.corniceLed} material={m.led} />
    </group>
  )
}

/* ---------- the piers: pilasters, niches, reliefs ---------- */

// On each pier, on both walls: two crimson pilasters edged in gold, between them a
// narrow arched niche of cream marble with a heritage mural (the gopuram and Nataraja
// panels, alternating) under a crimson lamp hood with its glow, a crimson plaque with a
// gold lotus below, and a carved cream relief panel higher up.
const PILASTER = { half: 1.25, w: 0.42, d: 0.14 }
const NICHE = { w: 1.25, y0: 1.15, y1: 4.75, depth: 0.12 }
const RELIEF = { w: 2.0, y0: 5.4, y1: 7.5 }

function nicheGeometry() {
  const half = NICHE.w / 2 + 0.16
  const top = NICHE.y1 - NICHE.y0
  const outer = new THREE.Shape()
  outer.moveTo(-half, 0)
  outer.lineTo(half, 0)
  outer.lineTo(half, top - half)
  outer.absarc(0, top - half, half, 0, Math.PI, false)
  outer.lineTo(-half, 0)
  const h = NICHE.w / 2
  const hole = new THREE.Path()
  hole.moveTo(-h, 0.12)
  hole.lineTo(-h, top - half)
  hole.absarc(0, top - half, h, Math.PI, 0, true)
  hole.lineTo(h, 0.12)
  hole.lineTo(-h, 0.12)
  outer.holes.push(hole)
  return new THREE.ExtrudeGeometry(outer, { depth: NICHE.depth, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 24 })
}

function Piers({ m }) {
  const gopuram = useImageTexture(HALL_ART.muralGopuram)
  const nataraja = useImageTexture(HALL_ART.muralNataraja)
  const lotus = useImageTexture(HALL_ART.lotus)
  const parts = useMemo(() => {
    const pil = []
    const edges = []
    for (const side of [-1, 1])
      for (const z of PIERS)
        for (const s of [-1, 1]) {
          const zc = z + s * PILASTER.half
          pil.push(wallBox(side, zc - PILASTER.w / 2, zc + PILASTER.w / 2, 0.23, H - 0.53, PILASTER.d))
          for (const e of [-1, 1]) edges.push(wallBox(side, zc + e * (PILASTER.w / 2) - 0.015, zc + e * (PILASTER.w / 2) + 0.015, 0.23, H - 0.53, PILASTER.d + 0.012))
        }
    return { pilasters: mergeGeometries(pil), edges: mergeGeometries(edges), niche: nicheGeometry() }
  }, [])
  const relief = useMemo(() => {
    const t = reliefTexture().clone()
    t.repeat.set(RELIEF.w / 0.6, (RELIEF.y1 - RELIEF.y0) / 0.6)
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#fff1dc', emissiveMap: t, emissiveIntensity: 0.3 })
  }, [])
  const murals = [
    [gopuram, HALL_SIZE.muralGopuram],
    [nataraja, HALL_SIZE.muralNataraja],
  ]
  return (
    <group>
      <mesh geometry={parts.pilasters} material={m.crimson} />
      <mesh geometry={parts.edges} material={m.gold} />
      {[-1, 1].flatMap((side) =>
        PIERS.map((z, i) => {
          const [map, size] = murals[(i + (side > 0 ? 0 : 1)) % 2]
          const mh = (NICHE.y1 - NICHE.y0) * 0.86
          const mw = Math.min(NICHE.w * 0.9, (mh * size[0]) / size[1])
          return (
            // facing into the corridor: local +z towards the middle
            <group key={`${side}-${z}`} position={[side * (W - 0.005), 0, z]} rotation-y={-side * (Math.PI / 2)}>
              <mesh position={[0, (NICHE.y0 + NICHE.y1) / 2, 0.004]}>
                <planeGeometry args={[NICHE.w, NICHE.y1 - NICHE.y0]} />
                <meshStandardMaterial color="#ead7b7" roughness={0.6} emissive="#ffe6bf" emissiveIntensity={0.35} />
              </mesh>
              <mesh geometry={parts.niche} material={m.creamPlain} position-y={NICHE.y0} />
              {map && (
                <mesh position={[0, NICHE.y0 + 0.12 + mh / 2, 0.02]}>
                  <planeGeometry args={[mw, (mw * size[1]) / size[0]]} />
                  <meshBasicMaterial map={map} transparent alphaTest={0.4} toneMapped={false} />
                </mesh>
              )}
              {/* the lamp hood over the niche, and the warm light it throws down */}
              <mesh position={[0, NICHE.y1 + 0.18, 0.2]} material={m.crimson}>
                <boxGeometry args={[NICHE.w + 0.5, 0.26, 0.4]} />
              </mesh>
              <mesh position={[0, NICHE.y1 + 0.05, 0.41]} material={m.gold}>
                <boxGeometry args={[NICHE.w + 0.52, 0.04, 0.02]} />
              </mesh>
              <mesh position={[0, NICHE.y1 - 0.6, 0.06]} raycast={() => null}>
                <planeGeometry args={[NICHE.w * 1.8, 1.8]} />
                <meshBasicMaterial map={glowTexture()} color={[1, 0.74, 0.4]} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
              </mesh>
              {/* the crimson plaque with its gold lotus, under the niche */}
              <mesh position={[0, NICHE.y0 - 0.42, 0.03]} material={m.crimson}>
                <boxGeometry args={[0.62, 0.62, 0.04]} />
              </mesh>
              <mesh position={[0, NICHE.y0 - 0.42, 0.052]} material={m.gold}>
                <ringGeometry args={[0.27, 0.29, 4, 1, Math.PI / 4]} />
              </mesh>
              {lotus && (
                <mesh position={[0, NICHE.y0 - 0.42, 0.056]}>
                  <planeGeometry args={[0.46, (0.46 * HALL_SIZE.lotus[1]) / HALL_SIZE.lotus[0]]} />
                  <meshBasicMaterial map={lotus} transparent alphaTest={0.25} toneMapped={false} />
                </mesh>
              )}
              {/* the carved relief higher up, framed in gold */}
              <mesh position={[0, (RELIEF.y0 + RELIEF.y1) / 2, 0.02]} material={relief}>
                <planeGeometry args={[RELIEF.w, RELIEF.y1 - RELIEF.y0]} />
              </mesh>
              <mesh position={[0, (RELIEF.y0 + RELIEF.y1) / 2, 0.012]} material={m.gold}>
                <boxGeometry args={[RELIEF.w + 0.08, RELIEF.y1 - RELIEF.y0 + 0.08, 0.015]} />
              </mesh>
            </group>
          )
        }),
      )}
    </group>
  )
}

/* ---------- floor ---------- */

// Polished cream marble with a crimson band between gold lines along each side; the
// user's lotus medallion in front of each pair of doors, and gold kolam knots between.
const MEDALLION_R = 2.2
const KNOTS = [HALL.z0 + 5, ...PIERS.slice(1)]

function Floor({ m }) {
  const marble = useMemo(() => creamMarbleTexture(2.2, 18), [])
  const medallion = useImageTexture(HALL_ART.medallion)
  const knot = useImageTexture(HALL_ART.knot)
  const borders = useMemo(() => {
    const strip = (x, w) => new THREE.PlaneGeometry(w, LENGTH).rotateX(-Math.PI / 2).translate(x, 0.004, MID_Z).toNonIndexed()
    const crimson = []
    const gold = []
    for (const s of [-1, 1]) {
      const x = s * (W - 0.75)
      crimson.push(strip(x, 0.24))
      gold.push(strip(x - 0.16, 0.035), strip(x + 0.16, 0.035))
    }
    return { crimson: mergeGeometries(crimson), gold: mergeGeometries(gold) }
  }, [])
  const knotH = (1.4 * HALL_SIZE.knot[1]) / HALL_SIZE.knot[0]
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID_Z]}>
        <planeGeometry args={[W * 2, LENGTH]} />
        <meshStandardMaterial map={marble} color="#fff7ec" roughness={0.16} metalness={0.05} envMapIntensity={1.1} emissive="#fff1dc" emissiveIntensity={0.1} />
      </mesh>
      <mesh geometry={borders.crimson} material={m.crimson} />
      <mesh geometry={borders.gold} material={m.gold} />
      {/* mounted once their pictures have loaded (a map added to a compiled material shows nothing) */}
      {medallion &&
        BAY_Z.map((z) => (
          // the picture's top (its lotus scroll) towards the far end
          <mesh key={z} rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, 0.006, z]} renderOrder={1}>
            <circleGeometry args={[MEDALLION_R, 96]} />
            <meshStandardMaterial map={medallion} transparent roughness={0.18} metalness={0.05} emissive="#ffffff" emissiveMap={medallion} emissiveIntensity={0.3} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        ))}
      {knot &&
        KNOTS.map((z) => (
          <mesh key={z} rotation={[-Math.PI / 2, 0, Math.PI]} position={[0, 0.008, z]} renderOrder={1}>
            <planeGeometry args={[1.4, knotH]} />
            <meshStandardMaterial map={knot} transparent alphaTest={0.3} metalness={0.6} roughness={0.3} emissive="#ffffff" emissiveMap={knot} emissiveIntensity={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        ))}
    </group>
  )
}

/* ---------- ceiling ---------- */

// After the user's ceiling picture: down the middle a crimson coffer, a step higher,
// with a line of glowing gold lotuses (the picture's own) and a spotlight between each;
// its edges framed in stepped gold mouldings over a cream riser lit along its foot; and
// either side cream soffits with a row of downlights.
const COFFER = { half: 2.4, rise: 0.55 }
const LOTUS_Z = Array.from({ length: Math.floor((LENGTH - 4) / 6.5) + 1 }, (_, i) => HALL.z0 + 4 + i * 6.5)
const SPOT_Z = LOTUS_Z.slice(0, -1).map((z) => z + 3.25)
const DOWN_Z = Array.from({ length: Math.floor((LENGTH - 2) / 2.6) + 1 }, (_, i) => HALL.z0 + 1.6 + i * 2.6)

function Ceiling({ m }) {
  const lotus = useImageTexture(HALL_ART.lotus)
  const parts = useMemo(() => {
    const along = (x, y, w, h, d = LENGTH) => new THREE.BoxGeometry(w, h, d).translate(x, y, MID_Z).toNonIndexed()
    const top = H + COFFER.rise
    const downs = [-1, 1].flatMap((s) => DOWN_Z.map((z) => [s * (W - 1.0), z]))
    return {
      soffit: mergeGeometries([-1, 1].map((s) => new THREE.PlaneGeometry(W - COFFER.half, LENGTH).rotateX(Math.PI / 2).translate(s * (W + COFFER.half) / 2, H, MID_Z).toNonIndexed())),
      riser: mergeGeometries([-1, 1].map((s) => new THREE.PlaneGeometry(LENGTH, COFFER.rise).rotateY(-s * (Math.PI / 2)).translate(s * COFFER.half, H + COFFER.rise / 2, MID_Z).toNonIndexed())),
      leds: mergeGeometries([-1, 1].map((s) => along(s * (COFFER.half - 0.03), H + 0.04, 0.03, 0.05))),
      // the stepped gold mouldings round the coffer's edges
      gold: mergeGeometries([-1, 1].flatMap((s) => [along(s * (COFFER.half + 0.05), H - 0.04, 0.12, 0.08), along(s * (COFFER.half - 0.06), top - 0.05, 0.12, 0.1), along(s * (COFFER.half - 0.3), top - 0.02, 0.05, 0.04)])),
      coffer: new THREE.PlaneGeometry(COFFER.half * 2, LENGTH).rotateX(Math.PI / 2).translate(0, top, MID_Z),
      spots: mergeGeometries([...SPOT_Z.map((z) => [0, z, top]), ...downs.map(([x, z]) => [x, z, H])].map(([x, z, y]) => new THREE.CircleGeometry(0.1, 20).rotateX(Math.PI / 2).translate(x, y - 0.005, z))),
      halos: mergeGeometries([...SPOT_Z.map((z) => [0, z, top]), ...downs.map(([x, z]) => [x, z, H])].map(([x, z, y]) => new THREE.PlaneGeometry(0.8, 0.8).rotateX(Math.PI / 2).translate(x, y - 0.01, z))),
    }
  }, [])
  const crimson = useMemo(() => {
    const t = ceilingCrimsonTexture().clone()
    t.needsUpdate = true
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35 })
  }, [])
  const lotusW = 2.5
  return (
    <group>
      <mesh geometry={parts.soffit} material={m.creamPlain} />
      <mesh geometry={parts.riser} material={m.creamPlain} />
      <mesh geometry={parts.leds} material={m.led} />
      <mesh geometry={parts.gold} material={m.gold} />
      <mesh geometry={parts.coffer} material={crimson} />
      <mesh geometry={parts.spots}>
        <meshBasicMaterial color="#fffaf0" toneMapped={false} />
      </mesh>
      <mesh geometry={parts.halos} raycast={() => null}>
        <meshBasicMaterial map={glowTexture()} color={[1, 0.82, 0.55]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {lotus &&
        LOTUS_Z.map((z) => (
          // facing down, the lotus's top towards the far end
          <group key={z} position={[0, H + COFFER.rise - 0.01, z]}>
            <mesh rotation-x={Math.PI / 2}>
              <planeGeometry args={[lotusW, (lotusW * HALL_SIZE.lotus[1]) / HALL_SIZE.lotus[0]]} />
              <meshBasicMaterial map={lotus} transparent alphaTest={0.05} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-y={-0.005}>
              <planeGeometry args={[lotusW * 1.4, lotusW * 1.1]} />
              <meshBasicMaterial map={glowTexture()} color={[1, 0.72, 0.38]} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        ))}
    </group>
  )
}

/* ---------- the ends ---------- */

// The wall at the far end, round the shrine's opening (facing −z).
function EndWall({ m }) {
  const { x0, x1, y1 } = SHRINE_OPENING
  const pieces = [
    [-W, x0 - 0.05, 0, H],
    [x1 + 0.05, W, 0, H],
    [x0 - 0.05, x1 + 0.05, y1 + 0.05, H],
  ]
  return (
    <group position-z={HALL.z1}>
      {pieces.map(([a, b, y0, ya]) => (
        <Panel key={`${a}-${y0}`} position={[(a + b) / 2, (y0 + ya) / 2, 0]} rotationY={Math.PI} s0={-b} s1={-a} y0={y0} y1={ya} material={m.cream} />
      ))}
    </group>
  )
}

// The inner archway just behind the atrium's arch, in crimson edged in gold; this side
// points back to the atrium.
function Archway({ m }) {
  const toAtrium = useMemo(() => labelTexture(`← ${PLACES.atrium.en}`, PLACES.atrium.ta), [])
  const z = HALL.z0 + 0.4
  return (
    <group position-z={z}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (W - 0.25), ARCH_TOP / 2, 0]} material={m.crimson}>
            <boxGeometry args={[0.5, ARCH_TOP, 0.8]} />
          </mesh>
          <mesh position={[s * (W - 0.5), ARCH_TOP / 2, 0]} material={m.gold}>
            <boxGeometry args={[0.03, ARCH_TOP, 0.82]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, ARCH_TOP + 0.15, 0]} material={m.crimson}>
        <boxGeometry args={[W * 2, 0.3, 0.8]} />
      </mesh>
      <mesh position={[0, ARCH_TOP - 0.6, 0.42]}>
        <planeGeometry args={[3.4, 0.85]} />
        <meshBasicMaterial map={toAtrium} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

// The warm pools each lamp throws: on the wall behind, and on the floor.
const LAMP_GLOWS = HALL_PEDESTALS.flatMap(([x, z]) => [
  [Math.sign(x) * (W - 0.015), 1.75, z, 2.6, Math.PI / 2],
  [x, 0.012, z, 2.6, 'floor'],
])

// The cream marble pedestals the lamps stand on, with a gold foot and a gold cap.
function Pedestals({ m }) {
  const parts = useMemo(() => {
    const at = (w, h, d, y) => mergeGeometries(HALL_PEDESTALS.map(([x, z]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed()))
    return { body: at(0.6, HALL_PEDESTAL_H, 0.7, HALL_PEDESTAL_H / 2), foot: at(0.66, 0.08, 0.76, 0.04), cap: at(0.64, 0.035, 0.74, HALL_PEDESTAL_H - 0.015) }
  }, [])
  return (
    <group>
      <mesh geometry={parts.body} material={m.creamPlain} />
      <mesh geometry={parts.foot} material={m.gold} />
      <mesh geometry={parts.cap} material={m.gold} />
    </group>
  )
}

// the doors' pictures, loaded once for all of them
const DOOR_MAPS = [HALL_ART.doorFrame, HALL_ART.doorLeft, HALL_ART.doorRight]
const SHRINE_MAPS = [HALL_ART.shrineFrame, HALL_ART.shrineInner]

// `shown` lists rooms currently built; their doorways drop the dark backing.
function Hallway({ openDoor, highlight, interactive, shown = [], onSelect }) {
  const m = useMaterials()
  const doorMaps = useDoorMaps(DOOR_MAPS)
  const shrineMaps = useDoorMaps(SHRINE_MAPS)
  return (
    <group>
      <Frozen>
        <Floor m={m} />
        <SideWall side={-1} m={m} />
        <SideWall side={1} m={m} />
        <EndWall m={m} />
        <Ceiling m={m} />
        <Piers m={m} />
        <Archway m={m} />
        <Pedestals m={m} />
        <KuthuVilakku lamps={HALL_LAMPS} glows={LAMP_GLOWS} />
      </Frozen>
      {ROOMS.map((room) => {
        const Door = room.id === END_ROOM ? HallShrine : HallDoor
        return (
          <Door
            key={room.id}
            id={room.id}
            room={room}
            frame={DOORS[room.id]}
            open={openDoor === room.id}
            highlight={highlight === room.id}
            interactive={interactive}
            backed={!shown.includes(room.id)}
            maps={room.id === END_ROOM ? shrineMaps : doorMaps}
            onSelect={onSelect}
          />
        )
      })}
    </group>
  )
}

export default memo(Hallway)

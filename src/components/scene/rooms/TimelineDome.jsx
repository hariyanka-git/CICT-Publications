import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ROOM, polar } from '../geometry'
import { gridGeometry, plainMarbleTexture } from '../domeKit'
import { budGeometry, petal, petalAt } from '../lotus'
import { flutedWoodTexture, glowTexture, woodPanelTexture } from '../textures'
import { useImageTexture } from './useImageTexture'
import { loadImage } from './timelineArt'

// The Timeline room's ceiling, after public/textures/timeline/dome-plain.png:
// a shallow vaulted dome of veined cream marble (its veining taken from that
// picture) in eight sectors between walnut ribs set with golden lotuses and
// diamonds, a carved lotus medallion at the crown, a fluted walnut drum, and
// two cream tiers stepping down to the flat soffit, each lit by a warm LED
// cove, with recessed downlights around it. All of it is geometry, so it stays
// sharp from the room's stance and from the milestones' close-ups. It adds no
// lights: the room's key light (LightRig) hangs just below it.
//
// Built about the dome's axis (x = 0, z = DOME.cz); heights are in the room's
// frame. Angles phi are as in polar(): 0 towards the back wall.

const DOME = {
  cz: -9.8, // nearer the back wall than the room's middle, so the room's stance sees into it
  soffitR: 4.5, // the opening in the flat ceiling at ROOM.h
  tier1: { y: 6.22, r: 3.9 },
  tier2: { y: 6.42 },
  drumR: 3.45,
  drumTop: 7.1,
  shellR0: 3.4, // where the vault springs from the drum
  rise: 1.25,
  crownR: 1.0, // the medallion's moulding
  ribs: 8,
  lamps: { count: 12, r: 4.76 }, // clear of the gallery wall, 5.15 m behind the axis
}
const LED = '#ffd27d'
const LED_DEEP = '#f5a623'

const SR = (DOME.shellR0 ** 2 + DOME.rise ** 2) / (2 * DOME.rise) // the vault's sphere
const SY = DOME.drumTop + DOME.rise - SR
const THETA_BASE = Math.asin(DOME.shellR0 / SR)
const THETA_TOP = Math.asin((DOME.crownR + 0.02) / SR)
// ribs either side of the back: a sector, not a rib, stands over the title
const RIB_PHIS = Array.from({ length: DOME.ribs }, (_, i) => ((i + 0.5) / DOME.ribs) * Math.PI * 2)
const MARBLE_TILE = { w: 2.2, h: 3.2 } // metres of vault covered by one tile of veining
const DRUM_REPEATS = 5 // tiles of the fluted texture around the drum (21 flutes each)
const DRUM_MID = (DOME.tier2.y + DOME.drumTop) / 2

const shellPoint = (theta, phi, inset = 0) => {
  const r = (SR - inset) * Math.sin(theta)
  return new THREE.Vector3(Math.sin(phi) * r, SY + (SR - inset) * Math.cos(theta), -Math.cos(phi) * r)
}
const shellY = (r) => SY + Math.sqrt(SR ** 2 - r ** 2)
const along = (f) => THETA_TOP + (THETA_BASE - THETA_TOP) * f

/* ---------- placing ornaments ---------- */

// On the vault: +z out of the shell into the room, +y up the meridian.
function onShell(theta, phi, inset, scale) {
  const p = shellPoint(theta, phi, inset)
  const z = new THREE.Vector3(0, SY, 0).sub(p).normalize()
  const y = shellPoint(theta - 0.01, phi, inset).sub(p)
  y.addScaledVector(z, -y.dot(z)).normalize()
  const x = new THREE.Vector3().crossVectors(y, z)
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(p).scale(new THREE.Vector3(scale, scale, scale))
}

// On the drum, facing the axis, upright.
function onDrum(phi, r, y, scale) {
  const p = new THREE.Vector3(...polar(phi, r, y))
  const z = new THREE.Vector3(-p.x, 0, -p.z).normalize()
  const up = new THREE.Vector3(0, 1, 0)
  const x = new THREE.Vector3().crossVectors(up, z)
  return new THREE.Matrix4().makeBasis(x, up, z).setPosition(p).scale(new THREE.Vector3(scale, scale, scale))
}

function Instances({ geometry, material, matrices }) {
  const ref = useRef()
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m))
    ref.current.instanceMatrix.needsUpdate = true
  }, [matrices])
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} raycast={() => null} />
}

/* ---------- geometry ---------- */

function sectorGeometry(phiMid, halfWidth) {
  const rows = 20
  const cols = 18
  return gridGeometry(rows, cols, (i, j) => {
    const theta = THETA_TOP + ((THETA_BASE - THETA_TOP) * i) / rows
    const dphi = (j / cols - 0.5) * 2 * halfWidth
    return [shellPoint(theta, phiMid + dphi), 0.5 + (SR * Math.sin(theta) * dphi) / MARBLE_TILE.w, (SR * (theta - THETA_TOP)) / MARBLE_TILE.h]
  })
}

// the coves' light rising up the marble, strongest at the springing
function washGeometry() {
  const rows = 14
  const g = gridGeometry(rows, 128, (i, j) => [shellPoint(THETA_TOP + ((THETA_BASE - THETA_TOP) * i) / rows, (j / 128) * Math.PI * 2, 0.01), 0, i / rows])
  const v = g.getAttribute('uv')
  const c = new THREE.Color(LED)
  const colours = new Float32Array(v.count * 3)
  for (let k = 0; k < v.count; k++) {
    const f = 0.015 + 0.22 * v.getY(k) ** 5
    colours.set([c.r * f, c.g * f, c.b * f], k * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  return g
}

// A rib's profile across its width (f from −1 to 1): raised rails at the
// edges, a fluted channel between them.
const RIB_SECTION = (() => {
  const channel = 0.8
  const rows = [[-1, 0], [-1, 0.045], [-0.96, 0.06], [-0.86, 0.06], [-channel, 0.032]]
  for (let k = 1; k < 32; k++) {
    const f = -channel + (2 * channel * k) / 32
    rows.push([f, 0.032 + 0.012 * Math.cos((f / channel) * Math.PI * 3)])
  }
  rows.push([channel, 0.032], [0.86, 0.06], [0.96, 0.06], [1, 0.045], [1, 0])
  return rows
})()
const ribHalfWidth = (theta) => THREE.MathUtils.lerp(0.11, 0.2, (theta - THETA_TOP) / (THETA_BASE - THETA_TOP))

function ribGeometry() {
  const rows = 30
  return gridGeometry(rows, RIB_SECTION.length - 1, (i, j) => {
    const theta = THETA_TOP + ((THETA_BASE - THETA_TOP) * i) / rows
    const [f, h] = RIB_SECTION[j]
    return [shellPoint(theta, (f * ribHalfWidth(theta)) / (SR * Math.sin(theta)), h), (f + 1) / 2, i / rows]
  })
}

function ribEdge(side) {
  const points = Array.from({ length: 17 }, (_, i) => {
    const theta = THETA_TOP + ((THETA_BASE - THETA_TOP) * i) / 16
    return shellPoint(theta, (side * 0.91 * ribHalfWidth(theta)) / (SR * Math.sin(theta)), 0.062)
  })
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, 0.014, 6, false)
}

// the medallion's full-blown lotus, about one unit across, facing +z
function rosetteGeometry() {
  const parts = []
  const ring = (count, len, w, tilt, z, base, offset = 0) => {
    const g = petal(len, w, 0.07)
    for (let i = 0; i < count; i++) parts.push(petalAt(g, ((i + offset) / count) * Math.PI * 2, tilt, z, base))
  }
  ring(16, 0.72, 0.16, 0.12, 0.02, 0.3)
  ring(16, 0.56, 0.15, 0.3, 0.07, 0.3, 0.5)
  ring(8, 0.42, 0.17, 0.62, 0.11, 0.26)
  return mergeGeometries(parts)
}

// An LED's glow on a flat ring of ceiling, fading from r0 to r1.
function glowRing(r0, r1, y, peak, colour = LED) {
  const g = gridGeometry(5, 160, (i, j) => [new THREE.Vector3(...polar((j / 160) * Math.PI * 2, r0 + ((r1 - r0) * i) / 5, y)), 0, i / 5], r1 < r0)
  const v = g.getAttribute('uv')
  const c = new THREE.Color(colour)
  const colours = new Float32Array(v.count * 3)
  for (let k = 0; k < v.count; k++) {
    const f = peak * (1 - v.getY(k)) ** 2
    colours.set([c.r * f, c.g * f, c.b * f], k * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  return g
}

// the flat soffit: the room's ceiling with the dome's opening cut out of it
function soffitGeometry() {
  const front = ROOM.z0 - DOME.cz
  const back = ROOM.z1 - DOME.cz
  const shape = new THREE.Shape()
  shape.moveTo(-ROOM.w / 2, back)
  shape.lineTo(ROOM.w / 2, back)
  shape.lineTo(ROOM.w / 2, front)
  shape.lineTo(-ROOM.w / 2, front)
  shape.closePath()
  const hole = new THREE.Path()
  hole.absarc(0, 0, DOME.soffitR, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  return new THREE.ShapeGeometry(shape, 96)
}

// a vertical cove face, seen from inside
function coveWall(r, y0, y1) {
  return new THREE.CylinderGeometry(r, r, y1 - y0, 160, 1, true).translate(0, (y0 + y1) / 2, 0)
}

/* ---------- small parts ---------- */

function Band({ r0, r1, y, material }) {
  return (
    <mesh position-y={y} rotation-x={Math.PI / 2} material={material} raycast={() => null}>
      <ringGeometry args={[r0, r1, 160]} />
    </mesh>
  )
}
function Bead({ r, y, tube = 0.02, material }) {
  return (
    <mesh position-y={y} rotation-x={Math.PI / 2} material={material} raycast={() => null}>
      <torusGeometry args={[r, tube, 8, 160]} />
    </mesh>
  )
}

function useMarble() {
  const [marble, setMarble] = useState(null)
  useEffect(() => {
    let live = true
    let made = null
    loadImage('/textures/timeline/dome-plain.png').then((im) => {
      if (!im) {
        console.warn('Could not load /textures/timeline/dome-plain.png; the Timeline dome is plain cream.')
        return
      }
      made = plainMarbleTexture(im, [240, 223, 194]) // a warmer cream than the atrium's
      if (live) setMarble(made)
      else made.dispose()
    })
    return () => {
      live = false
      made?.dispose()
    }
  }, [])
  return marble
}

/* ---------- the dome ---------- */

const TimelineDome = memo(function TimelineDome() {
  const marble = useMarble()
  const medallion = useImageTexture('/ui/dome-medallion.png')
  const walnutMap = useMemo(() => {
    const t = woodPanelTexture(1).clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1, 2)
    t.needsUpdate = true
    return t
  }, [])
  const flutedMap = useMemo(() => {
    const t = flutedWoodTexture().clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(DRUM_REPEATS, 0.32)
    t.needsUpdate = true
    return t
  }, [])
  // The key light hangs 2–3 m below, so these are lit more strongly than the
  // atrium's dome and carry less glow of their own.
  const m = useMemo(
    () => ({
      walnut: new THREE.MeshStandardMaterial({ map: walnutMap, color: '#c9a684', roughness: 0.45, metalness: 0.05, emissive: '#7a4f2a', emissiveMap: walnutMap, emissiveIntensity: 0.9, side: THREE.DoubleSide }),
      fluted: new THREE.MeshStandardMaterial({ map: flutedMap, color: '#f0cfa8', roughness: 0.42, emissive: '#8a5226', emissiveMap: flutedMap, emissiveIntensity: 0.9 }),
      lotus: new THREE.MeshStandardMaterial({ color: '#e6b04c', metalness: 0.85, roughness: 0.3, emissive: '#a8701c', emissiveIntensity: 0.55 }),
      brass: new THREE.MeshStandardMaterial({ color: '#e0bd76', metalness: 0.85, roughness: 0.3, emissive: '#8a6420', emissiveIntensity: 0.5 }),
      bloom: new THREE.MeshStandardMaterial({ color: '#c99238', metalness: 0.8, roughness: 0.4, emissive: '#80541a', emissiveIntensity: 0.55 }),
      cream: new THREE.MeshStandardMaterial({ color: '#efe1c8', roughness: 0.85, envMapIntensity: 0.2, emissive: '#f5dcb0', emissiveIntensity: 0.35, side: THREE.DoubleSide }),
      soffit: new THREE.MeshBasicMaterial({ color: '#ecd8b2', toneMapped: false }),
      led: new THREE.MeshBasicMaterial({ color: LED, toneMapped: false }),
      ledDeep: new THREE.MeshBasicMaterial({ color: LED_DEEP, toneMapped: false }),
      glow: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false }),
      recess: new THREE.MeshStandardMaterial({ color: '#2c2118', metalness: 0.7, roughness: 0.45 }),
      halo: new THREE.MeshBasicMaterial({ map: glowTexture(), color: [1, 0.74, 0.38], transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
    }),
    [walnutMap, flutedMap],
  )
  const parts = useMemo(() => {
    const flutes = DRUM_REPEATS * 21
    const cols = flutes * 6
    const halfWidth = Math.PI / DOME.ribs
    return {
      sectors: RIB_PHIS.map((phi) => sectorGeometry(phi + halfWidth, halfWidth)),
      wash: washGeometry(),
      rib: ribGeometry(),
      edges: [ribEdge(-1), ribEdge(1)],
      bud: budGeometry(),
      rosette: rosetteGeometry(),
      diamond: new THREE.OctahedronGeometry(1).scale(0.55, 1, 0.3),
      // flutes cut into the drum, in step with its texture
      drum: gridGeometry(1, cols, (i, j) => {
        const phi = (j / cols) * Math.PI * 2
        const r = DOME.drumR - 0.035 * Math.abs(Math.sin((flutes * phi) / 2)) ** 0.6
        return [new THREE.Vector3(...polar(phi, r, DOME.tier2.y + i * (DOME.drumTop - DOME.tier2.y))), j / cols, i]
      }, true),
      plate: new THREE.BoxGeometry(0.36, 0.42, 0.03),
      frame: new THREE.BoxGeometry(0.42, 0.48, 0.02),
      soffit: soffitGeometry(),
      cove1: coveWall(DOME.soffitR, ROOM.h, DOME.tier1.y),
      cove2: coveWall(DOME.tier1.r, DOME.tier1.y, DOME.tier2.y),
      glows: [
        glowRing(DOME.soffitR - 0.02, DOME.tier1.r, DOME.tier1.y - 0.006, 0.55),
        glowRing(DOME.soffitR + 0.02, DOME.soffitR + 0.75, ROOM.h - 0.006, 0.22),
        glowRing(DOME.tier1.r - 0.02, DOME.drumR + 0.02, DOME.tier2.y - 0.006, 0.35, LED_DEEP),
      ],
    }
  }, [])
  useEffect(
    () => () => {
      Object.values(m).forEach((mat) => mat.dispose())
      walnutMap.dispose()
      flutedMap.dispose()
      for (const g of [...parts.sectors, ...parts.edges, ...parts.glows, parts.wash, parts.rib, parts.bud, parts.rosette, parts.diamond, parts.drum, parts.plate, parts.frame, parts.soffit, parts.cove1, parts.cove2]) g.dispose()
    },
    [m, parts, walnutMap, flutedMap],
  )
  const placed = useMemo(
    () => ({
      buds: RIB_PHIS.flatMap((phi) => [onShell(along(0.36), phi, 0.05, 0.17), onShell(along(0.72), phi, 0.05, 0.22), onDrum(phi, DOME.drumR - 0.07, DRUM_MID, 0.3)]),
      diamonds: RIB_PHIS.flatMap((phi) => [onShell(along(0.1), phi, 0.05, 0.045), onShell(along(0.92), phi, 0.05, 0.05)]),
      plates: RIB_PHIS.map((phi) => onDrum(phi, DOME.drumR - 0.05, DRUM_MID, 1)),
      frames: RIB_PHIS.map((phi) => onDrum(phi, DOME.drumR - 0.035, DRUM_MID, 1)),
    }),
    [],
  )
  const lamps = useMemo(() => Array.from({ length: DOME.lamps.count }, (_, i) => polar(((i + 0.5) / DOME.lamps.count) * Math.PI * 2, DOME.lamps.r, ROOM.h)), [])
  // the medallion hangs below the crown in stepped layers
  const rim = shellY(DOME.crownR)
  const disc = rim - 0.11
  const outer = DOME.crownR - 0.13 // the medallion picture's outer edge
  const field = outer * 0.742 // the plain field inside its ornamental band
  return (
    <group position-z={DOME.cz}>
      {/* the flat soffit, with downlights round the opening */}
      <mesh geometry={parts.soffit} position-y={ROOM.h} rotation-x={Math.PI / 2} material={m.soffit} raycast={() => null} />
      {lamps.map((p) => (
        <group key={p.join()} position={p}>
          <mesh rotation-x={Math.PI / 2} position-y={-0.012} material={m.brass}>
            <torusGeometry args={[0.1, 0.016, 8, 32]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-y={-0.006} material={m.recess}>
            <circleGeometry args={[0.1, 32]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-y={-0.01} material={m.lamp}>
            <circleGeometry args={[0.07, 32]} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position-y={-0.004} material={m.halo}>
            <planeGeometry args={[0.75, 0.75]} />
          </mesh>
        </group>
      ))}

      {/* two cream tiers stepping up to the drum, each with its LED cove */}
      <mesh geometry={parts.cove1} material={m.cream} />
      <Band r0={DOME.tier1.r} r1={DOME.soffitR} y={DOME.tier1.y} material={m.cream} />
      <Bead r={DOME.soffitR - 0.03} y={ROOM.h + 0.05} tube={0.03} material={m.led} />
      <Bead r={DOME.soffitR + 0.02} y={ROOM.h - 0.012} tube={0.018} material={m.brass} />
      <mesh geometry={parts.cove2} material={m.cream} />
      <Band r0={DOME.drumR - 0.02} r1={DOME.tier1.r} y={DOME.tier2.y} material={m.walnut} />
      <Bead r={DOME.tier1.r - 0.03} y={DOME.tier1.y + 0.05} tube={0.026} material={m.ledDeep} />
      <Bead r={DOME.tier1.r + 0.02} y={DOME.tier1.y - 0.01} tube={0.016} material={m.brass} />
      <Bead r={3.62} y={DOME.tier2.y - 0.008} tube={0.012} material={m.brass} />
      {parts.glows.map((g, i) => (
        <mesh key={i} geometry={g} material={m.glow} raycast={() => null} />
      ))}

      {/* the fluted walnut drum, a lotus plate under each rib */}
      <mesh geometry={parts.drum} material={m.fluted} />
      <Instances geometry={parts.plate} material={m.walnut} matrices={placed.plates} />
      <Instances geometry={parts.frame} material={m.brass} matrices={placed.frames} />
      <Bead r={DOME.drumR - 0.03} y={DOME.tier2.y + 0.025} tube={0.03} material={m.brass} />
      <Band r0={DOME.shellR0 - 0.02} r1={DOME.drumR + 0.01} y={DOME.drumTop} material={m.walnut} />
      <Bead r={DOME.drumR - 0.04} y={DOME.drumTop - 0.03} tube={0.035} material={m.brass} />
      <Bead r={DOME.shellR0 - 0.04} y={DOME.drumTop + 0.03} tube={0.028} material={m.led} />

      {/* the vault: marble sectors, the coves' light washing up them */}
      {parts.sectors.map((geometry, i) => (
        <mesh key={`${i}-${marble ? 'marble' : 'plain'}`} geometry={geometry} raycast={() => null}>
          {marble ? (
            <meshStandardMaterial map={marble} color="#b3a796" roughness={0.5} metalness={0.04} emissive="#ffffff" emissiveMap={marble} emissiveIntensity={0.1} />
          ) : (
            <meshStandardMaterial color="#b3a68f" roughness={0.45} metalness={0.04} emissive="#eedbba" emissiveIntensity={0.12} />
          )}
        </mesh>
      ))}
      <mesh geometry={parts.wash} material={m.glow} raycast={() => null} />

      {/* eight walnut ribs, crown to springing, with lotuses and diamonds */}
      {RIB_PHIS.map((phi) => (
        <group key={phi} rotation-y={-phi}>
          <mesh geometry={parts.rib} material={m.walnut} />
          {parts.edges.map((g, i) => (
            <mesh key={i} geometry={g} material={m.brass} />
          ))}
        </group>
      ))}
      <Instances geometry={parts.bud} material={m.lotus} matrices={placed.buds} />
      <Instances geometry={parts.diamond} material={m.lotus} matrices={placed.diamonds} />

      {/* the crown: walnut moulding, the medallion's band, and a carved lotus */}
      <mesh material={m.walnut}>
        <latheGeometry
          args={[
            [
              [DOME.crownR + 0.04, shellY(DOME.crownR + 0.04) + 0.02],
              [DOME.crownR - 0.02, rim - 0.06],
              [DOME.crownR - 0.08, rim - 0.06],
              [DOME.crownR - 0.11, rim - 0.1],
              [0, rim - 0.1],
            ].map(([x, y]) => new THREE.Vector2(x, y)),
            96,
          ]}
        />
      </mesh>
      <Bead r={DOME.crownR + 0.03} y={shellY(DOME.crownR + 0.03) - 0.03} tube={0.04} material={m.brass} />
      <Bead r={DOME.crownR - 0.05} y={rim - 0.075} tube={0.018} material={m.led} />
      <Bead r={outer + 0.01} y={disc - 0.005} tube={0.026} material={m.brass} />
      <mesh position-y={disc + 0.01} rotation-x={Math.PI / 2} material={m.walnut}>
        <circleGeometry args={[field + 0.01, 72]} />
      </mesh>
      <Bead r={field} y={disc - 0.006} tube={0.014} material={m.brass} />
      <mesh position-y={disc} rotation-x={Math.PI / 2}>
        <ringGeometry args={[field, outer, 96, 1]} />
        {medallion ? (
          <meshStandardMaterial key="art" map={medallion} metalness={0.35} roughness={0.4} emissive="#ffffff" emissiveMap={medallion} emissiveIntensity={0.3} />
        ) : (
          <meshStandardMaterial key="plain" color="#8a5a26" metalness={0.6} roughness={0.35} />
        )}
      </mesh>
      <group position-y={disc - 0.012} rotation-x={Math.PI / 2} scale={field * 0.92}>
        <mesh geometry={parts.rosette} material={m.bloom} />
        <mesh position-z={0.11} material={m.brass}>
          <torusGeometry args={[0.3, 0.035, 12, 64]} />
        </mesh>
        <mesh position-z={0.13} material={m.lotus}>
          <torusGeometry args={[0.19, 0.022, 10, 48]} />
        </mesh>
        <mesh position-z={0.09} rotation-x={Math.PI / 2} material={m.walnut}>
          <cylinderGeometry args={[0.3, 0.3, 0.04, 48]} />
        </mesh>
        <mesh position-z={0.12} scale={[1, 1, 0.6]} material={m.lotus}>
          <sphereGeometry args={[0.12, 24, 16]} />
        </mesh>
      </group>
    </group>
  )
})

export default TimelineDome

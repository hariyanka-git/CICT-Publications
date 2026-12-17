import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Frozen from '../Frozen'
import { RoomShell } from './shared'
import { ROOM } from '../geometry'
import { glowTexture, seeded } from '../textures'
import { TIMELINE } from '../../../data/timeline'
import { CARD, NODES, RAIL, WALL, nodeById, railCurve, railT } from './timelineLayout'
import { TIMELINE_ART, canvasTexture, loadImage, paintCard, paintMandala, paintWall } from './timelineArt'
import TimelineDome from './TimelineDome'
import { playSFX } from '../../../utils/AudioManager'

// CICT's Timeline (காலவரிசை): a plain, square room. Its flat back wall (timelineArt.js
// paintWall) is deep maroon under a straight carved cornice, with the sepia murals of a
// ship and a gopuram either side of the institute's title, and two brass lamps hanging
// in front of it, their flames flickering. Below the title one straight rail of light
// runs from wall to wall, pulses flowing along it, and the milestones (data/timeline.js)
// hang alternately above and below it on gilt-framed cards, each on a stem from its
// node on the rail (layout: timelineLayout.js). The "CICT காலவரிசை" plinth stands on the
// floor's mandala at the foot of the wall, under the vaulted lotus dome (TimelineDome.jsx).
//
// Interaction: hovering a card (or its node) lifts it and sends a stream of light along
// the rail from the first milestone to it; clicking it selects the milestone (focusId),
// the Director flies the camera to it and the showcase opens (components/
// TimelineShowcase). Milestones already opened keep a lit node. The wall, cards, rail and
// lamps are unlit, their light painted in; the floor, frames and dome take the room's light.

const M = (props) => <mesh castShadow={false} receiveShadow={false} {...props} />
const damp = THREE.MathUtils.damp
const DEPTH = ROOM.z0 - ROOM.z1
const MID_Z = (ROOM.z0 + ROOM.z1) / 2

// Paints a canvas (asynchronously: fonts and images load first) into a texture.
// `make` must be stable.
function useCanvas(make) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let live = true
    let made = null
    Promise.resolve(make()).then((canvas) => {
      if (!canvas) return
      made = canvasTexture(canvas)
      if (live) setTexture(made)
      else made.dispose()
    })
    return () => {
      live = false
      made?.dispose()
    }
  }, [make])
  return texture
}

const makeWall = async () => {
  const [backdrop, logo] = await Promise.all([loadImage(TIMELINE_ART.backdrop), loadImage(TIMELINE_ART.logo)])
  if (!backdrop) console.warn(`Could not load ${TIMELINE_ART.backdrop}; the Timeline wall is plain.`)
  return paintWall({ backdrop, logo })
}

// A picture as a texture (null until it has loaded, or if it can't be).
function useImageTexture(src) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let live = true
    let made = null
    loadImage(src).then((im) => {
      if (!im) return console.warn(`Could not load ${src}`)
      made = new THREE.Texture(im)
      made.colorSpace = THREE.SRGBColorSpace
      made.anisotropy = 8
      made.needsUpdate = true
      if (live) setTexture(made)
      else made.dispose()
    })
    return () => {
      live = false
      made?.dispose()
    }
  }, [src])
  return texture
}

// A soft band of light: alpha falls off across the band's width (v), for the cove's
// wash down the wall and the floor's glow along its foot.
function bandMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: opacity } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 color; uniform float opacity; varying vec2 vUv; void main(){ gl_FragColor = vec4(color, opacity * pow(vUv.y, 2.2)); }',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

/* ---------- the architecture ---------- */

function BackWall() {
  const map = useCanvas(makeWall)
  const wash = useMemo(() => bandMaterial('#ffd58a', 0.28), [])
  return (
    <group>
      <M position={[0, WALL.h / 2, WALL.z]}>
        <planeGeometry args={[WALL.w, WALL.h]} />
        <meshBasicMaterial key={map ? 'art' : 'plain'} map={map} color={map ? '#ffffff' : '#3a130b'} toneMapped={false} />
      </M>
      {/* the cove light along the top, and its wash down the wall */}
      <M position={[0, ROOM.h - 0.03, WALL.z + 0.03]}>
        <boxGeometry args={[WALL.w, 0.03, 0.03]} />
        <meshBasicMaterial color="#fff1c8" toneMapped={false} />
      </M>
      <M position={[0, ROOM.h - 0.5, WALL.z + 0.004]} material={wash} raycast={() => null}>
        <planeGeometry args={[WALL.w, 1]} />
      </M>
      {/* the warm strip at the foot of the wall */}
      <M position={[0, 0.04, WALL.z + 0.02]}>
        <boxGeometry args={[WALL.w, 0.025, 0.025]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </M>
      {/* slim gilt beads where the back wall meets the side walls */}
      {[-1, 1].map((s) => (
        <M key={s} position={[s * (ROOM.w / 2 - 0.02), ROOM.h / 2, ROOM.z1 + 0.02]}>
          <boxGeometry args={[0.035, ROOM.h, 0.035]} />
          <meshBasicMaterial color="#b98a34" toneMapped={false} />
        </M>
      ))}
    </group>
  )
}

const PLINTH = { w: 1.9, z: ROOM.z1 + 0.95 }
PLINTH.h = PLINTH.w / TIMELINE_ART.plinth.aspect

function Floor() {
  const mandala = useCanvas(paintMandala)
  const glow = useMemo(() => bandMaterial('#ffbf5c', 0.45), [])
  return (
    <group>
      {/* dark polished stone */}
      <M position={[0, 0.001, MID_Z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[ROOM.w, DEPTH]} />
        <meshStandardMaterial color="#21150c" roughness={0.14} metalness={0.4} envMapIntensity={0.8} />
      </M>
      {/* the lit wall's warm reflection in the polish, and its glow along the wall's foot */}
      <M position={[0, 0.003, ROOM.z1 + 1.8]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[12, 3.6]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.7, 0.34]} transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
      <M position={[0, 0.004, ROOM.z1 + 0.55]} rotation-x={-Math.PI / 2} material={glow} raycast={() => null}>
        <planeGeometry args={[ROOM.w, 1.1]} />
      </M>
      {mandala && (
        <M position={[0, 0.006, PLINTH.z + 0.45]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.35, 96]} />
          <meshBasicMaterial map={mandala} transparent toneMapped={false} />
        </M>
      )}
    </group>
  )
}

// The "CICT காலவரிசை" plinth under its golden lotus (TIMELINE_ART.plinth), on the
// floor's mandala at the foot of the wall, below the lowest cards; a pool of light under it.
function Plinth() {
  const map = useImageTexture(TIMELINE_ART.plinth.src)
  if (!map) return null
  return (
    <group position={[0, 0, PLINTH.z]}>
      <M position={[0, 0.008, 0.2]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[PLINTH.w * 1.5, PLINTH.w * 0.75]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.62, 0.26]} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
      <M position-y={PLINTH.h / 2 - 0.02} raycast={() => null}>
        <planeGeometry args={[PLINTH.w, PLINTH.h]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.04} toneMapped={false} />
      </M>
    </group>
  )
}

/* ---------- the hanging lamps ---------- */

// A brass hanging lamp (தூக்கு விளக்கு) on its chain from the ceiling, five flames
// round its bowl, flickering, and their glow on the wall behind.
const LAMP = { y: 4.62, z: WALL.z + 0.55, x: ROOM.w / 2 - 0.62, wicks: 5 }
const BOWL = [
  [0, -0.01],
  [0.07, -0.004],
  [0.16, 0.02],
  [0.215, 0.058],
  [0.232, 0.078],
  [0.222, 0.084],
  [0.198, 0.058],
  [0.12, 0.034],
  [0, 0.03],
].map(([x, y]) => new THREE.Vector2(x, y))

const HangingLamps = memo(function HangingLamps() {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e0b25c', metalness: 0.85, roughness: 0.3, emissive: '#7a5216', emissiveIntensity: 0.6, side: THREE.DoubleSide }), [])
  const flame = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false }), [])
  const flames = useRef([])
  const glows = useRef([])
  const walls = useRef([])
  const chainTop = ROOM.h - 0.05
  const chainBottom = LAMP.y + 0.32
  useEffect(() => () => {
    brass.dispose()
    flame.dispose()
  }, [brass, flame])
  // each flame flickers on its own, from the clock alone
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    flames.current.forEach((f, i) => {
      if (!f) return
      const k = 1 + 0.18 * Math.sin(t * 11 + i * 1.7) * Math.sin(t * 4.3 + i)
      f.scale.set(1, k, 1)
    })
    glows.current.forEach((g, i) => {
      if (g) g.opacity = 0.5 + 0.18 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 3.1 + i * 0.7)
    })
    walls.current.forEach((g, i) => {
      if (g) g.opacity = 0.3 + 0.06 * Math.sin(t * 7 + i * 3)
    })
  })
  const links = Math.round((chainTop - chainBottom) / 0.07)
  // three stays from the crown to the bowl's rim
  const stays = useMemo(
    () =>
      [0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + Math.PI / 2
        const from = new THREE.Vector3(0, chainBottom, 0)
        const to = new THREE.Vector3(Math.cos(a) * 0.2, LAMP.y + 0.08, Math.sin(a) * 0.2)
        const dir = to.clone().sub(from)
        return { mid: from.clone().add(to).multiplyScalar(0.5), len: dir.length(), turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()) }
      }),
    [chainBottom],
  )
  return (
    <>
      {[-1, 1].map((s, li) => (
        <group key={s} position={[s * LAMP.x, 0, LAMP.z]}>
          {/* its glow on the wall */}
          <M position={[0, LAMP.y + 0.15, WALL.z - LAMP.z + 0.006]} raycast={() => null}>
            <planeGeometry args={[1.8, 1.8]} />
            <meshBasicMaterial ref={(m) => (walls.current[li] = m)} map={glowTexture()} color={[1, 0.66, 0.3]} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </M>
          {/* the ceiling rose and the chain */}
          <M position-y={ROOM.h - 0.03} material={brass}>
            <cylinderGeometry args={[0.05, 0.09, 0.06, 20]} />
          </M>
          {Array.from({ length: links }, (_, i) => (
            <M key={i} position-y={chainTop - i * 0.07 - 0.035} rotation-y={i % 2 ? Math.PI / 2 : 0} material={brass}>
              <torusGeometry args={[0.022, 0.006, 6, 14]} />
            </M>
          ))}
          {/* the crown, three short stays to the bowl, the bowl and its drop */}
          <M position-y={chainBottom} material={brass}>
            <sphereGeometry args={[0.055, 16, 10]} />
          </M>
          {stays.map((s, k) => (
            <M key={k} position={s.mid} quaternion={s.turn} material={brass}>
              <cylinderGeometry args={[0.006, 0.006, s.len, 6]} />
            </M>
          ))}
          <M position-y={LAMP.y} material={brass}>
            <latheGeometry args={[BOWL, 40]} />
          </M>
          <M position-y={LAMP.y - 0.07} rotation-x={Math.PI} material={brass}>
            <coneGeometry args={[0.06, 0.14, 16]} />
          </M>
          <M position-y={LAMP.y - 0.16} material={brass}>
            <sphereGeometry args={[0.028, 12, 8]} />
          </M>
          {/* the flames round the rim */}
          {Array.from({ length: LAMP.wicks }, (_, k) => {
            const a = (k / LAMP.wicks) * Math.PI * 2 + Math.PI / 2
            const i = li * LAMP.wicks + k
            return (
              <group key={k} position={[Math.cos(a) * 0.205, LAMP.y + 0.095, Math.sin(a) * 0.205]}>
                <group ref={(g) => (flames.current[i] = g)}>
                  <M position-y={0.035} scale={[0.018, 0.045, 0.018]} material={flame} raycast={() => null}>
                    <sphereGeometry args={[1, 10, 8]} />
                  </M>
                </group>
                <M position-y={0.04} raycast={() => null}>
                  <planeGeometry args={[0.2, 0.2]} />
                  <meshBasicMaterial ref={(m) => (glows.current[i] = m)} map={glowTexture()} color={[1, 0.78, 0.4]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
                </M>
              </group>
            )
          })}
        </group>
      ))}
    </>
  )
})

/* ---------- the rail of light ---------- */

const PARTICLES = 70
const RAIL_LEN = RAIL.x1 - RAIL.x0

// The rail's light: pulses flowing left to right, and, up to `reach` (a fraction of
// its length), the brighter stream sent towards the milestone in hand.
function railMaterial(uniforms, alpha, additive) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, alpha: { value: alpha } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform float reach; uniform float boost; uniform float alpha; varying vec2 vUv;
      void main(){
        float x = vUv.x;
        float pulse = pow(0.5 + 0.5 * sin(x * 48.0 - time * 2.4), 8.0);
        float lit = boost * (1.0 - smoothstep(reach - 0.006, reach + 0.006, x));
        vec3 base = vec3(1.0, 0.72, 0.3);
        vec3 hot = vec3(1.0, 0.97, 0.86);
        vec3 col = mix(base, hot, max(pulse, lit * 0.7)) * (0.8 + 0.35 * pulse + 0.4 * lit);
        gl_FragColor = vec4(col, alpha * (0.65 + 0.7 * lit + 0.3 * pulse));
      }`,
    transparent: additive,
    depthWrite: !additive,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  })
}

const Rail = memo(function Rail({ target }) {
  const curve = useMemo(() => railCurve(), [])
  const uniforms = useMemo(() => ({ time: { value: 0 }, reach: { value: 0 }, boost: { value: 0 } }), [])
  const parts = useMemo(
    () => ({
      core: new THREE.TubeGeometry(curve, 200, 0.022, 10, false),
      glow: new THREE.TubeGeometry(curve, 120, 0.065, 8, false),
      haze: new THREE.TubeGeometry(curve, 80, 0.15, 8, false),
      coreMat: railMaterial(uniforms, 1, false),
      glowMat: railMaterial(uniforms, 0.3, true),
      hazeMat: railMaterial(uniforms, 0.08, true),
    }),
    [curve, uniforms],
  )
  useEffect(() => () => Object.values(parts).forEach((p) => p.dispose()), [parts])
  const core = useRef()
  const head = useRef()
  const headMat = useRef()
  const points = useRef()
  const seeds = useMemo(() => {
    const rnd = seeded(7)
    return Array.from({ length: PARTICLES }, () => ({ t: rnd(), speed: 0.03 + rnd() * 0.05, lift: (rnd() - 0.5) * 0.07, wobble: rnd() * 6 }))
  }, [])
  const positions = useMemo(() => new Float32Array(PARTICLES * 3), [])
  const goal = target ? railT(target.x) : null
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1)
    const time = clock.elapsedTime
    const u = core.current.material.uniforms // (shared by all three tubes)
    u.time.value = time
    // the stream runs out from the left towards the milestone, and fades when let go
    if (goal == null) {
      u.boost.value = damp(u.boost.value, 0, 5, dt)
      if (u.boost.value < 0.03) u.reach.value = 0
    } else {
      u.boost.value = damp(u.boost.value, 1, 6, dt)
      u.reach.value = damp(u.reach.value, goal, 3.2, dt)
    }
    head.current.position.x = RAIL.x0 + u.reach.value * RAIL_LEN
    head.current.scale.setScalar(0.4 + 0.6 * u.boost.value)
    headMat.current.opacity = u.boost.value * (0.85 + 0.15 * Math.sin(time * 9))
    const attr = points.current?.geometry.attributes.position
    if (!attr) return
    seeds.forEach((s, i) => {
      const u = (s.t + s.speed * time) % 1
      attr.setXYZ(i, RAIL.x0 + u * RAIL_LEN, RAIL.y + s.lift + Math.sin(time * 2 + s.wobble) * 0.014, RAIL.z + 0.01)
    })
    attr.needsUpdate = true
  })
  return (
    <group>
      <M ref={core} geometry={parts.core} material={parts.coreMat} raycast={() => null} />
      <M geometry={parts.glow} material={parts.glowMat} raycast={() => null} />
      <M geometry={parts.haze} material={parts.hazeMat} raycast={() => null} />
      {/* a gilt finial at each end */}
      {[RAIL.x0, RAIL.x1].map((x) => (
        <group key={x} position={[x, RAIL.y, RAIL.z]}>
          <M raycast={() => null}>
            <sphereGeometry args={[0.055, 18, 12]} />
            <meshBasicMaterial color="#ffd988" toneMapped={false} />
          </M>
          <M position-z={0.04} raycast={() => null}>
            <planeGeometry args={[0.5, 0.5]} />
            <meshBasicMaterial map={glowTexture()} color={[1, 0.78, 0.4]} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </M>
        </group>
      ))}
      {/* the head of the stream */}
      <M ref={head} position={[RAIL.x0, RAIL.y, RAIL.z + 0.05]} raycast={() => null}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshBasicMaterial ref={headMat} map={glowTexture()} color={[1, 0.9, 0.62]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </M>
      <points ref={points} raycast={() => null} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} usage={THREE.DynamicDrawUsage} />
        </bufferGeometry>
        <pointsMaterial map={glowTexture()} color="#ffd88a" size={0.1} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  )
})

/* ---------- the milestone cards ---------- */

// The gilt frame behind each card: a rounded slab a little larger than the card.
function frameGeometry() {
  const w = CARD.w + 0.05
  const h = CARD.h + 0.05
  const r = 0.05
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return new THREE.ExtrudeGeometry(s, { depth: CARD.depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -CARD.depth - 0.004)
}

function MilestoneCard({ milestone, node, frame, frameMaterial, active, visited, interactive, onFocus, onHover }) {
  const [hovered, setHovered] = useState(false)
  const lit = interactive && hovered
  useCursor(lit)
  const make = useCallback(async () => {
    const photo = milestone.photos?.[milestone.thumb ?? 0] ?? milestone.photos?.[0]
    return paintCard(milestone, photo ? await loadImage(photo.src) : null, photo?.fit)
  }, [milestone])
  const map = useCanvas(make)
  // (a card at either end, grown, moves in a little so the side wall doesn't cut it)
  const nudge = -Math.sign(node.x) * Math.max(0, Math.abs(node.x) + (CARD.w * 1.3) / 2 - (ROOM.w / 2 - 0.1))
  const lift = useRef()
  const halo = useRef()
  const ring = useRef()
  const ringGlow = useRef()
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const goal = active ? 1 : lit ? 0.85 : 0
    // hovered, a card comes forward and grows enough to be read from the door; opened,
    // the camera comes to it, so it only lifts
    lift.current.position.z = damp(lift.current.position.z, goal * 0.3, 9, dt)
    lift.current.position.x = damp(lift.current.position.x, lit && !active ? nudge : 0, 9, dt)
    lift.current.scale.setScalar(damp(lift.current.scale.x, active ? 1.06 : lit ? 1.3 : 1, 9, dt))
    halo.current.opacity = damp(halo.current.opacity, 0.1 + goal * 0.55, 8, dt)
    ring.current.scale.setScalar(damp(ring.current.scale.x, 1 + goal * 0.55, 9, dt))
    ringGlow.current.opacity = damp(ringGlow.current.opacity, (visited ? 0.7 : 0.4) + goal * 0.5, 8, dt)
  })
  const handlers = {
    onPointerOver: (e) => {
      e.stopPropagation()
      setHovered(true)
      onHover(milestone.id, true)
      if (interactive) playSFX('click', { soft: true })
    },
    onPointerOut: () => {
      setHovered(false)
      onHover(milestone.id, false)
    },
    onClick: (e) => {
      e.stopPropagation()
      if (!interactive || e.delta > 6) return
      playSFX('click')
      onFocus(milestone.id)
    },
  }
  // the stem from the node to the card's edge
  const edge = node.up ? node.cardY - CARD.h / 2 : node.cardY + CARD.h / 2
  const from = node.up ? RAIL.y + 0.1 : RAIL.y - 0.1
  return (
    <group>
      <M position={[node.x, (edge + from) / 2, RAIL.z - 0.02]} raycast={() => null}>
        <cylinderGeometry args={[0.01, 0.01, Math.abs(edge - from), 6]} />
        <meshBasicMaterial color="#f2c46c" toneMapped={false} />
      </M>
      {/* the node on the rail: lit for good once its milestone has been opened */}
      <group position={[node.x, RAIL.y, RAIL.z + 0.02]}>
        <group ref={ring}>
          <M position-z={0.01} {...handlers}>
            <circleGeometry args={[0.15, 24]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </M>
          <M position-z={0.02} raycast={() => null}>
            <torusGeometry args={[0.085, 0.018, 10, 40]} />
            <meshBasicMaterial color="#ffe3a0" toneMapped={false} />
          </M>
          <M position-z={0.015} raycast={() => null}>
            <circleGeometry args={[0.07, 32]} />
            <meshBasicMaterial color={visited ? '#7a4a12' : '#3a230d'} toneMapped={false} />
          </M>
          <M position-z={0.025} raycast={() => null}>
            <circleGeometry args={[visited ? 0.046 : 0.03, 24]} />
            <meshBasicMaterial color={visited ? '#fff0c4' : '#ffd988'} toneMapped={false} />
          </M>
        </group>
        <M position-z={0.03} raycast={() => null}>
          <planeGeometry args={[0.7, 0.7]} />
          <meshBasicMaterial ref={ringGlow} map={glowTexture()} color={[1, 0.8, 0.4]} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </M>
      </group>
      {/* the card's shadow on the wall */}
      <M position={[node.x + 0.04, node.cardY - 0.07, WALL.z + 0.004]} raycast={() => null}>
        <planeGeometry args={[CARD.w * 1.28, CARD.h * 1.36]} />
        <meshBasicMaterial map={glowTexture()} color="#000000" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </M>
      {/* the card in its frame, lifting towards the visitor on hover */}
      <group position={[node.x, node.cardY, CARD.z]}>
        <group ref={lift}>
          <M position-z={-0.03} raycast={() => null}>
            <planeGeometry args={[CARD.w * 1.5, CARD.h * 1.6]} />
            <meshBasicMaterial ref={halo} map={glowTexture()} color={[1, 0.76, 0.36]} transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </M>
          <M geometry={frame} material={frameMaterial} raycast={() => null} />
          <M position-z={0.006} {...handlers}>
            <planeGeometry args={[CARD.w, CARD.h]} />
            <meshBasicMaterial key={map ? 'art' : 'plain'} map={map} color={map ? '#ffffff' : '#f3dfb4'} transparent opacity={map ? 1 : 0.8} toneMapped={false} />
          </M>
        </group>
      </group>
    </group>
  )
}

export default function TimelineRoom({ focusId, onFocus, interactive }) {
  const frame = useMemo(() => frameGeometry(), [])
  const frameMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 0.85, roughness: 0.32, emissive: '#6b4512', emissiveIntensity: 0.55 }), [])
  useEffect(() => () => {
    frame.dispose()
    frameMaterial.dispose()
  }, [frame, frameMaterial])
  // the milestone under the pointer (for the rail's stream), and those opened so far
  const [hovered, setHovered] = useState(null)
  const onHover = useCallback((id, on) => setHovered((h) => (on ? id : h === id ? null : h)), [])
  const [visited, setVisited] = useState([])
  if (focusId && nodeById(focusId) && !visited.includes(focusId)) setVisited([...visited, focusId])
  const target = nodeById((interactive && hovered) || focusId)
  return (
    <group>
      <RoomShell cove={false} floorAndCeiling={false} />
      <Frozen>
        <Floor />
        <TimelineDome />
        <BackWall />
        <Plinth />
      </Frozen>
      <HangingLamps />
      <Rail target={target} />
      {TIMELINE.map((m, i) => (
        <MilestoneCard
          key={m.id}
          milestone={m}
          node={NODES[i]}
          frame={frame}
          frameMaterial={frameMaterial}
          active={focusId === m.id}
          visited={visited.includes(m.id)}
          interactive={interactive}
          onFocus={onFocus}
          onHover={onHover}
        />
      ))}
    </group>
  )
}

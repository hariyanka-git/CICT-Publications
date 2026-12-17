import { memo, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import Frozen from '../Frozen'
import { cachedOnceFontsLoad, makeTexture } from '../textures'
import { playSFX } from '../../../utils/AudioManager'

// The Tirukkuṟaḷ globe: a slowly turning gold map in a brass meridian ring, on a turned
// spindle and a teak base, with the language plates fixed across its front. Dimensions
// are metres, with the base standing on y = 0. Only the sphere moves.

const CENTER_Y = 1.36
const R = 0.575 // the sphere
const RING = { inner: 0.59, outer: 0.675 }
const SPIN = 0.03 // radians a second: a thousandth of a radian a frame at the room's 30 fps
const FACE_INDIA = -2.97 // the turn that starts the map with India to the front

const HOVER_COLOR = new THREE.Color('#ffe066')
const HOVER_INTENSITY = 0.25
const TEAK = '#34180c'
const FONT_TAMIL = '"Noto Serif Tamil", "Nirmala UI", Latha, serif'
const SERIF = 'Georgia, "Times New Roman", serif'

/* ---------- painted surfaces ---------- */

// Coastlines drawn by hand as [longitude, latitude]: a decorative map, not a survey.
const LANDS = [
  [[-168, 65], [-156, 71], [-125, 70], [-95, 72], [-80, 66], [-62, 58], [-55, 50], [-66, 44], [-75, 38], [-81, 31], [-80, 25], [-90, 29], [-97, 26], [-96, 18], [-88, 16], [-83, 10], [-78, 8], [-90, 14], [-105, 20], [-112, 28], [-122, 37], [-124, 48], [-135, 58], [-150, 60], [-165, 55]],
  [[-55, 82], [-25, 82], [-20, 72], [-40, 62], [-52, 66]],
  [[-78, 8], [-62, 10], [-50, 2], [-35, -6], [-38, -15], [-48, -25], [-58, -36], [-66, -46], [-70, -54], [-74, -45], [-71, -25], [-78, -8], [-80, 0]],
  [[-6, 36], [10, 37], [22, 32], [33, 31], [37, 18], [44, 11], [51, 11], [42, -2], [40, -15], [35, -24], [28, -33], [18, -34], [13, -18], [9, 0], [5, 5], [-8, 5], [-17, 14], [-16, 28]],
  [[-9, 37], [-9, 44], [-2, 48], [4, 52], [9, 57], [5, 60], [14, 68], [28, 71], [45, 68], [70, 73], [100, 77], [130, 72], [160, 70], [178, 66], [165, 60], [155, 57], [140, 54], [135, 44], [127, 38], [122, 30], [110, 20], [106, 10], [100, 13], [98, 8], [94, 16], [90, 22], [80, 14], [77, 8], [72, 20], [66, 25], [57, 25], [52, 16], [43, 13], [36, 30], [28, 36], [22, 38], [14, 40], [3, 42]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -27], [150, -37], [140, -38], [131, -32], [115, -34]],
  [[-180, -72], [-120, -74], [-60, -66], [0, -70], [60, -68], [120, -67], [180, -72], [180, -90], [-180, -90]],
]
// [longitude, latitude, half-width, half-height], in degrees
const ISLES = [[81, 7.5, 1.6, 3], [47, -19, 3, 7], [138, 37, 7, 4], [-2, 54, 3, 4], [-18, 65, 5, 2.5], [113, 0, 7, 5], [100, 0, 5, 3], [120, -8, 8, 2], [138, -5, 8, 3], [172, -42, 4, 5], [122, 12, 3, 5]]

const mapTexture = () =>
  cachedOnceFontsLoad('kural-globe-map', () =>
    makeTexture(2048, 1024, (ctx, W, H) => {
      const px = ([lon, lat]) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H]
      const sea = ctx.createLinearGradient(0, 0, 0, H)
      sea.addColorStop(0, '#d2ae74')
      sea.addColorStop(0.5, '#efd8a6')
      sea.addColorStop(1, '#c9a468')
      ctx.fillStyle = sea
      ctx.fillRect(0, 0, W, H)
      // the parchment's fine mottling
      let seed = 41
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      for (let i = 0; i < 700; i++) {
        const [x, y, r] = [rnd() * W, rnd() * H, 12 + rnd() * 48]
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, rnd() > 0.5 ? 'rgba(120,80,30,0.06)' : 'rgba(255,240,205,0.08)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      ctx.strokeStyle = 'rgba(122,82,30,0.32)'
      ctx.lineWidth = 2
      for (let lat = -75; lat <= 75; lat += 15) {
        ctx.beginPath()
        ctx.moveTo(0, px([0, lat])[1])
        ctx.lineTo(W, px([0, lat])[1])
        ctx.stroke()
      }
      for (let lon = -180; lon < 180; lon += 15) {
        ctx.beginPath()
        ctx.moveTo(px([lon, 0])[0], 0)
        ctx.lineTo(px([lon, 0])[0], H)
        ctx.stroke()
      }
      const land = ctx.createLinearGradient(0, 0, 0, H)
      land.addColorStop(0, '#c88f2c')
      land.addColorStop(0.5, '#e6b23f')
      land.addColorStop(1, '#bd8526')
      ctx.fillStyle = land
      ctx.strokeStyle = '#8a5d18'
      ctx.lineWidth = 3
      for (const coast of LANDS) {
        ctx.beginPath()
        coast.forEach((point, i) => ctx[i ? 'lineTo' : 'moveTo'](...px(point)))
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
      for (const [lon, lat, a, b] of ISLES) {
        ctx.beginPath()
        ctx.ellipse(...px([lon, lat]), (a / 360) * W, (b / 180) * H, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }),
  )

function metalGradient(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, '#f6d68a')
  g.addColorStop(0.5, '#d9a441')
  g.addColorStop(1, '#a9741f')
  return g
}

// The meridian ring seen face-on, with its band of engraved scrolls. RingGeometry's
// texture coordinates lay this flat across the ring.
const ringTexture = () =>
  cachedOnceFontsLoad('kural-globe-ring', () =>
    makeTexture(1024, 1024, (ctx, W) => {
      const c = W / 2
      const k = c / RING.outer
      ctx.fillStyle = metalGradient(ctx, 0, 0, W, W)
      ctx.fillRect(0, 0, W, W)
      const mid = ((RING.inner + RING.outer) / 2) * k
      ctx.strokeStyle = '#6d4510'
      ctx.lineWidth = 3
      for (const r of [RING.inner + 0.012, RING.outer - 0.012]) {
        ctx.beginPath()
        ctx.arc(c, c, r * k, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.lineWidth = 3.2
      const count = 44
      for (let i = 0; i < count; i++) {
        ctx.save()
        ctx.translate(c, c)
        ctx.rotate((i / count) * Math.PI * 2)
        ctx.translate(0, -mid)
        ctx.beginPath()
        ctx.arc(-9, 0, 11, 0.2, Math.PI * 1.6)
        ctx.moveTo(4, 7)
        ctx.quadraticCurveTo(16, -12, 30, 2)
        ctx.stroke()
        ctx.restore()
      }
    }),
  )

// A band of gold lotus leaves on teak, for the base. Repeats around it.
const lotusBandTexture = () =>
  cachedOnceFontsLoad('kural-globe-lotus-band', () => {
    const t = makeTexture(256, 128, (ctx, W, H) => {
      ctx.fillStyle = TEAK
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = metalGradient(ctx, 0, 0, 0, H)
      for (const [x, w, h] of [[W * 0.25, 42, 96], [W * 0.75, 42, 96], [0, 34, 66], [W / 2, 34, 66], [W, 34, 66]]) {
        ctx.beginPath()
        ctx.moveTo(x - w, H)
        ctx.quadraticCurveTo(x - w * 0.8, H - h * 0.65, x, H - h)
        ctx.quadraticCurveTo(x + w * 0.8, H - h * 0.65, x + w, H)
        ctx.closePath()
        ctx.fill()
      }
    })
    t.wrapS = THREE.RepeatWrapping
    t.repeat.set(10, 1)
    return t
  })

// x and y as fractions of the sphere's radius, measured from the design; w is the width.
const PLATE_H = 0.235
const PLATES = [
  { text: 'தமிழ்', font: `700 66px ${FONT_TAMIL}`, x: -0.37, y: 0.54, w: 0.62 },
  { text: 'English', font: `600 66px ${SERIF}`, x: 0.37, y: 0.54, w: 0.62 },
  { text: 'हिन्दी', font: `600 66px "Nirmala UI", "Noto Sans Devanagari", sans-serif`, x: 0, y: 0.235, w: 0.74 },
  { text: 'Français', font: `600 66px ${SERIF}`, x: -0.41, y: -0.075, w: 0.74 },
  { text: 'Deutsch', font: `600 66px ${SERIF}`, x: 0.41, y: -0.075, w: 0.74 },
  { text: 'Español', font: `600 66px ${SERIF}`, x: -0.38, y: -0.39, w: 0.68 },
  { text: 'العربية', font: `600 64px "Segoe UI", Tahoma, sans-serif`, x: 0.38, y: -0.39, w: 0.68 },
]
const CELL = { w: 512, h: 160 }

// All seven plates in one picture: mahogany, gold leaf edge, a small flower beneath the name.
const platesTexture = () =>
  cachedOnceFontsLoad('kural-globe-plates', () =>
    makeTexture(CELL.w * 2, CELL.h * 4, (ctx) => {
      PLATES.forEach(({ text, font }, i) => {
        const ox = (i % 2) * CELL.w
        const oy = Math.floor(i / 2) * CELL.h
        const [w, h] = [CELL.w - 16, CELL.h - 16]
        const [x, y] = [ox + 8, oy + 8]
        const notch = 22
        ctx.beginPath()
        ctx.moveTo(x + notch, y)
        ctx.lineTo(x + w - notch, y)
        ctx.lineTo(x + w, y + notch)
        ctx.lineTo(x + w, y + h - notch)
        ctx.lineTo(x + w - notch, y + h)
        ctx.lineTo(x + notch, y + h)
        ctx.lineTo(x, y + h - notch)
        ctx.lineTo(x, y + notch)
        ctx.closePath()
        ctx.fillStyle = '#2f150b'
        ctx.fill()
        ctx.strokeStyle = '#efc877'
        ctx.lineWidth = 8
        ctx.stroke()
        const cx = ox + CELL.w / 2
        ctx.fillStyle = '#fff4dc'
        ctx.font = font
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, cx, oy + CELL.h * 0.42, w - 44)
        // the flourish
        const fy = oy + CELL.h * 0.83
        ctx.strokeStyle = '#d9a956'
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.moveTo(cx - 88, fy)
        ctx.lineTo(cx - 24, fy)
        ctx.moveTo(cx + 24, fy)
        ctx.lineTo(cx + 88, fy)
        ctx.stroke()
        ctx.fillStyle = '#efc877'
        for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
          ctx.save()
          ctx.translate(cx, fy + 8)
          ctx.rotate(a)
          ctx.beginPath()
          ctx.ellipse(0, -10, 4.5, 11, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      })
    }),
  )

/* ---------- geometry ---------- */

const lathe = (points, segments = 40) =>
  new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  )

// One mesh for the seven plates, each laid over the curve of the sphere.
function platesGeometry() {
  const lift = R + 0.012
  return mergeGeometries(
    PLATES.map(({ x, y, w }, i) => {
      const g = new THREE.PlaneGeometry(w * R, PLATE_H * R, 12, 4)
      const pos = g.attributes.position
      const uv = g.attributes.uv
      const [cols, rows] = [2, 4]
      const col = i % cols
      const row = Math.floor(i / cols)
      for (let v = 0; v < pos.count; v++) {
        const px = pos.getX(v) + x * R
        const py = pos.getY(v) + y * R
        pos.setXYZ(v, px, py, Math.sqrt(Math.max(lift * lift - px * px - py * py, 0.0004)))
        uv.setXY(v, (col + uv.getX(v)) / cols, 1 - (row + 1 - uv.getY(v)) / rows)
      }
      return g
    }),
  )
}

// The crest over the ring, as a shape: five lotus petals and a scroll either side.
function crestGeometry() {
  const petal = (angle, length, width) => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(width, length * 0.35, width * 0.7, length * 0.8, 0, length)
    s.bezierCurveTo(-width * 0.7, length * 0.8, -width, length * 0.35, 0, 0)
    return new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false, curveSegments: 10 }).rotateZ(angle).translate(0, 0, -0.011)
  }
  const parts = [petal(-0.95, 0.12, 0.03), petal(0.95, 0.12, 0.03), petal(-0.48, 0.17, 0.035), petal(0.48, 0.17, 0.035), petal(0, 0.21, 0.04)]
  for (const side of [-1, 1]) parts.push(new THREE.TorusGeometry(0.038, 0.011, 8, 24, Math.PI * 1.45).rotateZ(side > 0 ? -0.9 : Math.PI * 0.55 - 0.1).translate(side * 0.135, 0.022, 0))
  return mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))
}

/* ---------- the globe ---------- */

const M = (props) => <mesh castShadow={false} receiveShadow={false} {...props} />

// Everything that doesn't move. The stand is real geometry; the light on it is the room's.
const Mount = memo(function Mount({ brass, face }) {
  const lotus = useMemo(() => lotusBandTexture(), [])
  const parts = useMemo(
    () => ({
      teak: lathe([[0, 0.02], [0.46, 0.02], [0.47, 0.05], [0.47, 0.12], [0.42, 0.13], [0.42, 0.18], [0.33, 0.2], [0.32, 0.24], [0.28, 0.25], [0, 0.25]]),
      trims: mergeGeometries(
        [
          [[0, 0], [0.5, 0], [0.505, 0.012], [0.49, 0.03], [0, 0.03]],
          [[0.41, 0.118], [0.45, 0.122], [0.45, 0.138], [0.41, 0.142]],
          [[0.3, 0.19], [0.345, 0.195], [0.345, 0.212], [0.3, 0.216]],
          [[0, 0.25], [0.2, 0.25], [0.205, 0.27], [0.17, 0.29], [0, 0.29]],
          // the turned spindle, up to the cradle under the ring
          [[0.13, 0.29], [0.1, 0.31], [0.07, 0.34], [0.055, 0.4], [0.05, 0.44], [0.062, 0.46], [0.08, 0.475], [0.062, 0.49], [0.042, 0.52], [0.038, 0.57], [0.05, 0.59], [0.068, 0.6], [0.05, 0.615], [0.075, 0.645], [0.12, 0.68], [0.15, 0.7], [0.1, 0.71], [0, 0.71]],
        ].map((profile) => lathe(profile).toNonIndexed()),
      ),
      band: new THREE.CylinderGeometry(0.475, 0.475, 0.07, 48, 1, true).translate(0, 0.085, 0),
      crest: crestGeometry(),
    }),
    [],
  )
  return (
    <Frozen>
      <M geometry={parts.teak}>
        <meshStandardMaterial color={TEAK} roughness={0.32} metalness={0.15} emissive="#2a1208" emissiveIntensity={0.7} side={THREE.DoubleSide} />
      </M>
      <M geometry={parts.band}>
        <meshBasicMaterial map={lotus} toneMapped={false} />
      </M>
      <M geometry={parts.trims} material={brass} />
      <group position-y={CENTER_Y}>
        <M material={face}>
          <ringGeometry args={[RING.inner, RING.outer, 96]} />
        </M>
        {[RING.inner, RING.outer].map((r) => (
          <M key={r} material={brass}>
            <torusGeometry args={[r, 0.012, 8, 96]} />
          </M>
        ))}
        {/* the crest at the peak, and a pivot at each side */}
        <M geometry={parts.crest} material={brass} position-y={RING.outer - 0.005} />
        {[-1, 1].map((side) => (
          <group key={side} position-x={side * (RING.outer + 0.012)}>
            <M material={brass} rotation-z={Math.PI / 4}>
              <boxGeometry args={[0.1, 0.1, 0.03]} />
            </M>
            <M material={brass} position-x={side * 0.075} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.022, 0.022, 0.09, 12]} />
            </M>
            <M material={brass} position-x={side * 0.13}>
              <sphereGeometry args={[0.03, 16, 12]} />
            </M>
          </group>
        ))}
      </group>
    </Frozen>
  )
})

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// A material's resting glow, with the hover highlight added on top of it by `t`.
function setGlow(material, { color, intensity }, t) {
  const add = HOVER_INTENSITY * t
  material.emissive.setRGB(color.r * intensity + HOVER_COLOR.r * add, color.g * intensity + HOVER_COLOR.g * add, color.b * intensity + HOVER_COLOR.b * add)
  material.emissiveIntensity = 1
}

export default function TirukkuralGlobe({ interactive, onSelect }) {
  const [hovered, setHovered] = useState(false)
  const active = hovered && interactive
  useCursor(active)
  const meshRef = useRef()
  const glow = useRef(0)
  const reduced = useMemo(() => still(), [])
  const plates = useMemo(() => platesTexture(), [])
  const platesGeo = useMemo(() => platesGeometry(), [])
  const materials = useMemo(() => {
    const map = mapTexture()
    const shine = { metalness: 0.88, roughness: 0.3, envMapIntensity: 0.6 }
    return {
      sphere: new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.38 }),
      brass: new THREE.MeshStandardMaterial({ color: '#e8b64e', emissive: '#9a6a1c', emissiveIntensity: 0.7, side: THREE.DoubleSide, ...shine }),
      face: new THREE.MeshStandardMaterial({ map: ringTexture(), emissive: '#ffffff', emissiveMap: ringTexture(), emissiveIntensity: 0.5, side: THREE.DoubleSide, ...shine }),
    }
  }, [])
  const rest = useMemo(
    () => [
      [materials.sphere, { color: new THREE.Color('#ffffff'), intensity: 0.38 }],
      [materials.brass, { color: new THREE.Color('#9a6a1c'), intensity: 0.7 }],
      [materials.face, { color: new THREE.Color('#ffffff'), intensity: 0.5 }],
    ],
    [materials],
  )
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (!reduced) meshRef.current.rotation.y += SPIN * dt
    const next = THREE.MathUtils.damp(glow.current, active ? 1 : 0, 10, dt)
    if (Math.abs(next - glow.current) > 0.001) {
      glow.current = next
      for (const [material, resting] of rest) setGlow(material, resting, next)
    }
  })
  return (
    <group
      position-z={0.62}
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
        onSelect('tirukkural')
      }}
    >
      <Mount brass={materials.brass} face={materials.face} />
      <group position-y={CENTER_Y}>
        <M ref={meshRef} material={materials.sphere} rotation-y={FACE_INDIA} raycast={() => null}>
          <sphereGeometry args={[R, 48, 32]} />
        </M>
        <M geometry={platesGeo} raycast={() => null}>
          <meshBasicMaterial map={plates} transparent alphaTest={0.3} toneMapped={false} />
        </M>
        {/* what the pointer actually tests against: simple, whatever the detail above */}
        <M>
          <circleGeometry args={[RING.outer + 0.05, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </M>
      </group>
      <M position-y={0.35}>
        <cylinderGeometry args={[0.5, 0.5, 0.7, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </M>
    </group>
  )
}

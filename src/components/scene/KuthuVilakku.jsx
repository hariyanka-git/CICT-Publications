import { memo, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LAMP_WICK } from './geometry'
import { budGeometry } from './lotus'
import { glowTexture } from './textures'

// Traditional standing brass lamps: a carved saucer base, a turned stem, the wick
// dish with its five spouts, and the Annapakshi crest. Dimensions are metres at
// scale 1. A set of lamps is one instanced mesh, and all their flames one set of
// points flickering in the shader, however many stand in the scene. The warm light
// on nearby surfaces is drawn (`glows`), with LightRig's two real lamp lights
// following whichever lamps are closest to the visitor.

const HEIGHT = 0.97 // top of the turned part, where the crest stands
const CREST_SCALE = 0.72

// [radius, y], base to finial
const PROFILE = [
  [0, 0], [0.17, 0], [0.19, 0.012], [0.19, 0.024], [0.15, 0.03], [0.105, 0.035], [0.09, 0.06], [0.07, 0.1], [0.045, 0.16], [0.03, 0.2],
  [0.036, 0.215], [0.05, 0.225], [0.036, 0.24], [0.026, 0.27], [0.034, 0.29], [0.026, 0.31], [0.024, 0.33],
  [0.034, 0.37], [0.05, 0.42], [0.05, 0.47], [0.034, 0.52], [0.024, 0.55], [0.038, 0.565], [0.024, 0.58], [0.024, 0.61],
  [0.034, 0.625], [0.045, 0.64], [0.034, 0.655], [0.024, 0.68], [0.03, 0.7], [0.05, 0.72],
  [0.11, 0.74], [0.2, 0.77], [0.235, 0.79], [0.235, 0.8], [0.2, 0.795], [0.06, 0.77],
  [0.03, 0.78], [0.035, 0.82], [0.05, 0.85], [0.035, 0.88], [0.022, 0.92], [0.03, 0.94], [0.018, 0.96], [0, HEIGHT],
]
const SPOUTS = 5
const SPOUT_R = 0.245
const spoutAngle = (i) => (i / SPOUTS) * Math.PI * 2 + Math.PI / 10
const FLAME = { size: 0.13, y: LAMP_WICK + 0.035 }
const HALO = { size: 0.95, y: LAMP_WICK + 0.03 }

// The Annapakshi in profile, facing +x: its neck arched, beak dipped, tail raised.
function birdShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.03, 0)
  s.bezierCurveTo(0.02, 0, 0.07, 0.02, 0.09, 0.06)
  s.bezierCurveTo(0.11, 0.1, 0.1, 0.14, 0.085, 0.17)
  s.bezierCurveTo(0.08, 0.19, 0.095, 0.2, 0.115, 0.19)
  s.lineTo(0.155, 0.165)
  s.bezierCurveTo(0.135, 0.205, 0.11, 0.235, 0.08, 0.235)
  s.bezierCurveTo(0.065, 0.25, 0.05, 0.262, 0.038, 0.27)
  s.bezierCurveTo(0.045, 0.245, 0.04, 0.232, 0.04, 0.22)
  s.bezierCurveTo(0.03, 0.19, 0.035, 0.15, 0.03, 0.13)
  s.bezierCurveTo(0.015, 0.12, -0.01, 0.12, -0.03, 0.14)
  s.bezierCurveTo(-0.06, 0.2, -0.1, 0.26, -0.15, 0.27)
  s.bezierCurveTo(-0.2, 0.27, -0.21, 0.22, -0.18, 0.2)
  s.bezierCurveTo(-0.17, 0.23, -0.15, 0.23, -0.14, 0.21)
  s.bezierCurveTo(-0.17, 0.18, -0.2, 0.12, -0.19, 0.08)
  s.bezierCurveTo(-0.15, 0.04, -0.08, 0, -0.03, 0)
  return s
}

function wingShape() {
  const s = new THREE.Shape()
  s.moveTo(0.05, 0.08)
  s.bezierCurveTo(0.03, 0.12, -0.05, 0.12, -0.12, 0.1)
  s.bezierCurveTo(-0.09, 0.05, -0.02, 0.03, 0.05, 0.08)
  return s
}

// A plain spot on the texture, for parts without engraving.
const PLAIN_V = 0.72

// `crest`: 'bird' (the Annapakshi) or 'lotus' (a gold lotus bud, as on the atrium's
// lamps by the book's stand)
function lampGeometry(crest) {
  const lathe = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40).toNonIndexed()
  // the texture runs up the lamp's height
  const pos = lathe.getAttribute('position')
  const uv = lathe.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) uv.setY(i, pos.getY(i) / HEIGHT)
  const extrude = (shape, depth, bevel) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 12 })
  const parts = [lathe]
  if (crest === 'lotus') {
    // two crossed buds, so it reads from every side
    for (const a of [0, Math.PI / 2]) {
      const bud = budGeometry().scale(0.17, 0.17, 0.12).translate(0, HEIGHT + 0.07, 0).rotateY(a).toNonIndexed()
      bud.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(bud.getAttribute('position').count * 2), 2))
      parts.push(bud)
    }
  } else {
    const bird = extrude(birdShape(), 0.022, 0.006).translate(0, 0, -0.011)
    parts.push(bird)
    for (const z of [0.018, -0.026]) parts.push(extrude(wingShape(), 0.008, 0.003).translate(0, 0, z))
    // the crest stands on the finial
    for (const part of parts.slice(1, 4)) part.scale(CREST_SCALE, CREST_SCALE, 1).translate(0, HEIGHT - 0.012, 0)
  }
  for (let i = 0; i < SPOUTS; i++) {
    const spout = new THREE.SphereGeometry(1, 16, 8).scale(0.052, 0.012, 0.032).translate(SPOUT_R, LAMP_WICK, 0).rotateY(spoutAngle(i))
    parts.push(spout.toNonIndexed())
  }
  for (const part of parts.slice(1)) {
    const v = part.getAttribute('uv')
    for (let i = 0; i < v.count; i++) v.setXY(i, 0.5, PLAIN_V)
  }
  return mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))
}

// Polished brass with the base and stem's chased scrollwork.
function brassMap() {
  const [W, H] = [512, 1024]
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H })
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#f0c668')
  g.addColorStop(0.5, '#e2b050')
  g.addColorStop(1, '#efc364')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const yAt = (height) => H * (1 - height / HEIGHT)
  const band = (from, to, repeats) => {
    const [top, bottom] = [yAt(to), yAt(from)]
    const h = bottom - top
    const w = W / repeats
    ctx.strokeStyle = 'rgba(92, 54, 14, 0.82)'
    ctx.lineWidth = Math.max(1.4, w / 16)
    ctx.lineCap = 'round'
    for (let i = 0; i < repeats; i++) {
      const x = i * w
      ctx.beginPath()
      ctx.moveTo(x + w / 2, bottom)
      ctx.bezierCurveTo(x + w * 0.05, bottom - h * 0.3, x + w * 0.95, top + h * 0.3, x + w / 2, top)
      ctx.moveTo(x + w / 2, bottom)
      ctx.bezierCurveTo(x + w * 0.95, bottom - h * 0.3, x + w * 0.05, top + h * 0.3, x + w / 2, top)
      ctx.moveTo(x, bottom - h * 0.5)
      ctx.quadraticCurveTo(x + w * 0.5, bottom - h * 0.72, x + w, bottom - h * 0.5)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(92, 54, 14, 0.7)'
    ctx.fillRect(0, top, W, 2.5)
    ctx.fillRect(0, bottom - 2.5, W, 2.5)
  }
  band(0.05, 0.19, 10)
  band(0.38, 0.51, 6)
  band(0.73, 0.77, 16)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

const FLAME_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aHalo;
  uniform float uTime;
  uniform float uHeight;
  varying float vFlicker;
  varying float vSway;
  varying float vHalo;
  void main() {
    float t = uTime + aPhase;
    vFlicker = 0.84 + 0.1 * sin(t * 7.3) + 0.06 * sin(t * 13.1 + 1.7);
    vSway = sin(t * 3.1) * 0.12 + sin(t * 8.7) * 0.05;
    vHalo = aHalo;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = aSize * (0.94 + 0.06 * vFlicker) * projectionMatrix[1][1] * uHeight * 0.5 / -view.z;
  }
`
const FLAME_FRAGMENT = `
  varying float vFlicker;
  varying float vSway;
  varying float vHalo;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    if (vHalo > 0.5) {
      float a = pow(max(1.0 - length(p), 0.0), 2.4) * 0.42 * vFlicker;
      gl_FragColor = vec4(vec3(1.0, 0.56, 0.16) * a, 1.0);
      return;
    }
    float height = 1.0 - gl_PointCoord.y; // 0 at the wick, 1 at the tip
    float x = p.x - vSway * height;
    float width = 0.62 * pow(max(1.0 - height, 0.0), 0.62) * pow(max(height, 0.0), 0.34);
    float d = abs(x) / max(width, 0.001);
    float body = smoothstep(1.0, 0.25, d) * smoothstep(0.0, 0.08, height);
    vec3 colour = mix(vec3(1.0, 0.48, 0.08), vec3(1.0, 0.93, 0.68), smoothstep(0.85, 0.15, d) * smoothstep(0.85, 0.2, height));
    gl_FragColor = vec4(colour * body * vFlicker, 1.0);
  }
`

function flameGeometry(lamps) {
  const [positions, sizes, phases, halos] = [[], [], [], []]
  lamps.forEach(({ position: [x, y, z], scale = 1 }, l) => {
    for (let i = 0; i < SPOUTS; i++) {
      const a = spoutAngle(i)
      positions.push(x + Math.cos(a) * SPOUT_R * scale, y + FLAME.y * scale, z - Math.sin(a) * SPOUT_R * scale)
      sizes.push(FLAME.size * scale)
      phases.push(l * 2.3 + i * 1.7)
      halos.push(0)
    }
    positions.push(x, y + HALO.y * scale, z)
    sizes.push(HALO.size * scale)
    phases.push(l * 1.1)
    halos.push(1)
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1))
  g.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1))
  g.setAttribute('aHalo', new THREE.Float32BufferAttribute(halos, 1))
  return g
}

// The pools of light on the floor and the walls: [x, y, z, size, 'floor' | yaw].
function glowGeometry(glows) {
  return mergeGeometries(
    glows.map(([x, y, z, size, facing]) => {
      const plane = new THREE.PlaneGeometry(size, size)
      if (facing === 'floor') plane.rotateX(-Math.PI / 2)
      else plane.rotateY(facing)
      return plane.translate(x, y, z)
    }),
  )
}

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * A set of lit lamps. `lamps` lists { position, scale, yaw }, position being where
 * the base stands; `glows` lists the warm pools they throw (see glowGeometry).
 */
function KuthuVilakku({ lamps, glows = [], crest = 'bird' }) {
  const body = useRef()
  const geometry = useMemo(() => lampGeometry(crest), [crest])
  const map = useMemo(() => brassMap(), [])
  const flames = useMemo(() => flameGeometry(lamps), [lamps])
  const pools = useMemo(() => (glows.length ? glowGeometry(glows) : null), [glows])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uHeight: { value: 800 } }), [])
  const reduced = useMemo(() => still(), [])
  const flameMaterial = useRef()

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    lamps.forEach(({ position, scale = 1, yaw = 0 }, i) => {
      dummy.position.set(...position)
      dummy.rotation.y = yaw
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      body.current.setMatrixAt(i, dummy.matrix)
    })
    body.current.instanceMatrix.needsUpdate = true
  }, [lamps])

  useFrame(({ clock, size, viewport }) => {
    const { uTime, uHeight } = flameMaterial.current.uniforms
    if (!reduced) uTime.value = clock.elapsedTime
    uHeight.value = size.height * viewport.dpr
  })

  return (
    <group>
      <instancedMesh ref={body} args={[geometry, undefined, lamps.length]} castShadow={false} receiveShadow={false}>
        <meshStandardMaterial map={map} color="#ffe2a8" metalness={0.92} roughness={0.3} emissive="#a86c1c" emissiveMap={map} emissiveIntensity={0.42} />
      </instancedMesh>
      <points geometry={flames} frustumCulled={false} raycast={() => null}>
        <shaderMaterial ref={flameMaterial} vertexShader={FLAME_VERTEX} fragmentShader={FLAME_FRAGMENT} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      {pools && (
        <mesh geometry={pools} raycast={() => null} castShadow={false} receiveShadow={false}>
          <meshBasicMaterial map={glowTexture()} color={[1, 0.58, 0.16]} transparent opacity={0.62} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

export default memo(KuthuVilakku)

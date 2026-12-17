import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import Frozen from '../Frozen'
import KuthuVilakku from '../KuthuVilakku'
import { RoomShell, Strip, Tooltip } from './shared'
import { useImageTexture } from './useImageTexture'
import { ROOM, VIDEO_SCREEN } from '../geometry'
import { glowTexture, woodPanelTexture } from '../textures'
import { carpetTexture, curtainTexture, headrestTexture, screenCardTexture } from './videosRoomArt'
import { videoById } from '../../../data/videosData'
import { enterFullscreen, getVideoElement, probeVideos, stopVideo, toggleVideo, useVideoPlayer } from '../../../utils/videoPlayer'
import { playSFX } from '../../../utils/AudioManager'

// The Video Archive: a traditional Tamil preview auditorium, its own room off
// the Hall of Knowledge (the fourth door on the left). A 16:9 screen under
// a carved teak arch with a gold lotus, on a stage between brass lamps; two
// blocks of brown leather seats with maroon lotus headrests either side of a
// red, gold-bordered aisle; cream marble walls with carved panels (a dancer and a
// gopuram, a mridangam and a gopuram) between bronze sconces under a gold
// frieze; a coffered teak ceiling with a gold lotus medallion. The props are
// prepared from the art in public/ui/videos (npm run extract:videos).
//
// The room is the Video Archive's theatre: the visitor picks a film in the
// gallery (components/VideoGallery.jsx) and it plays here on the big screen
// (utils/videoPlayer.js), with its controls in the bar along the foot of the
// page (components/TheatreBar.jsx); clicking the screen plays or pauses. The
// music falls silent while a film plays, and comes back when it pauses, ends
// or the visitor leaves.

const ART = {
  arch: { url: '/ui/videos/arch-cut.png', aspect: 2.4548 },
  sconce: { url: '/ui/videos/sconce-cut.png', aspect: 0.4608 },
  frieze: { url: '/ui/videos/frieze.jpg', aspect: 12.3526 },
  ceiling: { url: '/ui/videos/ceiling.jpg' },
  dancer: { url: '/ui/videos/relief-dancer.png', aspect: 1 / 3 },
  drum: { url: '/ui/videos/relief-drum.png', aspect: 1 / 3 },
}

const BACK_Z = ROOM.z1
const HALF_W = ROOM.w / 2
const DEPTH = ROOM.z0 - ROOM.z1
const MID_Z = (ROOM.z0 + ROOM.z1) / 2
const STAGE = { front: BACK_Z + 1.8, h: 0.5 }
// the arch stands on the stage, nearly the room's width
const ARCH = { w: 11.8, z: BACK_Z + 0.35 }
ARCH.h = ARCH.w / ART.arch.aspect
// The big screen stands at the back of the stage, inside the proscenium: its
// top edge just under the arch's lotus plaque, its sides tucked behind the red
// curtains. Front to back (towards −z): arch, curtains, screen, its black
// backing (at least 5 cm behind, so the two never fight over the same depth).
// (its size and place live in geometry.js, which aims the theatre's cameras at it)
const SCREEN = VIDEO_SCREEN
const BACKING_Z = SCREEN.z - 0.06
// the curtains overlap each side of the screen by this much
const CURTAIN = { w: 1.9, overlap: 0.15, z: BACK_Z + 0.22 }
const FRIEZE = { h: 0.42, y: ROOM.h - 0.45 }
const RELIEF = { h: 4.5, z: -9.45 }
const SCONCE = { h: 1.25, y: 3.1, z: [-6.6, -12.3] }
// seats face the stage (−z): seven rows, five seats either side of the aisle
const ROWS = Array.from({ length: 7 }, (_, i) => -11.6 + i * 1.05)
const SEAT_XS = [0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((s) => s * (1.25 + i * 0.8)))
const AISLE = { w: 1.7, from: STAGE.front + 0.5, to: ROOM.z0 }

const GLOW = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }

// A picture from public/ui/videos, lit as painted. Double-sided, so a mirrored
// one (negative scale) still faces the room.
function Picture({ url, args, position, rotation, scale, configure }) {
  const map = useImageTexture(url, configure)
  if (!map) return null
  return (
    <mesh key={map.uuid} position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={args} />
      <meshBasicMaterial map={map} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

/* ---------- walls, ceiling, floor ---------- */

// the frieze repeats at its own proportions along each wall
const friezeRepeat = (length) => (t) => {
  t.wrapS = THREE.RepeatWrapping
  t.repeat.set(length / (FRIEZE.h * ART.frieze.aspect), 1)
}
const SIDE_FRIEZE = friezeRepeat(DEPTH)
const END_FRIEZE = friezeRepeat(ROOM.w)

function Walls() {
  return (
    <group>
      {/* the gold frieze round the top of the walls, a warm LED line under it */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Picture url={ART.frieze.url} configure={SIDE_FRIEZE} args={[DEPTH, FRIEZE.h]} position={[s * (HALF_W - 0.02), FRIEZE.y, MID_Z]} rotation={[0, -s * (Math.PI / 2), 0]} />
          <Strip position={[s * (HALF_W - 0.04), FRIEZE.y - FRIEZE.h / 2 - 0.03, MID_Z]} size={[0.02, 0.02, DEPTH]} />
        </group>
      ))}
      <Picture url={ART.frieze.url} configure={END_FRIEZE} args={[ROOM.w, FRIEZE.h]} position={[0, FRIEZE.y, BACK_Z + 0.02]} />
      <Picture url={ART.frieze.url} configure={END_FRIEZE} args={[ROOM.w, FRIEZE.h]} position={[0, FRIEZE.y, ROOM.z0 - 0.02]} rotation={[0, Math.PI, 0]} />
      {/* the carved panels, a warm glow behind each */}
      {[
        [-1, ART.dancer.url],
        [1, ART.drum.url],
      ].map(([s, url]) => (
        <group key={s} position={[s * (HALF_W - 0.03), 0.55 + RELIEF.h / 2, RELIEF.z]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <mesh position-z={-0.005}>
            <planeGeometry args={[RELIEF.h * 0.62, RELIEF.h * 1.15]} />
            <meshBasicMaterial map={glowTexture()} color={[1, 0.66, 0.32]} opacity={0.35} {...GLOW} />
          </mesh>
          <Picture url={url} args={[RELIEF.h * ART.dancer.aspect, RELIEF.h]} position={[0, 0, 0]} />
        </group>
      ))}
      {/* bronze sconces either side of each panel, every lamp hanging towards
          the stage (so the right-hand ones are mirrored) */}
      {[-1, 1].flatMap((s) =>
        SCONCE.z.map((z) => (
          <group key={`${s}${z}`} position={[s * (HALF_W - 0.03), SCONCE.y, z]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <mesh position={[0, -0.1, -0.005]}>
              <planeGeometry args={[1.8, 2.2]} />
              <meshBasicMaterial map={glowTexture()} color={[1, 0.62, 0.28]} opacity={0.4} {...GLOW} />
            </mesh>
            <Picture url={ART.sconce.url} args={[SCONCE.h * ART.sconce.aspect, SCONCE.h]} position={[0, 0, 0]} scale={[-s, 1, 1]} />
          </group>
        )),
      )}
    </group>
  )
}

function Ceiling() {
  const map = useImageTexture(ART.ceiling.url)
  return (
    <group>
      <mesh position={[0, ROOM.h - 0.005, MID_Z]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[ROOM.w, DEPTH]} />
        {map ? <meshBasicMaterial key={map.uuid} map={map} toneMapped={false} /> : <meshStandardMaterial color="#4a2a14" roughness={0.6} />}
      </mesh>
      {/* the medallion's light, falling on the seats */}
      <mesh position={[0, 0.02, MID_Z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.6, 0.3]} opacity={0.18} {...GLOW} />
      </mesh>
    </group>
  )
}

function Floor() {
  const runner = useMemo(() => carpetTexture((AISLE.to - AISLE.from) / AISLE.w), [])
  useEffect(() => () => runner.dispose(), [runner])
  return (
    <group>
      <mesh position={[0, 0.002, MID_Z]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[ROOM.w, DEPTH]} />
        <meshStandardMaterial color="#4a1714" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.006, (AISLE.from + AISLE.to) / 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[AISLE.w, AISLE.to - AISLE.from]} />
        <meshStandardMaterial map={runner} roughness={0.85} />
      </mesh>
    </group>
  )
}

/* ---------- the stage ---------- */

const LAMPS = [-1, 1].map((s) => ({ position: [s * 3.9, STAGE.h, STAGE.front - 0.35], scale: 1.1, yaw: s > 0 ? Math.PI : 0 }))
const LAMP_GLOWS = LAMPS.map(({ position: [x, y, z] }) => [x, y + 0.01, z, 1.6, 'floor'])

const Stage = memo(function Stage() {
  const wood = useMemo(() => woodPanelTexture(3), [])
  const drapes = useMemo(() => curtainTexture(), [])
  const depth = STAGE.front - BACK_Z
  return (
    <group>
      <Frozen>
        <mesh position={[0, STAGE.h / 2, BACK_Z + depth / 2]}>
          <boxGeometry args={[ROOM.w - 0.1, STAGE.h, depth]} />
          <meshStandardMaterial map={wood} color="#7a4a26" roughness={0.45} />
        </mesh>
        {/* two steps down the middle to the aisle */}
        {[0, 1].map((i) => (
          <mesh key={i} position={[0, ((STAGE.h / 3) * (2 - i)) / 2, STAGE.front + 0.2 + i * 0.2]}>
            <boxGeometry args={[3.2, (STAGE.h / 3) * (2 - i), 0.2]} />
            <meshStandardMaterial map={wood} color="#7a4a26" roughness={0.45} />
          </mesh>
        ))}
        <Strip position={[0, STAGE.h - 0.02, STAGE.front + 0.01]} size={[ROOM.w - 0.2, 0.025, 0.025]} />
        {/* maroon curtains in front of the screen's side edges, framing it,
            their tops behind the arch's beam */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (SCREEN.w / 2 - CURTAIN.overlap + CURTAIN.w / 2), STAGE.h + 2.2, CURTAIN.z]}>
            <planeGeometry args={[CURTAIN.w, 4.4]} />
            <meshStandardMaterial map={drapes} roughness={0.85} />
          </mesh>
        ))}
        {/* the screen's black backing, well behind it */}
        <mesh position={[0, SCREEN.y, BACKING_Z]}>
          <planeGeometry args={[SCREEN.w + 0.2, SCREEN.h + 0.2]} />
          <meshBasicMaterial color="#0d0907" />
        </mesh>
      </Frozen>
      <Picture url={ART.arch.url} args={[ARCH.w, ARCH.h]} position={[0, STAGE.h + ARCH.h / 2, ARCH.z]} />
      {/* the lotus plaque's glow */}
      <mesh position={[0, STAGE.h + ARCH.h * 0.86, ARCH.z - 0.02]}>
        <planeGeometry args={[2.6, 1.6]} />
        <meshBasicMaterial map={glowTexture()} color={[1, 0.7, 0.35]} opacity={0.45} {...GLOW} />
      </mesh>
      <KuthuVilakku lamps={LAMPS} glows={LAMP_GLOWS} />
    </group>
  )
})

// A video texture that uploads each new frame itself. three.js's VideoTexture
// waits for the browser's requestVideoFrameCallback, which doesn't fire for a
// <video> that isn't in the page (ours isn't): the film played, its timer ran,
// and the screen stayed black. The renderer calls update() each frame the
// texture is drawn; this uploads whenever the film has a frame
// (readyState ≥ HAVE_CURRENT_DATA) that hasn't been uploaded yet.
class LiveVideoTexture extends THREE.VideoTexture {
  update() {
    const video = this.image
    if (video.readyState < video.HAVE_CURRENT_DATA) return
    if (video.currentTime === this.uploadedTime && this.uploadedSrc === video.currentSrc) return
    this.uploadedTime = video.currentTime
    this.uploadedSrc = video.currentSrc
    this.needsUpdate = true
  }
}

// The screen: the film when one is under way, else the archive's card.
// Clicking it plays or pauses the chosen film; double-clicking shows the film
// full screen.
const DOUBLE_CLICK_MS = 260
function Screen({ interactive }) {
  const { currentId, started, playing, error, available, frameReady } = useVideoPlayer()
  const [hovered, setHovered] = useState(false)
  useCursor(hovered && interactive)
  const film = videoById(currentId)
  const ready = available[currentId] !== false
  const status = error ? 'error' : ready ? 'play' : 'soon'
  const card = screenCardTexture(film, status)
  // One texture for the room's lifetime, bound to the single shared <video>:
  // switching films only changes the element's source, never the texture.
  // No mipmaps (a video's frames change every frame), linear filtering.
  const video = getVideoElement()
  const footage = useMemo(() => {
    const t = new LiveVideoTexture(video)
    t.colorSpace = THREE.SRGBColorSpace
    t.minFilter = THREE.LinearFilter
    t.magFilter = THREE.LinearFilter
    t.generateMipmaps = false
    return t
  }, [video])
  // the screen's one material (unlit: see below), kept for the screen's life
  const materialRef = useRef(null)
  const clickTimer = useRef(0)
  useEffect(() => () => clearTimeout(clickTimer.current), [])
  // leaving the room stops the film, brings the music back and frees the texture
  useEffect(
    () => () => {
      stopVideo()
      footage.dispose()
    },
    [footage],
  )
  useEffect(() => probeVideos(), [])
  // the card stays up until the chosen film has a decoded frame to show, so
  // switching films (Kallanai → Sangam) never flashes an empty, black texture
  const showFilm = started && frameReady && !error
  const picture = showFilm ? footage : card
  // swapping between the card and the film changes the shader three.js needs
  useLayoutEffect(() => {
    if (materialRef.current) materialRef.current.needsUpdate = true
  }, [picture])
  return (
    <group position={[0, SCREEN.y, SCREEN.z]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (!interactive || e.delta > 6 || !ready) return
          // wait to see whether this is the first click of a double-click
          clearTimeout(clickTimer.current)
          clickTimer.current = setTimeout(() => {
            playSFX('click')
            toggleVideo()
          }, DOUBLE_CLICK_MS)
        }}
        onDoubleClick={(e) => {
          e.stopPropagation()
          clearTimeout(clickTimer.current)
          if (!interactive || !showFilm) return
          // straight from the double-click, which lets the browser go full screen
          enterFullscreen()
        }}
      >
        {/* a plain plane: UVs run (0, 0) at the bottom left to (1, 1) at the top right */}
        <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        {/* unlit, so the picture shows at its own brightness whatever the room's lights */}
        <meshBasicMaterial ref={materialRef} map={picture} toneMapped={false} side={THREE.FrontSide} />
      </mesh>
      {hovered && interactive && <Tooltip position={[0, SCREEN.h / 2 + 0.25, 0]}>{!ready ? 'This film is being prepared' : `${playing ? 'Pause' : 'Play'}${showFilm ? ' · double-click for full screen' : ''}`}</Tooltip>}
    </group>
  )
}

/* ---------- seating ---------- */

const SEAT_BACK_TILT = 0.14
const UP = new THREE.Vector3(0, Math.cos(SEAT_BACK_TILT), Math.sin(SEAT_BACK_TILT))
const OUT = new THREE.Vector3(0, -Math.sin(SEAT_BACK_TILT), Math.cos(SEAT_BACK_TILT))
const BACK_CENTRE = new THREE.Vector3(0, 0.88, 0.3)
const COVER_CENTRE = BACK_CENTRE.clone().addScaledVector(UP, 0.22).addScaledVector(OUT, 0.075)

// Every seat's parts as [position, size, tilt], so each part is one instanced mesh.
function seatParts() {
  const parts = { base: [], cushion: [], back: [], arm: [], cover: [] }
  for (const z of ROWS) {
    for (const x of SEAT_XS) {
      parts.base.push([[x, 0.15, z], [0.48, 0.3, 0.44], 0])
      parts.cushion.push([[x, 0.42, z], [0.62, 0.16, 0.56], 0])
      parts.back.push([[x, BACK_CENTRE.y, z + BACK_CENTRE.z], [0.62, 0.82, 0.14], SEAT_BACK_TILT])
      for (const s of [-1, 1]) parts.arm.push([[x + s * 0.36, 0.58, z + 0.02], [0.08, 0.22, 0.6], 0])
      parts.cover.push([[x, COVER_CENTRE.y, z + COVER_CENTRE.z], [0.5, 0.34, 1], SEAT_BACK_TILT])
    }
  }
  return parts
}
const SEAT_PARTS = seatParts()

function Instances({ items, geometry, material }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    items.forEach(([p, s, tilt], i) => {
      ref.current.setMatrixAt(i, m.compose(new THREE.Vector3(...p), q.setFromEuler(e.set(tilt, 0, 0)), new THREE.Vector3(...s)))
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} />
}

const Seats = memo(function Seats() {
  const m = useMemo(() => {
    const cover = headrestTexture()
    return {
      box: new THREE.BoxGeometry(),
      plane: new THREE.PlaneGeometry(),
      leather: new THREE.MeshStandardMaterial({ color: '#8a5530', roughness: 0.5, metalness: 0.05 }),
      base: new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.6 }),
      cover: new THREE.MeshStandardMaterial({ map: cover, roughness: 0.8 }),
    }
  }, [])
  return (
    <group>
      <Instances items={SEAT_PARTS.base} geometry={m.box} material={m.base} />
      <Instances items={SEAT_PARTS.cushion} geometry={m.box} material={m.leather} />
      <Instances items={SEAT_PARTS.back} geometry={m.box} material={m.leather} />
      <Instances items={SEAT_PARTS.arm} geometry={m.box} material={m.leather} />
      <Instances items={SEAT_PARTS.cover} geometry={m.plane} material={m.cover} />
    </group>
  )
})

/* ---------- the room ---------- */

export default function VideosRoom({ interactive }) {
  return (
    <group>
      {/* the walls in the rooms' shared cream marble */}
      <RoomShell floorAndCeiling={false} cove={false} />
      <Frozen>
        <Floor />
        <Ceiling />
        <Walls />
      </Frozen>
      <Stage />
      <Screen interactive={interactive} />
      <Seats />
    </group>
  )
}

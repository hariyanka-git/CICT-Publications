import { Suspense, memo, use, useCallback, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, OrbitControls, PerformanceMonitor, useProgress } from '@react-three/drei'
import { AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import InstrumentModal from './InstrumentModal'
import GlassShowcases from './scene/GlassShowcase'
import Atrium from './scene/Atrium'
import Centerpiece from './scene/Centerpiece'
import Hallway from './scene/Hallway'
import Rooms from './scene/Rooms'
import Director from './scene/Director'
import LightRig from './scene/LightRig'
import WindowDisplay from './scene/WindowDisplay'
import { ATRIUM_HOME, ATRIUM_LOOK, ATRIUM_ORBIT, polar } from './scene/geometry'
import { IMAGE_CROPS, staticOverlay } from './scene/textures'

// The heavy pictures, loaded once here and handed down as props. The welcome
// page stays up until they are ready, so nothing pops in afterwards. A picture
// that fails to load gets a plain stand-in and a console warning: one bad file
// must never take the whole 3D world down.
const SHARED_IMAGES = {
  pillar: '/ui/room pillar.png',
  yazhi: '/ui/decor 2.png',
  veena: '/ui/decor 3.png',
  windowView: '/ui/cict-window-photo.jpg',
  logo: '/cict-logo.png',
}
const STAND_IN_COLOURS = { windowView: '#8dbdeb', logo: '#c9973f' }

function standIn(colour) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 4, height: 4 })
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 4, 4)
  return new THREE.CanvasTexture(canvas)
}

function prepareSharedImages({ pillar, windowView }) {
  // yazhi, veena and logo are only read as images, and never reach the GPU
  staticOverlay(pillar, IMAGE_CROPS.pillar)
  // seen from inside its cylinder: mirrored so the view reads the right way round
  staticOverlay(windowView)
  windowView.wrapS = THREE.RepeatWrapping
  windowView.repeat.x = -1
}

let sharedImages
function loadSharedImages() {
  const loader = new THREE.TextureLoader()
  const load = ([name, url]) =>
    new Promise((resolve) => {
      loader.load(
        url,
        (texture) => resolve([name, texture]),
        undefined,
        () => {
          console.warn(`Could not load ${url}; showing a plain stand-in.`)
          resolve([name, standIn(STAND_IN_COLOURS[name] ?? '#6e4c2c')])
        },
      )
    })
  sharedImages ??= Promise.all(Object.entries(SHARED_IMAGES).map(load)).then((entries) => {
    const images = Object.fromEntries(entries)
    prepareSharedImages(images)
    return images
  })
  return sharedImages
}

// Canvas-drawn text (signs, book pages, cards) needs the webfonts first.
function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    // Cinzel: the serif "CICT" title on the floating book's pages
    Promise.all([document.fonts.load('600 60px Outfit'), document.fonts.load('600 40px "Noto Serif Tamil"', 'அ'), document.fonts.load('700 40px "Noto Serif Tamil"', 'அ'), document.fonts.load('600 60px Cinzel')])
      .catch(() => {})
      .then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return ready
}

// Renders on demand with a frame-rate cap: one frame while the welcome page
// covers the canvas, otherwise `fps`.
function FrameDriver({ fps }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!fps) {
      invalidate()
      return
    }
    let id
    let last = 0
    const tick = (now) => {
      id = requestAnimationFrame(tick)
      if (document.hidden) return
      if (now - last >= 1000 / fps - 2) {
        last = now
        invalidate()
      }
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [fps, invalidate])
  return null
}

const COMPILE_MAX_MS = 8000

// Pre-compiles shaders while the welcome page still covers the canvas, without
// blocking it where the browser can compile in parallel. Nothing may be drawn
// until this finishes (see `compiled` in Scene3D): a frame drawn sooner makes
// every shader link on the spot, freezing the page for seconds.
function Ready({ onCompiled, onReady }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let alive = true
    // some drivers never report finishing: the scene must draw regardless
    const giveUp = new Promise((resolve) => setTimeout(resolve, COMPILE_MAX_MS))
    Promise.race([gl.compileAsync(scene, camera), giveUp])
      .catch(() => {})
      .then(() => {
        if (!alive) return
        onCompiled()
        invalidate()
        onReady?.()
      })
    return () => {
      alive = false
    }
  }, [gl, scene, camera, invalidate, onCompiled, onReady])
  return null
}

// Local light comes from LightRig, which moves with the visitor.
function Lights() {
  return (
    <>
      <ambientLight color="#fff3e2" intensity={0.8} />
      <directionalLight color="#fff1d8" position={[4, 30, 6]} intensity={1.5} />
    </>
  )
}

// Soft daylight studio for marble, glass and bronze reflections, rendered once.
function DaylightEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="circle" intensity={3} color="#ffffff" scale={8} position={[0, 14, 0]} rotation-x={Math.PI / 2} />
      <Lightformer form="ring" intensity={1.6} color="#ffd9a0" scale={10} position={[0, 12, 0]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={0.9} color="#fff4e6" scale={[30, 4, 1]} position={[0, 3, -15]} />
      <Lightformer form="rect" intensity={0.6} color="#ffe9cf" scale={[30, 2, 1]} position={[-15, 2, 0]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={0.8} color="#fff0dc" scale={[30, 4, 1]} position={[15, 3, 0]} rotation-y={-Math.PI / 2} />
    </Environment>
  )
}

// The scene's contents, in a component of their own so the shared images can
// load under the Canvas's Suspense.
function World({ loc, fontsReady, reflect, settled, place, focus, doors, visible, onEnterHall, onOpenBook, onSelectArtifact, onDoorSelect, onFocus, onRead, onExhibit }) {
  const images = use(loadSharedImages())
  return (
    <>
      {/* the atrium can't be seen from inside a room, so it isn't drawn there */}
      <group visible={!loc.inRoom}>
        {/* clicking the hallway portal (or the button in App) enters the hallway */}
        <Atrium reflect={reflect} interactive={settled && place === 'atrium'} onEnterHall={onEnterHall} view={images.windowView} />
        <group key={fontsReady ? 'fonts' : 'fallback'}>
          {/* the floating book opens "About Us" once the visitor is standing in the atrium */}
          <Centerpiece interactive={settled && place === 'atrium'} onOpenBook={onOpenBook} />
          <GlassShowcases yazhImage={images.yazhi.image} veenaImage={images.veena.image} interactive={settled && place === 'atrium'} onSelect={onSelectArtifact} />
          <WindowDisplay logo={images.logo.image} />
        </group>
      </group>
      <group key={fontsReady ? 'hall-fonts' : 'hall-fallback'}>
        <Hallway openDoor={doors.open} highlight={doors.highlight} interactive={settled && place === 'hallway'} shown={visible} onSelect={onDoorSelect} />
        <Rooms visible={visible} active={settled ? place : null} focus={focus} onFocus={onFocus} onRead={onRead} onExhibit={onExhibit} onNavigate={onDoorSelect} pillar={images.pillar} />
      </group>
    </>
  )
}

/**
 * The virtual institution. `destination` ('atrium' | 'hallway' | room id) is
 * where the visitor wants to be; the Director walks the camera there and
 * reports progress through onBusy / onPlace. While `tour` is set
 * ({ step, place, view, paused }) it flies the guided tour instead, reporting each
 * stop through onTourArrive / onTourDone.
 */
// Reports the texture loads' progress (three's default loading manager, which
// every TextureLoader here uses) for the loading screen. A component of its
// own so each update re-renders only this.
function LoadReporter({ onProgress }) {
  const progress = useProgress((s) => s.progress)
  useEffect(() => {
    onProgress?.(progress)
  }, [progress, onProgress])
  return null
}

function Scene3D({ mode, paused, onExhibit, destination, tour, resetSignal, reducedMotion, focus, onFocus, onDoorSelect, onOpenBook, onEnterHall, onRead, onPlace, onBusy, onTourArrive, onTourDone, onProgress, onReady }) {
  const fontsReady = useFontsReady()
  const [reflect, setReflect] = useState(true)
  const [compiled, setCompiled] = useState(false)
  const markCompiled = useCallback(() => setCompiled(true), [])
  const [doors, setDoors] = useState({ open: null, highlight: null })
  const [visible, setVisible] = useState([])
  const [loc, setLoc] = useState({ inRoom: false })
  const [place, setPlace] = useState('intro')
  const [busy, setBusy] = useState(true)
  const [selectedArtifact, setSelectedArtifact] = useState(null) // 'yaazh' | 'veena'
  const closeArtifact = useCallback(() => setSelectedArtifact(null), [])

  const handlePlace = useCallback(
    (p) => {
      setPlace(p)
      onPlace(p)
    },
    [onPlace],
  )
  const handleBusy = useCallback(
    (b) => {
      setBusy(b)
      onBusy(b)
    },
    [onBusy],
  )
  const settled = !busy
  // rooms idle at 30 fps; the audio visualiser animates at 60
  // (and a film on the Video Archive's screen plays at 30)
  const fps = mode === 'landing' || paused ? 0 : loc.inRoom && settled && place !== 'audio' && !focus ? 30 : 60

  return (
    <>
    <AnimatePresence>{selectedArtifact && <InstrumentModal key={selectedArtifact} artifact={selectedArtifact} onClose={closeArtifact} reducedMotion={reducedMotion} />}</AnimatePresence>
    {mode === 'landing' && <LoadReporter onProgress={onProgress} />}
    <Canvas
      frameloop={compiled ? 'demand' : 'never'}
      dpr={[1, 1.25]}
      performance={{ min: 0.5 }}
      // opens on the visitor's side of the atrium, facing the arch
      camera={{ position: polar(ATRIUM_HOME.angle, ATRIUM_HOME.radius, 6), fov: 53, near: 0.1, far: 320 }}
      gl={{ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false }}
      // skips reading back each shader's log, which is slow and only lists driver warnings
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = false
        // lets the browser hand a lost context back, rather than leaving a dead canvas
        gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault(), false)
      }}
    >
      <PerformanceMonitor onDecline={() => setReflect(false)} />
      {/* resolution drops while the Director moves the camera (performance.regress) */}
      <AdaptiveDpr />
      <FrameDriver key={compiled} fps={compiled ? fps : 0} />
      <color attach="background" args={['#f3ece2']} />
      <Suspense fallback={null}>
        <DaylightEnvironment />
        <Lights />
        <LightRig openDoor={doors.open} />
        <World
          loc={loc}
          fontsReady={fontsReady}
          reflect={reflect}
          settled={settled}
          place={place}
          focus={focus}
          doors={doors}
          visible={visible}
          onEnterHall={onEnterHall}
          onOpenBook={onOpenBook}
          onSelectArtifact={setSelectedArtifact}
          onDoorSelect={onDoorSelect}
          onFocus={onFocus}
          onRead={onRead}
          onExhibit={onExhibit}
        />
        <Ready onCompiled={markCompiled} onReady={onReady} />
      </Suspense>
      {/* `enabled` and `target` are driven by the Director. The target starts on
          the book, so orbiting pivots around the middle of the atrium; the Director
          keeps the eye inside the room (ATRIUM_REACH); ATRIUM_ORBIT lets it go all
          the way round. */}
      <OrbitControls makeDefault target={ATRIUM_LOOK} enablePan={false} enableDamping dampingFactor={0.08} rotateSpeed={0.45} zoomSpeed={0.6} {...ATRIUM_ORBIT} />
      <Director
        mode={mode}
        destination={destination}
        tour={tour}
        focus={focus}
        resetSignal={resetSignal}
        reducedMotion={reducedMotion}
        onPlace={handlePlace}
        onBusy={handleBusy}
        onTourArrive={onTourArrive}
        onTourDone={onTourDone}
        onDoors={setDoors}
        onVisible={setVisible}
        onLoc={setLoc}
      />
    </Canvas>
    </>
  )
}

export default memo(Scene3D)

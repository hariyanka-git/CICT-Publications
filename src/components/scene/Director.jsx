import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ATRIUM_HOME, ATRIUM_LOOK, DOORS, HALL, doorApproach, frameToWorld, inAtrium, keepInAtrium, polar, roomViewFor } from './geometry'
import { timelineFocusView } from './rooms/timelineLayout'
import { playSFX } from '../../utils/AudioManager'

/*
 * Navigation controller.
 *
 * Moves between places — 'atrium', 'hallway' or a room id — are planned as a
 * list of timed, eased steps (arcs around the atrium, straight glides,
 * waits and actions such as opening a door). While a route is running, new
 * requests are queued and the latest one is taken when it finishes, so
 * transitions can never conflict.
 *
 * The guided tour is the same machinery: each stop is a route whose final
 * "showing" steps (the atrium sweep, a hold in each room) can be cut short.
 *
 * Once settled: OrbitControls in the atrium; drag-to-look plus WASD / arrow
 * keys / wheel walking (clamped to the corridor) in the hallway; drag-to-look
 * within limits inside a room.
 */

const CENTER = new THREE.Vector3(...ATRIUM_LOOK)
const BASE_FOV = 53 // Scene3D's camera
const ATRIUM_FOV = 62
const HOME = ATRIUM_HOME
// the first view inside: from the visitor's place, looking up at the ceiling's lotus
const INTRO = { angle: ATRIUM_HOME.angle, radius: ATRIUM_HOME.radius, y: 2.6 }
const INTRO_LOOK = [0, 10.2, 0]
// then, once, a full turn on the spot from the middle of the hall, high over the book:
// half way round to the rear window and the institute beyond it, a pause there, then
// on round to the doorway, before settling at home (dur: each half; stop: the pause)
const PAN = { pos: [0, 4.5, 0], tilt: -0.75, reach: 6, dur: 3.6, stop: 2.5 }
const panLook = (heading) => [PAN.pos[0] + Math.sin(heading) * PAN.reach, PAN.pos[1] + PAN.tilt, PAN.pos[2] + Math.cos(heading) * PAN.reach]
// the radius the camera swings round the book at: clear of the book's rings, inside
// the doorway's wall and the instruments' cases either side of it
const SAFE_R = 4
const HALL_ENTRY = [0, 2, HALL.z0 + 2.2]
const WALK = { xMin: -HALL.halfWidth + 0.9, xMax: HALL.halfWidth - 0.9, zMin: HALL.z0 + 1.6, zMax: HALL.z1 - 1.6 }

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// gentler at the ends, for the long steady turn of the tour's sweep
const sine = (t) => (1 - Math.cos(Math.PI * t)) / 2
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const v3 = (a) => (a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(...a))
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// the view's width over its height, kept from the camera each frame (a room's view can
// stand back further in a narrow view, roomViewFor)
let viewAspect = 16 / 9

function roomView(id) {
  const f = DOORS[id]
  const view = roomViewFor(id, viewAspect)
  return { pos: frameToWorld(f, view.position), look: frameToWorld(f, view.target) }
}

// Rooms whose selected item the camera flies to (a view in the door's frame for
// the item's id), and back from when it is let go: the Timeline's milestones.
const FOCUS_VIEWS = { timeline: timelineFocusView }
const focusKeyFor = (focus, place) => (focus && focus.room === place && FOCUS_VIEWS[place]?.(focus.id) ? focus.id : null)
function focusView(place, key) {
  const view = key && FOCUS_VIEWS[place]?.(key)
  if (!view) return roomView(place)
  return { pos: frameToWorld(DOORS[place], view.position), look: frameToWorld(DOORS[place], view.target) }
}

// --- route planning ---------------------------------------------------------

function arcsTo(fromAngle, goal, look) {
  // pull inside the planters, swing round, then move out to the goal radius
  const steps = []
  const da = wrap(goal.angle - fromAngle)
  if (Math.abs(da) > 0.4) {
    steps.push({ type: 'arc', goal: { angle: fromAngle, radius: SAFE_R, y: goal.y }, look, dur: 0.8 })
    steps.push({ type: 'arc', goal: { angle: goal.angle, radius: SAFE_R, y: goal.y }, look, dur: 0.6 + Math.abs(da) * 0.55 })
  }
  steps.push({ type: 'arc', goal, look, dur: 1.1 })
  return steps
}

// Waypoints of the dolly between the atrium and the hallway: past the side of
// the stand (outside its lamp, clear of the book's rings), then in through the portal.
const dollyPoints = (side) => [
  [side * 4.2, 2.6, -3.6],
  [side * 4.1, 2.5, 2.4],
  [side * 1.2, 2.25, 7.9],
]

function atriumToHall(fromAngle, fromPos) {
  // already on the portal side: swing round inside the planters as before
  if (Math.abs(wrap(fromAngle - Math.PI)) < 1) {
    return [...arcsTo(fromAngle, { angle: Math.PI, radius: SAFE_R, y: 2.2 }, [0, 2.2, 30]), { type: 'line', pos: HALL_ENTRY, look: [0, 2.1, 40], speed: 4 }]
  }
  // facing the portal from across the atrium: one smooth dolly past the book,
  // eyes on the corridor the whole way
  const side = fromPos.x >= 0 ? 1 : -1
  const points = [...dollyPoints(side), HALL_ENTRY].filter((p) => p[2] > fromPos.z + 1)
  return [{ type: 'path', points, look: [0, 2.3, 40], speed: 5 }]
}

function hallToAtrium(act) {
  // the same dolly in reverse, turning to face the book as it passes
  const home = polar(HOME.angle, HOME.radius, HOME.y)
  return [
    { type: 'line', pos: HALL_ENTRY, look: [0, 2.6, 0], speed: 4.5 },
    { type: 'path', points: [...dollyPoints(1).reverse(), home], look: CENTER, speed: 5 },
    { type: 'act', run: () => act.settle('atrium') },
  ]
}

function hallToRoom(id, act) {
  const a = doorApproach(id)
  const view = roomView(id)
  const steps = [
    { type: 'line', pos: a.pos, look: a.look, speed: 4.2 },
    { type: 'act', run: () => act.highlight(id) },
    { type: 'wait', dur: 0.35 },
    {
      type: 'act',
      run: () => {
        act.show(id)
        act.open(id)
        playSFX('door-open')
      },
    },
    { type: 'wait', dur: 0.9 },
    { type: 'line', pos: view.pos, look: view.look, dur: 1.9 },
    { type: 'act', run: () => act.settle(id) },
  ]
  return steps
}

function roomToHall(id, lookToward, act) {
  const a = doorApproach(id)
  return [
    { type: 'act', run: () => act.leave() },
    { type: 'line', pos: a.pos, look: lookToward, dur: 1.6 },
    {
      type: 'act',
      run: () => {
        act.open(null)
        playSFX('door-open', { closing: true })
      },
    },
    { type: 'wait', dur: 0.6 },
    { type: 'act', run: () => act.hide(id) },
  ]
}

// Every room opens off the hallway: out of one room (its door closes and the
// room is put away) before going on to the next.
function planRoute(from, to, act, fromAngle, fromPos) {
  if (from === to) return []
  const steps = []
  const isRoom = (p) => p !== 'atrium' && p !== 'hallway'
  if (from === 'atrium') steps.push(...atriumToHall(fromAngle, fromPos))
  if (isRoom(from)) {
    const target = isRoom(to) ? doorApproach(to).look : to === 'atrium' ? [0, 2.2, 0] : [doorApproach(from).pos[0], 2, DOORS[from].z + 10]
    steps.push(...roomToHall(from, target, act))
  }
  if (to === 'atrium') steps.push(...hallToAtrium(act))
  else if (to === 'hallway') steps.push({ type: 'act', run: () => act.settle('hallway') })
  else steps.push(...hallToRoom(to, act))
  return steps
}

// --- guided tour ---------------------------------------------------------------

const SWEEP = { dur: 6, y: 2.4 } // the opening 360° turn around the atrium
const ROOM_HOLD = 5
// the closing look at the floating book, from the visitor's side
const BOOK_VIEW = { angle: HOME.angle, radius: 6.6, y: 3 }
const BOOK_LOOK = [0, 2.45, 0]

// Up the corridor with the door opening ahead, then one glide through the
// doorway to the room's view: no stopping to face the door first.
function flyInto(id, act) {
  const a = doorApproach(id)
  const view = roomView(id)
  const sill = frameToWorld(DOORS[id], [0, 2, -0.4])
  return [
    {
      type: 'act',
      run: () => {
        act.show(id)
        act.open(id)
        playSFX('door-open')
      },
    },
    { type: 'line', pos: a.pos, look: a.look, speed: 6, min: 2.5, max: 5.5 },
    { type: 'path', points: [sill, view.pos], look: view.look, dur: 2.5 },
    { type: 'act', run: () => act.settle(id) },
  ]
}

// Getting to a tour stop ({ step, place, view }) from wherever the camera is,
// then showing it. Only the showing part may be cut short by Prev / Next /
// Exit, so a door is never left half-open and the place always matches the
// camera. `view` is 'sweep' (the atrium's 360° turn), 'book' (a close look at
// the floating book) or 'room'.
function tourRoute({ step, place, view }, from, act, fromAngle, fromPos, reducedMotion) {
  const steps = []
  if (place === 'atrium') {
    steps.push(...planRoute(from, 'atrium', act, fromAngle, fromPos))
    const angle = from === 'atrium' ? fromAngle : HOME.angle
    let show
    if (view === 'book') show = [...arcsTo(angle, BOOK_VIEW, BOOK_LOOK), { type: 'act', run: () => act.tourArrive(step) }, { type: 'hold', dur: ROOM_HOLD }]
    // in to the planters' edge, then once round the book
    else if (reducedMotion) show = [{ type: 'act', run: () => act.tourArrive(step) }, { type: 'hold', dur: SWEEP.dur }]
    else
      show = [
        { type: 'act', run: () => act.tourArrive(step) },
        { type: 'arc', goal: { angle, radius: SAFE_R, y: SWEEP.y }, look: CENTER, dur: 1.2 },
        { type: 'orbit', turn: Math.PI * 2, look: CENTER, dur: SWEEP.dur, ease: sine },
      ]
    steps.push(...show.map((s) => ({ ...s, interruptible: true })))
  } else {
    if (from === 'atrium') steps.push(...atriumToHall(fromAngle, fromPos))
    else if (from !== 'hallway' && from !== place) steps.push(...roomToHall(from, doorApproach(place).look, act))
    if (from !== place) steps.push(...flyInto(place, act))
    steps.push(...[{ type: 'act', run: () => act.tourArrive(step) }, { type: 'hold', dur: ROOM_HOLD }].map((s) => ({ ...s, interruptible: true })))
  }
  steps.push({ type: 'act', run: () => act.tourDone(step), interruptible: true })
  return steps.map((s) => ({ ...s, tour: true }))
}

// --- component ---------------------------------------------------------------

const GAZE = new THREE.Vector3() // scratch for the per-frame free look

// Derives the free-look angles (and the orbit target in the atrium) from
// where the camera ended up, so taking over the controls doesn't jump.
function settleLook(s, camera, controls) {
  const dir = new THREE.Vector3().subVectors(s.look, camera.position).normalize()
  s.yaw = Math.atan2(-dir.x, -dir.z)
  s.pitch = Math.asin(clamp(dir.y, -1, 1))
  s.baseYaw = s.yaw
  if (s.place === 'atrium' && controls) {
    controls.target.copy(s.look)
    controls.enabled = true
    controls.update()
    s.arc = { angle: Math.atan2(camera.position.x, -camera.position.z), radius: Math.hypot(camera.position.x, camera.position.z), y: camera.position.y }
  }
}

// `tour` is { step, place, view, paused } while the guided tour runs, else null;
// `focus` ({ room, id }) is the item picked in a room
export default function Director({ mode, destination, tour, focus, resetSignal, reducedMotion, onPlace, onBusy, onTourArrive, onTourDone, onDoors, onVisible, onLoc }) {
  const gl = useThree((s) => s.gl)
  const st = useRef({ place: 'intro', steps: [], step: null, arc: { ...INTRO }, look: v3([0, 4, 0]), yaw: 0, pitch: 0, baseYaw: 0, dragging: null, keys: new Set(), wheel: 0, pending: null, time: 0, busy: true, tourStep: null })
  // the frame loop reads the latest props through this ref
  const props = useRef({})
  useLayoutEffect(() => {
    props.current = { mode, destination, tour, focus, reducedMotion, onPlace, onBusy, onTourArrive, onTourDone, onDoors, onVisible, onLoc }
  })

  // actions the planned steps can perform
  const act = useMemo(
    () => ({
      open: (id) => props.current.onDoors((d) => ({ ...d, open: id })),
      highlight: (id) => props.current.onDoors((d) => ({ ...d, highlight: id })),
      show: (id) => props.current.onVisible((v) => (v.includes(id) ? v : [...v, id])),
      hide: (id) => props.current.onVisible((v) => v.filter((x) => x !== id)),
      leave: () => props.current.onLoc({ inRoom: false }),
      settle: (place) => {
        st.current.place = place
        st.current.focusKey = null
        props.current.onDoors((d) => ({ ...d, highlight: null }))
        props.current.onLoc({ inRoom: place !== 'atrium' && place !== 'hallway' })
        props.current.onPlace(place)
      },
      tourArrive: (step) => props.current.onTourArrive(step),
      tourDone: (step) => props.current.onTourDone(step),
    }),
    [],
  )

  // pointer, wheel and keyboard input for looking and walking
  useEffect(() => {
    const el = gl.domElement
    const s = st.current
    const down = (e) => {
      if (s.place === 'hallway' || (s.place !== 'atrium' && s.place !== 'intro')) s.dragging = { x: e.clientX, y: e.clientY }
    }
    const move = (e) => {
      if (!s.dragging || s.steps.length) return
      s.yaw -= (e.clientX - s.dragging.x) * 0.004
      s.pitch = clamp(s.pitch - (e.clientY - s.dragging.y) * 0.003, -0.45, 0.4)
      s.dragging = { x: e.clientX, y: e.clientY }
    }
    const up = () => {
      s.dragging = null
    }
    const wheel = (e) => {
      if (s.place === 'hallway') s.wheel += Math.sign(e.deltaY) * -0.6
    }
    const typing = (e) => e.target.closest?.('input, textarea, select, [contenteditable="true"]')
    const keydown = (e) => {
      if (typing(e)) return
      s.keys.add(e.key.toLowerCase())
    }
    const keyup = (e) => s.keys.delete(e.key.toLowerCase())
    const blur = () => s.keys.clear()
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('keydown', keydown)
    window.addEventListener('keyup', keyup)
    window.addEventListener('blur', blur)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('blur', blur)
    }
  }, [gl])

  // reset the view for the current place
  useEffect(() => {
    if (!resetSignal) return
    const s = st.current
    if (s.steps.length) return
    if (s.place === 'atrium') s.steps = arcsTo(s.arc.angle, HOME, CENTER)
    else if (s.place === 'hallway') s.steps = [{ type: 'line', pos: [0, 2, clamp(s.lastZ ?? HALL_ENTRY[2], WALK.zMin, WALK.zMax)], look: [0, 2, HALL.z1], dur: 0.9 }]
    else if (DOORS[s.place]) s.steps = [{ type: 'line', pos: roomView(s.place).pos, look: roomView(s.place).look, dur: 0.9 }]
  }, [resetSignal])

  // before OrbitControls updates (priority −1): back to the orbit's own place (see
  // keepInAtrium below)
  useFrame(({ camera }) => {
    const s = st.current
    if (s.orbitPos && s.place === 'atrium' && !s.steps.length) camera.position.copy(s.orbitPos)
    else s.orbitPos = null
  }, -2)

  // OrbitControls registers itself as the default `controls` (makeDefault)
  useFrame(({ camera, controls, performance }, delta) => {
    const s = st.current
    const p = props.current
    if (!p.onBusy) return
    const dt = Math.min(delta, 0.1)
    viewAspect = camera.aspect
    // the round atrium is seen through a wider lens than the hallway and the rooms (as
    // in its design); the change eases in and out as the camera passes the portal
    const fov = inAtrium(camera.position) ? ATRIUM_FOV : BASE_FOV
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = p.mode === 'landing' ? fov : THREE.MathUtils.damp(camera.fov, fov, 4, dt)
      camera.updateProjectionMatrix()
    }
    const setBusy = (b) => {
      if (s.busy === b) return
      s.busy = b
      p.onBusy(b)
    }
    // routes are timed on a clock of their own, which stops while the tour is paused
    const frozen = p.tour?.paused && s.steps[0]?.tour
    if (!frozen) s.time += Math.min(delta, 0.25)
    const now = s.time

    if (p.mode === 'landing') {
      s.place = 'intro'
      s.steps = []
      s.step = null
      s.tourStep = null
      s.arc = { ...INTRO }
      camera.position.set(...polar(INTRO.angle, INTRO.radius, INTRO.y))
      s.look.set(...INTRO_LOOK)
      camera.lookAt(s.look)
      if (controls) controls.enabled = false
      return
    }

    // first frame after entering: a moment under the ceiling's lotus, then into the
    // middle of the room for one full turn round the atrium (starting and ending on the
    // doorway, with a stop at the rear window), and back to the home view, where the camera stays
    if (s.place === 'intro' && !s.steps.length) {
      s.steps = [
        { type: 'wait', dur: 1.2 },
        { type: 'line', pos: PAN.pos, look: panLook(0), dur: 2.4 },
        ...(p.reducedMotion
          ? []
          : [
              { type: 'pan', from: 0, turn: -Math.PI, dur: PAN.dur, ease: sine },
              { type: 'wait', dur: PAN.stop },
              { type: 'pan', from: -Math.PI, turn: -Math.PI, dur: PAN.dur, ease: sine },
            ]),
        { type: 'line', pos: polar(HOME.angle, HOME.radius, HOME.y), look: CENTER, dur: 2.4 },
        { type: 'act', run: () => act.settle('atrium') },
      ]
      setBusy(true)
    }

    // a tour stop being shown gives way when the visitor skips, steps back or exits
    if (s.steps.length && s.steps[0].interruptible && (!p.tour || p.tour.step !== s.tourStep)) {
      s.steps = []
      s.step = null
      settleLook(s, camera, controls)
    }
    if (!s.steps.length && !p.tour) s.tourStep = null

    // a move to a room's selected item gives way to the next one picked
    if (s.steps.length && s.steps[0].focusMove && focusKeyFor(p.focus, s.place) !== s.focusKey) {
      s.steps = []
      s.step = null
    }

    // start a new route when idle: the next tour stop, or wherever else is wanted
    if (!s.steps.length && s.place !== 'intro') {
      if (p.tour && p.tour.step !== s.tourStep) {
        s.tourStep = p.tour.step
        s.steps = tourRoute(p.tour, s.place, act, s.arc.angle, camera.position, p.reducedMotion)
        setBusy(true)
      } else if (!p.tour && p.destination && p.destination !== s.place) {
        s.steps = planRoute(s.place, p.destination, act, s.arc.angle, camera.position)
        if (s.steps.length) setBusy(true)
      }
    }
    if (!s.steps.length && !p.tour && s.place !== 'intro') setBusy(false)

    // settled in a room: fly to the item picked there, or back when it is let go
    // (the visitor stays free to act meanwhile: this is not a journey)
    if (!s.steps.length && !p.tour && DOORS[s.place] && s.place === p.destination) {
      const key = focusKeyFor(p.focus, s.place)
      if (key !== (s.focusKey ?? null)) {
        s.focusKey = key
        const to = focusView(s.place, key)
        s.steps = [{ type: 'line', pos: to.pos, look: to.look, dur: key ? 1.3 : 1.1, focusMove: true }]
      }
    }

    // run the current step
    if (s.steps.length) {
      // leaving the free orbit: start from where the eye was actually seen
      if (s.orbitPos) {
        keepInAtrium(camera.position, controls?.target ?? CENTER)
        s.orbitPos = null
      }
      // resolution only drops while the camera actually moves
      if (s.steps[0].type !== 'hold' && !frozen) performance.regress()
      if (controls) controls.enabled = false
      const step = s.steps[0]
      if (s.step !== step) {
        s.step = step
        s.t0 = now
        s.fromPos = camera.position.clone()
        s.fromLook = s.look.clone()
        s.fromArc = { angle: Math.atan2(camera.position.x, -camera.position.z), radius: Math.hypot(camera.position.x, camera.position.z), y: camera.position.y }
        if (step.type === 'line' && !step.dur) step.dur = clamp(s.fromPos.distanceTo(v3(step.pos)) / step.speed, step.min ?? 0.7, step.max ?? 3.6)
        if (step.type === 'path') {
          step.curve = new THREE.CatmullRomCurve3([s.fromPos.clone(), ...step.points.map(v3)], false, 'centripetal')
          if (!step.dur) step.dur = clamp(step.curve.getLength() / step.speed, 2.5, 7)
        }
        if (p.reducedMotion && step.dur && step.type !== 'hold') step.dur = Math.min(step.dur, 0.25)
      }
      // a hold is a wait that keeps its length, so the tour's cards stay up with reduced motion
      const dur = step.type === 'wait' && p.reducedMotion ? 0.05 : step.dur ?? 0
      const t = dur ? clamp((now - s.t0) / dur, 0, 1) : 1
      const e = (step.ease ?? ease)(t)
      if (step.type === 'pan') {
        // turning on the spot: the gaze swings round from the doorway
        s.look.set(...panLook((step.from ?? 0) + step.turn * e))
      } else if (step.type === 'orbit') {
        const a = s.fromArc.angle + step.turn * e
        camera.position.set(...polar(a, s.fromArc.radius, s.fromArc.y))
        s.arc = { angle: wrap(a), radius: s.fromArc.radius, y: s.fromArc.y }
        s.look.lerpVectors(s.fromLook, v3(step.look), e)
      } else if (step.type === 'arc') {
        const a = s.fromArc.angle + wrap(step.goal.angle - s.fromArc.angle) * e
        const r = s.fromArc.radius + (step.goal.radius - s.fromArc.radius) * e
        const y = s.fromArc.y + (step.goal.y - s.fromArc.y) * e
        camera.position.set(...polar(a, r, y))
        s.arc = { angle: a, radius: r, y }
        s.look.lerpVectors(s.fromLook, v3(step.look), e)
      } else if (step.type === 'line') {
        camera.position.lerpVectors(s.fromPos, v3(step.pos), e)
        s.look.lerpVectors(s.fromLook, v3(step.look), e)
      } else if (step.type === 'path') {
        step.curve.getPointAt(e, camera.position)
        // settle the gaze early so the move reads as a dolly, not a turn
        s.look.lerpVectors(s.fromLook, v3(step.look), ease(Math.min(1, t * 1.6)))
      } else if (step.type === 'act') {
        step.run()
      }
      camera.lookAt(s.look)
      if (t >= 1) {
        s.steps.shift()
        s.step = null
        if (!s.steps.length) {
          settleLook(s, camera, controls)
          // between tour stops the visitor stays "busy": no room panels or clicks
          if (!p.tour) setBusy(false)
        }
      }
      return
    }

    // --- settled: free controls --------------------------------------------
    if (s.place === 'atrium') {
      if (controls) {
        controls.enabled = true
        // the room is nearer on some sides than the orbit's reach: the eye is kept
        // inside it for this frame only, and the orbit's own place is put back before
        // the controls next move it, so orbiting on round restores the distance
        s.orbitPos = (s.orbitPos ?? new THREE.Vector3()).copy(camera.position)
        keepInAtrium(camera.position, controls.target)
        s.look.copy(controls.target)
        s.arc = { angle: Math.atan2(camera.position.x, -camera.position.z), radius: Math.hypot(camera.position.x, camera.position.z), y: camera.position.y }
      }
      return
    }
    if (controls) controls.enabled = false
    const k = s.keys
    if (s.place === 'hallway') {
      if (k.has('arrowleft') || k.has('q')) s.yaw += dt * 1.4
      if (k.has('arrowright') || k.has('e')) s.yaw -= dt * 1.4
      const forward = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0) + s.wheel
      const strafe = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0)
      if (forward || strafe) performance.regress()
      s.wheel *= Math.exp(-6 * dt)
      const fx = -Math.sin(s.yaw)
      const fz = -Math.cos(s.yaw)
      camera.position.x = clamp(camera.position.x + (fx * forward - fz * strafe) * dt * 3.2, WALK.xMin, WALK.xMax)
      camera.position.z = clamp(camera.position.z + (fz * forward + fx * strafe) * dt * 3.2, WALK.zMin, WALK.zMax)
      s.lastZ = camera.position.z
    } else {
      // inside a room: look around within limits (while an item is open, the
      // arrow keys belong to it: the Timeline steps between milestones)
      if (!s.focusKey && k.has('arrowleft')) s.yaw += dt * 1.2
      if (!s.focusKey && k.has('arrowright')) s.yaw -= dt * 1.2
      s.yaw = s.baseYaw + clamp(wrap(s.yaw - s.baseYaw), -0.9, 0.9)
    }
    GAZE.set(-Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), -Math.cos(s.yaw) * Math.cos(s.pitch))
    s.look.copy(camera.position).add(GAZE.multiplyScalar(6))
    camera.lookAt(s.look)
  })
  return null
}

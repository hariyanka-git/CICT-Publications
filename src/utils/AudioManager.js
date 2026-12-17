// All sound in the museum goes through one Web Audio graph:
//
//   sfx ────────┐
//   music ──────┼──► master (mute) ──► speakers
//   audiobook ──┘ (via an analyser that drives the 3D visualiser)
//
// The music and effects are the files in public/audio/; replace one with another of
// the same name to change it.
//
// The museum is silent until the visitor asks for sound: nothing plays on loading,
// on entering, or on arriving in a room. Sound begins with the first Play or Listen
// they press (any player claiming the floor, see claimPlayback); only from then on
// do the interface's effects (clicks, doors, page turns) sound too. The soft
// background piano begins at the visitor's first click, tap or key press (browsers
// allow nothing sooner), unless the admin dashboard has turned it or its autoplay off,
// or the visitor has switched it off with the music button (remembered). It pauses
// whenever anything else plays (see `foreground` below), and while muted.

import { ROOM_ENTER_AUDIO } from '../data/roomAudio'
import { NARRATIONS } from '../data/audioManifest'

const MUTE_KEY = 'cict-muted'
const MUSIC_KEY = 'cict-music' // the visitor's own music switch: 'off' to keep it silent
const BGM_VOLUME = 0.2
const SFX_VOLUME = 0.5
const MUTE_FADE = 0.25 // time constant, seconds: gone in about a second
const BGM_FADE_IN = 1.2

// The file runs on past both loop points, so they sit clear of the MP3 encoder's
// padding and the music loops without a gap. Only for bgm-piano.mp3 as generated: a
// replacement should set these to 0 and its own length.
export const DEFAULT_TRACK = { id: 'piano', title: 'Piano (default)', src: '/audio/bgm-piano.mp3', loopStart: 0.5, loopEnd: 66.70689 }

// The music set from the admin dashboard (public/data/admin/audio.json → music, see
// configureAudio): whether there is background music at all (`enabled`), the tracks,
// which plays where (`rooms`: place id → track id, or 'none'; `default` for the
// rest), its level (soft: 20%), whether it starts by itself at the visitor's first
// click, tap or key press (`autoplay`, on by default: browsers allow no sound
// before one), and the effects.
let music = { enabled: true, tracks: [DEFAULT_TRACK], rooms: {}, volume: BGM_VOLUME, autoplay: true, sfxEnabled: true, sfxVolume: SFX_VOLUME }
// the visitor's own switch (the top bar's music button), remembered for the next visit
let musicOff = (() => {
  try {
    return localStorage.getItem(MUSIC_KEY) === 'off'
  } catch {
    return false
  }
})()
const musicListeners = new Set()
let musicPlace = 'atrium'
let bgmTrackId = null // the track playing (or loading)
const SFX = {
  'book-flip': '/audio/book-flip.mp3',
  'door-open': '/audio/door-open.mp3',
  click: '/audio/click.mp3',
}
const SFX_GAP = 0.08 // the same effect can't stack up faster than this
const HOVER_GAP = 0.12 // hover sounds are rate-limited so sweeping across things doesn't clatter

let ctx = null
let master = null
let sfxBus = null
let bgmBus = null
let bookBus = null
let analyser = null
let resumeTimer = null // the music's return once the foreground falls silent
// false until the visitor first presses Play or Listen: until then, no effects either
let soundRequested = false
const sfxBuffers = {}
const lastPlayed = {}
const mediaSources = new WeakMap()
const listeners = new Set()

let muted = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
})()

export function isMuted() {
  return muted
}

export function subscribeMute(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// Fades everything out or in, and remembers the choice for the next visit.
export function setMuted(value) {
  muted = value
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0')
  } catch {
    // storage unavailable (private mode) — the toggle still works for this visit
  }
  if (master) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, MUTE_FADE)
  // a room's welcome plays outside the graph, so muting stops it; whatever else
  // is speaking (a narration, an audio book) stops too, rather than running on silent;
  // the music pauses where it is, and only comes back when sound does
  if (value) {
    stopRoomEnterAudio()
    stopActivePlayback()
    pauseMusic()
  } else musicBack()
  listeners.forEach((fn) => fn(value))
}

/* ---------- one recording at a time ---------- */

// Narrations, audio books, a book's player and a room's welcome all take turns:
// whichever starts claims the floor, and the one that had it is stopped. `owner`
// is any value unique to the player; `stop` silences it (pausing is enough).
let active = null

export function claimPlayback(owner, stop) {
  // a Play or Listen pressed: the visitor has asked for sound
  soundRequested = true
  if (active && active.owner !== owner) {
    const previous = active
    active = null
    previous.stop()
  }
  active = { owner, stop }
}

export function releasePlayback(owner) {
  if (active?.owner === owner) active = null
}

export function stopActivePlayback() {
  const previous = active
  active = null
  previous?.stop()
}

async function loadBuffer(url) {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${res.status}`)
    return await ctx.decodeAudioData(await res.arrayBuffer())
  } catch (error) {
    // a missing sound must never get in the way of the museum
    console.warn(`Could not load the sound ${url}`, error)
    return null
  }
}

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }
  // browsers allow sound only after a click or key press; the players call this from one
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return null
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 1
  master.connect(ctx.destination)

  sfxBus = ctx.createGain()
  sfxBus.gain.value = music.sfxVolume
  sfxBus.connect(master)

  bgmBus = ctx.createGain()
  bgmBus.gain.value = music.volume // each track fades itself in and out (startSource)
  bgmBus.connect(master)

  analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.78
  bookBus = ctx.createGain()
  bookBus.connect(analyser)
  analyser.connect(master)

  for (const [name, url] of Object.entries(SFX)) {
    loadBuffer(url).then((buffer) => {
      sfxBuffers[name] = buffer
    })
  }
  return ctx
}

/* ---------- sound effects ---------- */

// `soft`: a quieter, higher hover version. `closing`: a lower, quieter door.
export function playSFX(name, { soft = false, closing = false } = {}) {
  // silent until the visitor has asked for sound (see the top of this file), or switched off
  if (!soundRequested || !music.sfxEnabled) return
  const buffer = ctx && sfxBuffers[name]
  if (!buffer) return
  const now = ctx.currentTime
  const key = soft ? `${name}-hover` : name
  if (now - (lastPlayed[key] ?? -1) < (soft ? HOVER_GAP : SFX_GAP)) return
  lastPlayed[key] = now
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.playbackRate.value = soft ? 1.15 : closing ? 0.86 : 1
  const gain = ctx.createGain()
  gain.gain.value = soft ? 0.32 : closing ? 0.75 : 1
  source.connect(gain).connect(sfxBus)
  source.start(now)
}

/* ---------- background music ---------- */

// The music is background only: while anything else speaks or plays (a room's
// welcome, a narration, a book's or a newsletter's player, an audio book, a film),
// it pauses, fading out and remembering where it was, and it carries on from there,
// fading in, once nothing else is playing. Each of those players is an owner in
// `foreground`, so switching from one clip to the next (English to Tamil) never lets
// the music in between: it waits FOREGROUND_GRACE after the last one stops.
// Muting is separate (the master gain): muted, the music resumes silently, and is
// heard again when sound comes back on.
const foreground = new Set()
const FOREGROUND_GRACE = 600 // ms
const PAUSE_FADE = 0.1 // time constant, s: silent in about half a second
const RESUME_FADE = 0.8

// The track for a place: its own, else the default, else the first track ('none': silence).
function trackFor(place) {
  const id = music.rooms[place] ?? music.rooms.default ?? music.tracks[0]?.id
  if (!id || id === 'none') return null
  return music.tracks.find((t) => t.id === id) ?? null
}

const trackBuffers = new Map()
let bgmWanted = false // the music has been started (startBGM)
let bgm = null // the source playing: { track, buffer, source, gain, startedAt, offset }
let bgmPaused = null // paused for the foreground: { track, position }
let loadToken = 0

// where in the track the music is now, looping between its loop points
function positionOf(b) {
  const start = b.track.loopStart || 0
  const end = b.track.loopEnd || b.buffer.duration
  const at = b.offset + (ctx.currentTime - b.startedAt)
  return at < end || end <= start ? at : start + ((at - start) % (end - start))
}

function stopSource(b, fade) {
  const now = ctx.currentTime
  b.gain.gain.cancelScheduledValues(now)
  b.gain.gain.setValueAtTime(b.gain.gain.value, now)
  b.gain.gain.setTargetAtTime(0, now, fade)
  try {
    b.source.stop(now + fade * 7)
  } catch {
    // already stopped
  }
  setTimeout(() => {
    b.source.disconnect()
    b.gain.disconnect()
  }, fade * 7000 + 300)
}

function startSource(track, buffer, at, fade) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.loopStart = track.loopStart || 0
  source.loopEnd = track.loopEnd || 0
  const gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(gain).connect(bgmBus)
  source.start(0, at)
  gain.gain.setTargetAtTime(1, ctx.currentTime, fade)
  bgm = { track, buffer, source, gain, startedAt: ctx.currentTime, offset: at }
}

// Changes the music to `track` (null: silence), crossfading; paused for now if
// something is playing in the foreground.
async function playTrack(track) {
  const token = ++loadToken
  bgmTrackId = track?.id ?? null
  if (bgm) stopSource(bgm, 0.5)
  bgm = null
  bgmPaused = null
  if (!track) return
  const buffer = trackBuffers.get(track.src) ?? (await loadBuffer(encodeURI(track.src)))
  if (!buffer || token !== loadToken) return // failed, or another was chosen meanwhile
  trackBuffers.set(track.src, buffer)
  const at = track.loopStart || 0
  if (held()) bgmPaused = { track, position: at }
  else startSource(track, buffer, at, BGM_FADE_IN)
}

// the music waits: for foreground audio, for sound to be turned back on, or for the
// visitor to switch it back on
const held = () => foreground.size > 0 || muted || musicOff

function pauseMusic() {
  if (!bgm) return
  bgmPaused = { track: bgm.track, position: positionOf(bgm) }
  stopSource(bgm, PAUSE_FADE)
  bgm = null
}

function resumeMusic() {
  if (!bgmPaused || held() || !ctx) return
  const { track, position } = bgmPaused
  const buffer = trackBuffers.get(track.src)
  bgmPaused = null
  if (buffer) startSource(track, buffer, position, RESUME_FADE)
}

// The foreground has changed: the music pauses at once, or resumes after the grace.
function applyBGM({ immediate = false } = {}) {
  if (!ctx) return
  clearTimeout(resumeTimer)
  if (held()) pauseMusic()
  else if (bgmPaused) {
    if (immediate) resumeMusic()
    else resumeTimer = setTimeout(resumeMusic, FOREGROUND_GRACE)
  }
}

function setForeground(owner, on, options) {
  if (on) foreground.add(owner)
  else foreground.delete(owner)
  applyBGM(options)
}

// Starts the music of the place the visitor is in: at the first click, tap or key
// press when autoplay is on (see armAutoplay), or from the music button. Call it from
// a user gesture, so the browser allows the sound. Returns whether it is under way.
export function startBGM() {
  if (bgmWanted) return true
  if (!music.enabled || musicOff || muted || !initAudio()) return false
  bgmWanted = true
  playTrack(trackFor(musicPlace))
  return true
}

// sound or the music switched back on: start the music, or carry on where it paused
function musicBack() {
  if (!music.enabled || musicOff || muted) return
  if (bgmWanted) applyBGM({ immediate: true })
  else if (music.autoplay) startBGM()
}

/** Whether the visitor has the background music on (their switch, not mute). */
export const isMusicOn = () => !musicOff
/** Whether the site has background music at all (the admin dashboard's switch). */
export const isMusicAvailable = () => music.enabled
export function subscribeMusic(fn) {
  musicListeners.add(fn)
  return () => musicListeners.delete(fn)
}

/** The visitor's music button: off pauses it (and keeps it off next visit); on starts or resumes it. Call from a click. */
export function setMusicOn(on) {
  musicOff = !on
  try {
    localStorage.setItem(MUSIC_KEY, on ? 'on' : 'off')
  } catch {
    // storage unavailable: the switch still works for this visit
  }
  if (on) {
    if (bgmWanted) applyBGM({ immediate: true })
    else startBGM()
  } else {
    clearTimeout(resumeTimer)
    pauseMusic()
  }
  musicListeners.forEach((fn) => fn())
}

/** Whether the background music is playing now (not paused, not stopped). */
export const isMusicPlaying = () => !!bgm

/** The visitor is now at `place`: once the music has started, it changes to that place's track. */
export function setMusicPlace(place) {
  musicPlace = place || 'atrium'
  if (!ctx || !bgmWanted) return
  const next = trackFor(musicPlace)
  if ((next?.id ?? null) !== bgmTrackId) playTrack(next)
}

// Browsers allow no sound before the visitor's first gesture, so autoplay waits for
// it. A mouse click counts on pointerdown, a tap only once the finger lifts
// (pointerup / touchend), so all of them are listened for until the music is under
// way; a muted visitor's or one with the music off is left in peace.
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'keydown']
let autoplayArmed = false
function armAutoplay() {
  if (autoplayArmed) return
  autoplayArmed = true
  const tryStart = () => {
    if (!music.autoplay || !music.enabled) return disarm()
    if (startBGM()) disarm()
  }
  const disarm = () => {
    GESTURES.forEach((g) => window.removeEventListener(g, tryStart, true))
    autoplayArmed = false
  }
  GESTURES.forEach((g) => window.addEventListener(g, tryStart, true))
}

/**
 * The admin dashboard's audio settings (siteOverrides.js, at start-up): `music`
 * { tracks, rooms, volume, autoplay, sfxEnabled, sfxVolume, defaultMuted }.
 * A visitor's own mute choice, once made, wins over defaultMuted.
 */
export function configureAudio(next = {}) {
  const tracks = Array.isArray(next.tracks) && next.tracks.length ? next.tracks.filter((t) => t?.id && t?.src) : [DEFAULT_TRACK]
  music = {
    enabled: next.enabled !== false,
    tracks,
    rooms: next.rooms ?? {},
    volume: Number.isFinite(next.volume) ? Math.min(1, Math.max(0, next.volume)) : BGM_VOLUME,
    autoplay: next.autoplay !== false,
    sfxEnabled: next.sfxEnabled !== false,
    sfxVolume: Number.isFinite(next.sfxVolume) ? Math.min(1, Math.max(0, next.sfxVolume)) : SFX_VOLUME,
  }
  let chosen = null
  try {
    chosen = localStorage.getItem(MUTE_KEY)
  } catch {
    // storage unavailable
  }
  if (chosen === null && next.defaultMuted) muted = true
  if (sfxBus) sfxBus.gain.value = music.sfxVolume
  if (bgmBus) bgmBus.gain.setTargetAtTime(music.volume, ctx.currentTime, 0.3)
  if (music.enabled && music.autoplay) armAutoplay()
  musicListeners.forEach((fn) => fn())
}

/* The foreground players (see `foreground` above). `owner` tells them apart: any
   value unique to the player. Each says when it starts and when it stops. */

/** A narration or player started (`on`) or stopped: the music pauses for it and resumes after. */
export function duckBGM(on, owner = 'narration') {
  setForeground(owner, on)
}

/** The opening narration: the music waits while it speaks. */
export function holdBGM(on) {
  setForeground('entry', on)
}

/** An audio book or a film began: the music pauses until it stops. */
export function pauseBGMForNarration(owner = 'media') {
  setForeground(owner, true)
}

// …and stopped (paused, ended or closed). `immediate` skips the grace, e.g. when
// the player is closed; muted, the music resumes silently and returns with sound.
export function resumeBGMFromNarration({ immediate = false, owner = 'media' } = {}) {
  setForeground(owner, false, { immediate })
}

/* ---------- room welcomes ---------- */

// One spoken welcome at a time (a room's greeting once the visitor is in), on
// its own <audio> element. The music pauses while it speaks. Its caption
// ({ en, ta }) is shown on screen meanwhile (getRoomEnterCaption /
// subscribeRoomEnter).
const ROOM_WELCOME = 'room-welcome'
let currentRoomEnterAudio = null
let onRoomEnterDone = null
let roomEnterCaption = null
const roomEnterListeners = new Set()

function setRoomEnterCaption(caption) {
  roomEnterCaption = caption
  roomEnterListeners.forEach((fn) => fn())
}

export const getRoomEnterCaption = () => roomEnterCaption

export function subscribeRoomEnter(fn) {
  roomEnterListeners.add(fn)
  return () => roomEnterListeners.delete(fn)
}

// The welcome in the visitor's language: English, Tamil or Hindi from the ElevenLabs
// welcomes (generate-audio.mjs → audio/welcomes/{room}-{lang}.mp3); in Tamil & English
// the institute's own recording (ROOM_ENTER_AUDIO, which the admin dashboard can
// replace); in any other language, the English one.
let welcomeLang = 'ta-en'
export function setWelcomeLanguage(lang) {
  welcomeLang = lang || 'ta-en'
}
function welcomeFor(roomId) {
  const recorded = ROOM_ENTER_AUDIO[roomId]
  const made = NARRATIONS.welcomes?.[roomId] ?? {}
  // (a language the admin has given its own welcome, through Audio translations, has it too)
  const lang = welcomeLang === 'ta-en' ? null : made[welcomeLang] ? welcomeLang : 'en'
  const caption = recorded ? { en: recorded.titleEn, ta: recorded.titleTa, hi: recorded.titleHi } : {}
  if (lang && made[lang]) return { src: made[lang], lang, caption }
  if (recorded?.src) return { src: encodeURI(recorded.src), lang: 'ta-en', caption }
  if (made.ta) return { src: made.ta, lang: 'ta', caption }
  return null
}

export function playRoomEnterAudio(roomId) {
  // a greeting still running from the room before stops first
  stopRoomEnterAudio()
  const welcome = welcomeFor(roomId)
  if (!welcome || muted || !initAudio()) return
  const el = new Audio(welcome.src)
  currentRoomEnterAudio = el
  claimPlayback(ROOM_WELCOME, stopRoomEnterAudio)
  onRoomEnterDone = () => currentRoomEnterAudio === el && stopRoomEnterAudio()
  el.addEventListener('ended', onRoomEnterDone)
  el.addEventListener('error', onRoomEnterDone)
  setForeground(ROOM_WELCOME, true)
  setRoomEnterCaption({ lang: welcome.lang, ...welcome.caption })
  el.play().catch(onRoomEnterDone)
}

// Cuts the greeting off at once: on leaving the room, muting, or another
// recording starting.
export function stopRoomEnterAudio() {
  const el = currentRoomEnterAudio
  if (!el) return
  currentRoomEnterAudio = null
  releasePlayback(ROOM_WELCOME)
  el.removeEventListener('ended', onRoomEnterDone)
  el.removeEventListener('error', onRoomEnterDone)
  onRoomEnterDone = null
  el.pause()
  el.currentTime = 0
  // stop the download too
  el.removeAttribute('src')
  el.load()
  setForeground(ROOM_WELCOME, false)
  setRoomEnterCaption(null)
}

/* ---------- audio books ---------- */

// Routes an <audio> element through the graph (mute + visualiser).
// A media element can only ever be connected once, so sources are cached.
export function connectMedia(element) {
  if (!initAudio() || mediaSources.has(element)) return
  const source = ctx.createMediaElementSource(element)
  source.connect(bookBus)
  mediaSources.set(element, source)
}

let frequencyData = null

// Returns the current spectrum (0–255 per bin) or null before audio starts.
export function readSpectrum() {
  if (!analyser) return null
  frequencyData ??= new Uint8Array(analyser.frequencyBinCount)
  analyser.getByteFrequencyData(frequencyData)
  return frequencyData
}

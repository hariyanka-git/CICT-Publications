import { useSyncExternalStore } from 'react'
import { VIDEOS, videoById } from '../data/videosData'
import { connectMedia, initAudio, pauseBGMForNarration, resumeBGMFromNarration, stopRoomEnterAudio } from './AudioManager'
import { pause as pauseAudiobook } from './player'

// One shared <video> element for the Video Archive: the auditorium's screen
// shows it as a texture, and full screen shows the element itself. While a film
// plays the background music falls silent; it returns when the film pauses,
// ends or is stopped (on leaving the room).

let video = null
// `frameReady`: the loaded film has a decoded frame the screen can show;
// `fullscreen`: the film is showing full screen (see enterFullscreen)
let state = { currentId: VIDEOS[0]?.id ?? null, playing: false, started: false, loading: false, error: null, available: {}, time: 0, duration: 0, volume: 1, frameReady: false, fullscreen: false }
const listeners = new Set()

function emit(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

// The element always lives in the page: in this hidden 1 px holder, or in the
// full-screen container. A <video> taken out of the page is paused by the
// browser, so it is only ever moved from one to the other.
let holderEl = null
function holder() {
  if (holderEl) return holderEl
  holderEl = document.createElement('div')
  holderEl.setAttribute('aria-hidden', 'true')
  Object.assign(holderEl.style, { position: 'fixed', left: '0', top: '0', width: '1px', height: '1px', overflow: 'hidden', opacity: '0', pointerEvents: 'none', zIndex: '-1' })
  document.body.appendChild(holderEl)
  return holderEl
}

function hide(el) {
  Object.assign(el.style, { position: 'absolute', width: '1px', height: '1px', opacity: '0', objectFit: '', pointerEvents: 'none' })
}

function element() {
  if (video) return video
  video = document.createElement('video')
  video.playsInline = true
  video.preload = 'metadata'
  hide(video)
  holder().appendChild(video)
  video.addEventListener('play', () => {
    emit({ playing: true, started: true, error: null })
    // a film takes over from a room's welcome, an audio book and the music
    stopRoomEnterAudio()
    pauseAudiobook()
    pauseBGMForNarration('film')
  })
  video.addEventListener('pause', () => {
    emit({ playing: false })
    resumeBGMFromNarration({ owner: 'film' })
  })
  video.addEventListener('ended', () => {
    emit({ playing: false, started: false })
    resumeBGMFromNarration({ owner: 'film' })
  })
  video.addEventListener('timeupdate', () => emit({ time: video.currentTime }))
  video.addEventListener('loadedmetadata', () => emit({ duration: video.duration || 0 }))
  video.addEventListener('loadeddata', () => emit({ frameReady: true }))
  video.addEventListener('volumechange', () => emit({ volume: video.muted ? 0 : video.volume }))
  video.addEventListener('waiting', () => emit({ loading: true }))
  video.addEventListener('playing', () => emit({ loading: false }))
  video.addEventListener('canplay', () => emit({ loading: false }))
  video.addEventListener('error', () => {
    emit({ playing: false, loading: false, error: 'This film could not be played.' })
    resumeBGMFromNarration({ owner: 'film' })
  })
  return video
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const snapshot = () => state

export function useVideoPlayer() {
  return useSyncExternalStore(subscribe, snapshot)
}

export const getVideoElement = () => element()

function start(el) {
  initAudio()
  connectMedia(el)
  emit({ loading: true })
  el.play().catch(() => emit({ loading: false }))
}

// Plays a film (or carries on, if it is the one loaded). `restart` plays it
// from the beginning. Call it straight from the visitor's click, so the
// browser lets it play with sound.
export function playVideo(id, { restart = false } = {}) {
  const film = videoById(id)
  if (!film) return
  const el = element()
  if (state.currentId !== id || !el.getAttribute('src')) {
    emit({ currentId: id, started: false, playing: false, error: null, time: 0, duration: 0, frameReady: false })
    el.src = encodeURI(film.src)
  } else if (restart) {
    el.currentTime = 0
    emit({ time: 0 })
  }
  el.muted = false
  start(el)
}

export function toggleVideo() {
  const el = element()
  if (!el.getAttribute('src')) return playVideo(state.currentId)
  if (el.paused) start(el)
  else el.pause()
}

export function seekVideo(seconds) {
  if (!video || !state.duration) return
  video.currentTime = Math.max(0, Math.min(seconds, state.duration))
}

export function setVideoVolume(value) {
  const el = element()
  el.muted = false
  el.volume = Math.max(0, Math.min(1, value))
}

/* ---------- full screen ----------
 * The film's own <video> element, shown full screen in a black, full-viewport
 * container (`.vfs`) with the theatre's controls (FullscreenPlayer.jsx, drawn
 * into `.vfs-controls`). The element is only moved, never reloaded: the same
 * file, time, play/pause state and volume carry straight on, and moving it
 * between the hidden holder and the container in one step doesn't pause it.
 * The browser's own full screen is asked for; where it's refused (some phones)
 * the container still covers the whole window. Leaving — the Exit button, Esc
 * or the browser's own controls — puts the element back, and the film carries
 * on on the auditorium's screen.
 */
let fsRoot = null
let fsControls = null
let fsStopOnExit = false

const fullscreenElement = () => document.fullscreenElement ?? document.webkitFullscreenElement ?? null

function fullscreenRoot() {
  if (fsRoot) return fsRoot
  fsRoot = document.createElement('div')
  fsRoot.className = 'vfs'
  fsRoot.setAttribute('role', 'dialog')
  fsRoot.setAttribute('aria-modal', 'true')
  fsRoot.setAttribute('aria-label', 'Film, full screen')
  // (inline, so it covers the window before any stylesheet has loaded)
  Object.assign(fsRoot.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '1000', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' })
  fsControls = document.createElement('div')
  fsControls.className = 'vfs-controls'
  fsRoot.appendChild(fsControls)
  const onChange = () => {
    // the browser left full screen (Esc, its own controls, or exitFullscreen)
    if (state.fullscreen && fullscreenElement() !== fsRoot) closeFullscreen()
  }
  document.addEventListener('fullscreenchange', onChange)
  document.addEventListener('webkitfullscreenchange', onChange)
  return fsRoot
}

// where FullscreenPlayer.jsx draws its controls
export const getFullscreenControlsHost = () => (fullscreenRoot(), fsControls)

// `stopOnExit`: the film stops when full screen ends (when there is no 3D
// screen to carry on showing it). Call from the visitor's click or double-click.
export function enterFullscreen({ stopOnExit = false } = {}) {
  const el = element()
  if (!el.getAttribute('src') || state.fullscreen) return
  const root = fullscreenRoot()
  fsStopOnExit = stopOnExit
  Object.assign(el.style, { position: 'static', width: '100%', height: '100%', opacity: '1', objectFit: 'contain', pointerEvents: 'auto' })
  // the container joins the page first, so the element is never out of it
  document.body.appendChild(root)
  root.insertBefore(el, fsControls)
  emit({ fullscreen: true })
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen
  try {
    const asked = request?.call(root)
    asked?.catch?.(() => {})
  } catch {
    // refused: the container still covers the window
  }
}

function closeFullscreen() {
  if (!state.fullscreen) return
  const el = element()
  hide(el)
  holder().appendChild(el)
  fsRoot?.remove()
  emit({ fullscreen: false })
  if (fsStopOnExit) stopVideo()
}

// the Exit button: leave the browser's full screen (which then closes the
// container), or just close it if the browser never went full screen
export function exitFullscreen() {
  if (fullscreenElement() === fsRoot) {
    const leave = document.exitFullscreen ?? document.webkitExitFullscreen
    const done = leave?.call(document)
    if (done?.catch) done.catch(() => closeFullscreen())
    else if (!done) closeFullscreen()
  } else {
    closeFullscreen()
  }
}

// whether the film is full screen, without re-rendering on every time update
const fullscreenSnapshot = () => state.fullscreen
export const useVideoFullscreen = () => useSyncExternalStore(subscribe, fullscreenSnapshot)

// Leaving the room: the film stops and the music comes straight back.
export function stopVideo() {
  if (!video || !video.getAttribute('src')) return
  video.pause()
  video.currentTime = 0
  emit({ playing: false, started: false, loading: false })
  resumeBGMFromNarration({ immediate: true, owner: 'film' })
}

// Back to the gallery: the film stops and its file is let go, so the next
// choice starts clean.
export function unloadVideo() {
  if (!video) return
  if (state.fullscreen) exitFullscreen()
  stopVideo()
  video.removeAttribute('src')
  video.load()
  emit({ playing: false, started: false, loading: false, error: null, time: 0, duration: 0, frameReady: false })
}

// Which films' files are in place: each is asked for once. A missing file
// (or the dev server's page in its place) is not a video. Some servers send no
// type, or a generic one, for less common extensions (.m4v): a video file name
// served as anything but a page counts, and the browser recognises the film itself.
const VIDEO_FILE = /\.(mp4|m4v|webm|mov|ogv)$/i
const isVideo = (res, src) => {
  if (!res.ok) return false
  const type = (res.headers.get('content-type') ?? '').toLowerCase()
  if (type.startsWith('video/')) return true
  return VIDEO_FILE.test(src) && (type === '' || type.startsWith('application/octet-stream') || type.startsWith('application/mp4'))
}
let probed = false
export function probeVideos() {
  if (probed) return
  probed = true
  Promise.all(
    VIDEOS.map((v) =>
      fetch(encodeURI(v.src), { method: 'HEAD' })
        .then((res) => [v.id, isVideo(res, v.src)])
        .catch(() => [v.id, false]),
    ),
  ).then((results) => emit({ available: Object.fromEntries(results) }))
}

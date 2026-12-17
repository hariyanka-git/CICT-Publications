import { useSyncExternalStore } from 'react'
import { claimPlayback, connectMedia, duckBGM, initAudio, isMuted, releasePlayback } from './AudioManager'

// The spoken narrations (ElevenLabs, voice: Rajan): a book's catalogue entry, a
// newsletter issue's overview, a room's guide. One shared <audio> element plays
// them, routed through the museum's audio graph so the mute button silences it
// and the analyser sees it. Starting one stops any other recording (see
// claimPlayback); so does muting, leaving the room or closing its modal.
//
// Each narration is identified by a key (e.g. 'publications:6'); the state says
// which key is loaded, so each button can show whether it is the one playing.

const OWNER = 'narration'
let audio = null
let state = { key: null, playing: false, loading: false, time: 0, duration: 0, error: null }
const listeners = new Set()

function emit(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

function element() {
  if (audio) return audio
  audio = new Audio()
  audio.preload = 'auto'
  // the background music pauses while a narration speaks (AudioManager: foreground)
  audio.addEventListener('play', () => {
    emit({ playing: true, error: null })
    duckBGM(true, OWNER)
  })
  audio.addEventListener('pause', () => {
    emit({ playing: false, loading: false })
    duckBGM(false, OWNER)
  })
  audio.addEventListener('waiting', () => emit({ loading: true }))
  audio.addEventListener('playing', () => emit({ loading: false }))
  audio.addEventListener('loadedmetadata', () => emit({ duration: audio.duration || 0 }))
  audio.addEventListener('timeupdate', () => emit({ time: audio.currentTime }))
  audio.addEventListener('ended', () => {
    releasePlayback(OWNER)
    emit({ playing: false, time: 0 })
  })
  audio.addEventListener('error', () => {
    if (!audio.getAttribute('src')) return // emptied on purpose by stopNarration
    releasePlayback(OWNER)
    duckBGM(false, OWNER)
    emit({ playing: false, loading: false, error: 'This narration could not be played.' })
  })
  return audio
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const snapshot = () => state

/** The narration state: { key, playing, loading, time, duration, error }. */
export function useNarration() {
  return useSyncExternalStore(subscribe, snapshot)
}

/** Plays `src` as narration `key` (from the start if it isn't already loaded). Call from a click. */
export function playNarration(key, src) {
  if (!src || isMuted()) return
  initAudio()
  const el = element()
  // through the graph: the mute button and the analyser both reach it
  connectMedia(el)
  claimPlayback(OWNER, pauseNarration)
  if (state.key !== key) {
    el.src = src
    emit({ key, time: 0, duration: 0, loading: true, error: null })
  }
  el.play().catch(() => emit({ playing: false, loading: false }))
}

export function pauseNarration() {
  audio?.pause()
}

/** Play or pause narration `key`. */
export function toggleNarration(key, src) {
  if (state.key === key && state.playing) pauseNarration()
  else playNarration(key, src)
}

/** Stops and unloads the narration; with `key`, only if that one is loaded. */
export function stopNarration(key) {
  if (!audio || (key && state.key !== key)) return
  releasePlayback(OWNER)
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
  emit({ key: null, playing: false, loading: false, time: 0, duration: 0, error: null })
}

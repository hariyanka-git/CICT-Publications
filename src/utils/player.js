import { useSyncExternalStore } from 'react'
import { claimPlayback, connectMedia, duckBGM, initAudio, isMuted, releasePlayback, stopRoomEnterAudio } from './AudioManager'

// One shared <audio> element for the audio books, so the HTML player, the 3D
// play button in the Audio Books Room and the header chip stay in sync.
// Files are streamed (preload="none"): nothing is fetched until play.
//
// A track with an `intro` (its spoken introduction, from the ElevenLabs
// narrations) plays that first, then the recording itself: `phase` says which.

const OWNER = 'audiobook'
let audio = null
let tracks = []
let state = { track: null, phase: 'main', playing: false, loading: false, time: 0, duration: 0, volume: 1, error: null }
const listeners = new Set()

function emit(patch) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

function element() {
  if (audio) return audio
  audio = new Audio()
  audio.preload = 'none'
  audio.volume = state.volume
  // the background music pauses while a recording plays (AudioManager: foreground)
  audio.addEventListener('play', () => {
    emit({ playing: true, error: null })
    duckBGM(true, 'audiobook')
  })
  audio.addEventListener('pause', () => {
    emit({ playing: false })
    duckBGM(false, 'audiobook')
  })
  audio.addEventListener('waiting', () => emit({ loading: true }))
  audio.addEventListener('playing', () => emit({ loading: false }))
  audio.addEventListener('canplay', () => emit({ loading: false }))
  audio.addEventListener('loadedmetadata', () => emit({ duration: audio.duration || 0 }))
  audio.addEventListener('timeupdate', () => emit({ time: audio.currentTime }))
  audio.addEventListener('ended', () => (state.phase === 'intro' ? skipIntro() : next()))
  audio.addEventListener('error', () => {
    // a missing introduction must not keep the recording from playing
    if (state.phase === 'intro') return skipIntro()
    emit({ loading: false, playing: false, error: 'This recording could not be played.' })
    duckBGM(false, 'audiobook')
  })
  return audio
}

const recordingUrl = (track) => track.src ?? encodeURI(`/${track.file}`)

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const snapshot = () => state

export function usePlayer() {
  return useSyncExternalStore(subscribe, snapshot)
}

export function setPlaylist(list) {
  tracks = list
}

export function playTrack(track) {
  if (isMuted()) return
  initAudio()
  // an audio book takes over from a room's welcome, a narration or another player
  stopRoomEnterAudio()
  claimPlayback(OWNER, pause)
  const el = element()
  connectMedia(el)
  if (state.track?.id !== track.id) {
    // the audio books carry their URL ready-encoded (`src`); the introduction comes first
    const phase = track.intro ? 'intro' : 'main'
    el.src = phase === 'intro' ? track.intro : recordingUrl(track)
    emit({ track, phase, time: 0, duration: 0, loading: true, error: null })
  }
  el.play().catch(() => emit({ loading: false }))
}

// From the introduction straight on to the recording.
export function skipIntro() {
  if (!audio || state.phase !== 'intro') return
  audio.src = recordingUrl(state.track)
  emit({ phase: 'main', time: 0, duration: 0, loading: true })
  audio.play().catch(() => emit({ loading: false, playing: false }))
}

// Stops the audio book, e.g. while a book's narration plays in its details.
export function pause() {
  audio?.pause()
  releasePlayback(OWNER)
}

export function togglePlay() {
  if (!state.track) {
    if (tracks[0]) playTrack(tracks[0])
    return
  }
  const el = element()
  if (el.paused) playTrack(state.track)
  else el.pause()
}

export function seek(seconds) {
  if (!audio || !state.duration) return
  audio.currentTime = Math.max(0, Math.min(seconds, state.duration))
}

export function setVolume(value) {
  const volume = Math.max(0, Math.min(1, value))
  if (audio) audio.volume = volume
  emit({ volume })
}

export function skip(seconds) {
  seek(state.time + seconds)
}

export function next() {
  const i = tracks.findIndex((t) => t.id === state.track?.id)
  if (i >= 0 && i < tracks.length - 1) playTrack(tracks[i + 1])
  else audio?.pause()
}

export function previous() {
  const i = tracks.findIndex((t) => t.id === state.track?.id)
  if (state.time > 5 || i <= 0) seek(0)
  else playTrack(tracks[i - 1])
}

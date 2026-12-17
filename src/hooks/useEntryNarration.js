import { useCallback, useEffect, useRef, useState } from 'react'
import { holdBGM, initAudio, isMuted } from '../utils/AudioManager'

// The welcome narration, played between pressing Enter and going in. The file
// is preloaded while the hall loads; pressing Enter silences the music, plays
// the narration, and calls `onEnter` when it ends (or is skipped), bringing
// the music back. Where it can't play (sound muted, entered by scrolling,
// which browsers don't count as a gesture that allows sound, or the file is
// missing) the visitor goes straight in.

const URL = encodeURI('/Audio files/Enter in audio.mp3')
const VOLUME = 0.8

export default function useEntryNarration(onEnter) {
  const audio = useRef(null)
  const done = useRef(false)
  const [narrating, setNarrating] = useState(false)

  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    audio.current?.pause()
    setNarrating(false)
    holdBGM(false)
    onEnter()
  }, [onEnter])
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  }, [finish])

  useEffect(() => {
    const el = new Audio()
    el.preload = 'auto'
    el.volume = VOLUME
    el.src = URL
    const ended = () => finishRef.current()
    // a file that fails mid-way must not leave the visitor waiting
    const failed = () => el.played.length && finishRef.current()
    el.addEventListener('ended', ended)
    el.addEventListener('error', failed)
    audio.current = el
    return () => {
      el.removeEventListener('ended', ended)
      el.removeEventListener('error', failed)
      el.pause()
      el.removeAttribute('src')
      el.load()
      // leaving early (e.g. the screen switches layout) must not keep the music silent
      if (!done.current) holdBGM(false)
    }
  }, [])

  // called from the Enter button's click, so playback is user-initiated
  const begin = useCallback(() => {
    const el = audio.current
    const allowed = navigator.userActivation ? navigator.userActivation.isActive : true
    if (!el || isMuted() || !allowed || el.error) return finish()
    initAudio()
    holdBGM(true)
    setNarrating(true)
    el.currentTime = 0
    el.play().catch(finish)
  }, [finish])

  return { begin, skip: finish, narrating }
}

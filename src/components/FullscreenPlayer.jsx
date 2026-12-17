import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import TheatreBar from './TheatreBar'
import { exitFullscreen, getFullscreenControlsHost, toggleVideo, useVideoPlayer } from '../utils/videoPlayer'
import { videoById } from '../data/videosData'
import { useLanguage } from '../context/LanguageContext'
import './FullscreenPlayer.css'

// The full-screen film's controls: the theatre's bar, drawn inside the
// full-screen container (utils/videoPlayer.js, enterFullscreen) along with the
// film's title. They fade out after a few seconds of stillness while the film
// plays, and come back on any movement, touch or key; the pointer hides with
// them. Clicking the picture plays or pauses; double-clicking leaves.

const IDLE_MS = 2800

export default function FullscreenPlayer() {
  const { playing, currentId } = useVideoPlayer()
  const host = getFullscreenControlsHost()
  const root = host.parentElement
  const [awake, setAwake] = useState(true)
  const { t, tr, bilingual } = useLanguage()
  const film = videoById(currentId)
  const filmTitle = film ? tr({ en: film.titleEn, ta: film.titleTa }) : t('video.film')
  const shown = awake || !playing

  // any movement wakes the controls; stillness while playing hides them
  useEffect(() => {
    let timer = 0
    const wake = () => {
      setAwake(true)
      clearTimeout(timer)
      timer = setTimeout(() => setAwake(false), IDLE_MS)
    }
    wake()
    root.addEventListener('pointermove', wake)
    root.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    return () => {
      clearTimeout(timer)
      root.removeEventListener('pointermove', wake)
      root.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [root])

  useEffect(() => {
    root.classList.toggle('is-idle', !shown)
  }, [root, shown])

  // clicks on the picture itself (not on the controls)
  useEffect(() => {
    const onClick = (e) => {
      if (e.target.tagName === 'VIDEO') toggleVideo()
    }
    const onDouble = (e) => {
      if (e.target.tagName === 'VIDEO') exitFullscreen()
    }
    root.addEventListener('click', onClick)
    root.addEventListener('dblclick', onDouble)
    return () => {
      root.removeEventListener('click', onClick)
      root.removeEventListener('dblclick', onDouble)
    }
  }, [root])

  // Esc when the browser didn't go full screen (it handles Esc itself when it
  // did); caught first, so it doesn't also step back out of the theatre
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      exitFullscreen()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  return createPortal(
    <div className={`vfs-ui${shown ? '' : ' is-hidden'}`}>
      {film && (
        <p className="vfs-title">
          <span>
            {film.number}. {filmTitle}
          </span>
          {bilingual && <span lang="ta">{film.titleTa}</span>}
        </p>
      )}
      <TheatreBar title={filmTitle} />
    </div>,
    host,
  )
}

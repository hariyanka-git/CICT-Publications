import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GuidedTourControls from './GuidedTourControls'
import { TOUR_STOPS } from '../hooks/useTour'
import { useLanguage } from '../context/LanguageContext'

/*
 * The guided tour's overlay: a parchment card for the stop being shown (the
 * atrium's welcome badge during its 360° sweep, a one- or two-line summary
 * at every other stop) and the control bar. The camera itself is flown by the Director.
 */
export default function GuidedTour({ tour, reducedMotion }) {
  const { state, stop, exit, togglePause } = tour
  const { tr, pair } = useLanguage()

  // Escape leaves the tour, the space bar pauses it
  useEffect(() => {
    if (!state) return
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, button, [contenteditable="true"]')) return
      if (e.key === 'Escape') exit()
      else if (e.key === ' ') {
        e.preventDefault()
        togglePause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, exit, togglePause])

  if (!state) return null
  const intro = state.step === 0
  const move = reducedMotion ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: -14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } }

  return (
    <>
      <AnimatePresence>
        {state.phase === 'showing' && (
          <motion.section key={state.step} className={`tour-card${intro ? ' is-intro' : ''}`} role="status" aria-live="polite" {...move} transition={{ duration: 0.5, ease: 'easeOut' }}>
            <h2>
              {pair(stop)[0]}
              {pair(stop)[1] && <span lang="ta"> | {pair(stop)[1]}</span>}
            </h2>
            {stop.lines.map((line) => (
              <p key={line}>{tr(line)}</p>
            ))}
          </motion.section>
        )}
      </AnimatePresence>
      <GuidedTourControls step={state.step} total={TOUR_STOPS.length} stop={stop} paused={state.paused} onPrev={tour.prev} onTogglePause={togglePause} onNext={tour.next} onExit={exit} />
    </>
  )
}

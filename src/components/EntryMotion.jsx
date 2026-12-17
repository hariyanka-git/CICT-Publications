import { motion } from 'framer-motion'
import { playSFX } from '../utils/AudioManager'

/*
 * The welcome page's Enter button in motion: it pops towards the visitor on
 * hover (with a pulsing golden aura and a shine across it) and presses in when
 * clicked. Also the cue shown while the welcome narration plays.
 */

const POP = { type: 'spring', stiffness: 300, damping: 18 }

const BUTTON = {
  rest: { scale: 1, z: 0, transition: POP },
  hover: { scale: 1.06, z: 25, transition: POP },
  pressed: { scale: 0.95, z: -10, transition: { duration: 0.08 } },
}
const AURA = {
  rest: { opacity: 0, transition: { duration: 0.3 } },
  hover: { opacity: [0.75, 1, 0.75], transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } },
}
const SHINE = {
  rest: { x: '-160%', transition: { duration: 0 } },
  hover: { x: '260%', transition: { duration: 0.9, ease: 'easeOut' } },
}
const ARROW = { rest: { x: 0 }, hover: { x: 6 } }

// The label's arrow, sliding right as the button pops (where the label is real text).
export function EnterArrow() {
  return (
    <motion.span className="enter-arrow" variants={ARROW} aria-hidden="true">
      →
    </motion.span>
  )
}

// `onHot(bool)`, optional, reports hovering; `entering` holds the
// pressed pose while the screen dives away.
export function EnterButton({ className, onClick, entering, onHot, disabled = false, children }) {
  return (
    <motion.button
      type="button"
      className={`enter-motion ${className}`}
      onClick={onClick}
      disabled={disabled}
      variants={BUTTON}
      initial="rest"
      animate={entering ? 'pressed' : 'rest'}
      whileHover={entering ? undefined : 'hover'}
      whileTap="pressed"
      onHoverStart={() => {
        playSFX('click', { soft: true })
        onHot?.(true)
      }}
      onHoverEnd={() => onHot?.(false)}
    >
      <motion.span className="cta-aura" variants={AURA} aria-hidden="true" />
      {children}
      <span className="cta-shine" aria-hidden="true">
        <motion.span variants={SHINE} style={{ skewX: -20 }} />
      </span>
    </motion.button>
  )
}

// While the welcome narration plays: a gold pulse wave, what is happening in
// both languages, and a way straight in. `label` is false where the button
// already says it.
export function NarrationCue({ className = '', onSkip, label = true }) {
  return (
    <div className={`narration-cue ${className}`}>
      {label && (
        <p className="narration-status" role="status">
          <NarrationWave />
          Playing Narration… <span lang="ta">குரல் ஒலித்தல்…</span>
        </p>
      )}
      <button type="button" className="narration-skip" onClick={onSkip}>
        Skip Audio &amp; Enter →
      </button>
    </div>
  )
}

export function NarrationWave() {
  return (
    <span className="narration-wave" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  )
}

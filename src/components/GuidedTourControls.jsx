import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

// The tour's bar at the bottom of the screen: step back, pause, skip, exit.
export default function GuidedTourControls({ step, total, stop, paused, onPrev, onTogglePause, onNext, onExit }) {
  const { t, tr, bilingual } = useLanguage()
  return (
    <div className="tour-controls" role="toolbar" aria-label={t('tour.label')}>
      <p className="tour-step" aria-live="polite">
        {t('tour.step', { n: step + 1, total })} — {bilingual ? <><span lang="ta">{stop.ta}</span> | {stop.en}</> : tr(stop)}
      </p>
      <div className="tour-buttons">
        <button type="button" className="pill-btn" onClick={onPrev} disabled={step === 0}>
          <SkipBack size={15} aria-hidden="true" /> {t('tour.prev')}
        </button>
        <button type="button" className="pill-btn" onClick={onTogglePause} aria-pressed={paused}>
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />} {paused ? t('player.play') : t('player.pause')}
        </button>
        <button type="button" className="pill-btn" onClick={onNext}>
          <SkipForward size={15} aria-hidden="true" /> {step === total - 1 ? t('tour.finish') : t('common.next')}
        </button>
        <button type="button" className="pill-btn" onClick={onExit}>
          <X size={15} aria-hidden="true" /> {t('tour.exit')}
        </button>
      </div>
    </div>
  )
}

import { Maximize, Minimize, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react'
import { playSFX } from '../utils/AudioManager'
import { enterFullscreen, exitFullscreen, seekVideo, setVideoVolume, toggleVideo, useVideoPlayer } from '../utils/videoPlayer'
import { useLanguage } from '../context/LanguageContext'
import './TheatreBar.css'

// Stage 2 of the Video Archive: the media bar centred along the foot of the
// theatre, in the page rather than on the 3D screen, so it never covers text
// or panels. Play / pause, the lotus timeline with its times, mute and volume,
// and Full Screen. The same bar is the full-screen player's controls
// (FullscreenPlayer.jsx), where the last button leaves full screen instead.

const clock = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '0:00'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(Math.floor(s % 60)).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

export default function TheatreBar({ title }) {
  const { t } = useLanguage()
  const { playing, loading, time, duration, volume, error, fullscreen } = useVideoPlayer()
  const press = (fn) => () => {
    playSFX('click', { soft: true })
    fn()
  }
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const at = Math.min(time, duration || 0)
  return (
    <div className="tb" role="group" aria-label={t('video.player', { title })}>
      <button type="button" className="tb-btn tb-main" onClick={press(toggleVideo)} aria-label={playing ? t('player.pause') : t('player.play')} disabled={!!error}>
        {playing ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" />}
      </button>
      <span className="tb-time" aria-live="off">
        {loading && playing ? '…' : clock(at)} <span className="tb-sep">/</span> {clock(duration)}
      </span>
      <input
        type="range"
        className="tb-range tb-seek"
        min={0}
        max={duration || 0}
        step={0.1}
        value={at}
        disabled={!duration}
        onChange={(e) => seekVideo(Number(e.target.value))}
        aria-label={t('player.seek')}
        aria-valuetext={`${clock(at)} of ${clock(duration)}`}
        style={{ '--p': duration ? `${(at / duration) * 100}%` : '0%' }}
      />
      <button type="button" className="tb-btn" onClick={press(() => setVideoVolume(volume ? 0 : 1))} aria-label={volume ? t('video.mute') : t('video.unmute')}>
        <VolumeIcon size={18} aria-hidden="true" />
      </button>
      <input
        type="range"
        className="tb-range tb-volume"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => setVideoVolume(Number(e.target.value))}
        aria-label={t('player.volume')}
        aria-valuetext={`${Math.round(volume * 100)}%`}
        style={{ '--p': `${volume * 100}%` }}
      />
      {/* (not through `press`: the browser only allows full screen straight from the click) */}
      <button
        type="button"
        className="tb-zoom"
        onClick={() => {
          if (fullscreen) exitFullscreen()
          else enterFullscreen()
          playSFX('click', { soft: true })
        }}
        aria-label={fullscreen ? t('player.leaveFullscreen') : t('player.fullscreen')}
        title={fullscreen ? t('video.exitFullscreenHint') : t('video.fullscreenHint')}
      >
        {fullscreen ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
        <span>{fullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
      </button>
      {error && (
        <p className="tb-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Clapperboard, Clock, DoorOpen, ExternalLink, Play, Star, Youtube } from 'lucide-react'
import { VIDEOS, YOUTUBE_VIDEOS, youtubeThumbnails } from '../data/videosData'
import { VIDEO_RECORD } from '../data/chemmozhi2024'
import RecordSections from './RecordSections'
import ListenButtons from './ListenButtons'
import { getSettings } from '../data/siteSettings'
import { playSFX } from '../utils/AudioManager'
import { probeVideos, useVideoPlayer } from '../utils/videoPlayer'
import { useLanguage } from '../context/LanguageContext'
import './VideoGallery.css'

// Stage 1 of the Video Archive: every film as a card on a full-width gallery,
// shown on arriving in the room. Choosing a ready film (`onChoose`, called
// straight from the click so the browser lets it play with sound) opens the
// theatre; films whose files aren't in place yet are marked Coming Soon.

const clock = (s) => {
  if (!Number.isFinite(s) || s <= 0) return null
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(Math.floor(s % 60)).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

// The card's 16:9 preview: the film's own frame half a second in, loaded with
// its metadata only (no sound, no playback), which also gives its length.
function Thumbnail({ src, ready, onDuration }) {
  const [shown, setShown] = useState(false)
  if (!ready) {
    return (
      <span className="vg-thumb is-empty" aria-hidden="true">
        <Clapperboard size={40} strokeWidth={1.3} />
      </span>
    )
  }
  return (
    <span className={`vg-thumb${shown ? ' is-shown' : ''}`} aria-hidden="true">
      <video
        src={`${encodeURI(src)}#t=0.5`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        onLoadedMetadata={(e) => onDuration(e.currentTarget.duration)}
        onLoadedData={() => setShown(true)}
      />
      <span className="vg-play">
        <Play size={26} fill="currentColor" />
      </span>
    </span>
  )
}

// A film on the institute's YouTube channel: its picture, Tamil title and "Watch on
// YouTube" each open it on YouTube in a new tab. The Tamil title is the film's own
// and always shown; beneath it, what it means in the visitor's language.
const YT_LINK = { target: '_blank', rel: 'noopener noreferrer' }

function YouTubeCard({ v }) {
  const { t, tr, pair, bilingual } = useLanguage()
  // which of YouTube's picture addresses is tried (past the last: none loaded)
  const [thumbTry, setThumbTry] = useState(0)
  const thumb = youtubeThumbnails(v.url)[thumbTry]
  const meaning = bilingual ? v.titleEn : tr({ en: v.titleEn, ta: v.titleTa })
  const [cat, catTa] = pair(v.category)
  const click = () => playSFX('click')
  return (
    <article className="vg-card vg-yt-card">
      {/* the title link below carries the name; this one is a larger target for the pointer */}
      <a className="vg-media" href={v.url} {...YT_LINK} tabIndex={-1} aria-hidden="true" onClick={click}>
        {thumb ? (
          <span className="vg-thumb is-shown">
            <img key={thumb} src={thumb} alt="" loading="lazy" decoding="async" onError={() => setThumbTry((n) => n + 1)} />
          </span>
        ) : (
          <span className="vg-thumb is-empty">
            <Clapperboard size={40} strokeWidth={1.3} />
          </span>
        )}
        <span className="vg-play">
          <Play size={26} fill="currentColor" />
        </span>
        <span className="vg-number">{v.number}</span>
        <span className="vg-duration">
          <Clock size={12} aria-hidden="true" /> {v.duration}
        </span>
      </a>
      <div className="vg-body">
        <span className="vg-badge">
          {cat}
          {catTa && <> · <span lang="ta">{catTa}</span></>}
        </span>
        <h4 className="vg-yt-title">
          <a href={v.url} {...YT_LINK} lang="ta" onClick={click}>
            {/* the last word and the icon never part, so the icon ends the title's last line */}
            {v.titleTa.slice(0, v.titleTa.lastIndexOf(' ') + 1)}
            <span className="vg-yt-last">
              {v.titleTa.slice(v.titleTa.lastIndexOf(' ') + 1)}
              <ExternalLink className="vg-yt-ext" size={14} aria-hidden="true" />
            </span>
            <span className="sr-only"> ({t('video.newTab')})</span>
          </a>
        </h4>
        {meaning !== v.titleTa && <p className="vg-yt-meaning">{meaning}</p>}
        {bilingual ? (
          <>
            <p className="vg-blurb vg-blurb-ta" lang="ta">
              {v.blurbTa}
            </p>
            <p className="vg-blurb" lang="en">
              {v.blurb}
            </p>
          </>
        ) : (
          <p className="vg-blurb">{tr({ en: v.blurb, ta: v.blurbTa })}</p>
        )}
        <ListenButtons kind="videos" id={v.id} />
        <a className="vg-yt-watch" href={v.url} {...YT_LINK} onClick={click}>
          <Youtube size={16} aria-hidden="true" /> {t('video.watchOnYoutube')}
          <span className="sr-only">: {v.titleTa} ({t('video.newTab')})</span>
        </a>
      </div>
    </article>
  )
}

export default function VideoGallery({ onChoose, onHallway }) {
  const { t, tTa, tr, pair, bilingual } = useLanguage()
  const { available } = useVideoPlayer()
  const { display } = getSettings() // the admin dashboard's display settings
  const [durations, setDurations] = useState({})
  useEffect(() => probeVideos(), [])
  const probed = Object.keys(available).length > 0
  return (
    <section className="vg" aria-labelledby="vg-title">
      <div className="vg-inner">
        <header className="vg-head">
          <div>
            <p className="vg-kicker">{t('video.kicker')}</p>
            <h2 id="vg-title">
              {t('video.gallery')} {bilingual && <span lang="ta">வீடியோக்கள்</span>}
            </h2>
            <p className="vg-lead">{t('video.lead')}</p>
          </div>
          <button type="button" className="pill-btn" onClick={onHallway}>
            <DoorOpen size={16} aria-hidden="true" /> {t('panel.toHallway')}
          </button>
        </header>

        <ol className="vg-grid">
          {VIDEOS.map((v) => {
            // until the files have been checked, treat each film as ready
            const ready = available[v.id] !== false
            // (the admin dashboard can hide the films still to come)
            if (!ready && !display.comingSoonFilms) return null
            const duration = clock(durations[v.id])
            return (
              <li key={v.id}>
                <article className={`vg-card${ready ? '' : ' is-soon'}${v.featured ? ' is-featured' : ''}`}>
                <button
                  type="button"
                  className="vg-hit"
                  disabled={!ready || !probed}
                  aria-label={ready ? t('video.watch', { title: `${v.number}. ${tr({ en: v.titleEn, ta: v.titleTa })}` }) : t('video.comingSoonFor', { title: `${v.number}. ${tr({ en: v.titleEn, ta: v.titleTa })}` })}
                  onClick={() => {
                    playSFX('click')
                    onChoose(v.id)
                  }}
                >
                  <span className="vg-media">
                    <Thumbnail src={v.src} ready={ready} onDuration={(d) => setDurations((old) => ({ ...old, [v.id]: d }))} />
                    <span className="vg-number">{v.number}</span>
                    {v.featured && ready && (
                      <span className="vg-featured">
                        <Star size={11} fill="currentColor" aria-hidden="true" /> {t('video.featured')}
                      </span>
                    )}
                    {ready ? duration && (
                      <span className="vg-duration">
                        <Clock size={12} aria-hidden="true" /> {duration}
                      </span>
                    ) : (
                      <span className="vg-soon">
                        {t('video.comingSoon')}
                        {bilingual && <> · <span lang="ta">{tTa('video.comingSoon')}</span></>}
                      </span>
                    )}
                  </span>
                  <span className="vg-body">
                    {v.category && (
                      <span className="vg-badge">
                        {pair(v.category)[0]}
                        {pair(v.category)[1] && <> · <span lang="ta">{pair(v.category)[1]}</span></>}
                      </span>
                    )}
                    <span className="vg-title">{pair({ en: v.titleEn, ta: v.titleTa })[0]}</span>
                    {bilingual && (
                      <span className="vg-ta" lang="ta">
                        {v.titleTa}
                      </span>
                    )}
                    <span className="vg-blurb">{bilingual ? v.blurb : tr({ en: v.blurb, ta: v.blurbTa })}</span>
                    {bilingual && v.blurbTa && (
                      <span className="vg-blurb vg-blurb-ta" lang="ta">
                        {v.blurbTa}
                      </span>
                    )}
                  </span>
                </button>
                {/* beside the card's button, not in it: a button can't hold buttons */}
                <ListenButtons kind="videos" id={v.id} className="vg-listen" />
                </article>
              </li>
            )
          })}
        </ol>

        {display.youtubeSection && YOUTUBE_VIDEOS.length > 0 && (
        <section className="vg-yt" aria-labelledby="vg-yt-title">
          <header className="vg-subhead">
            <h3 id="vg-yt-title">
              <Youtube size={22} aria-hidden="true" /> {t('video.youtubeHeading')}
              {bilingual && <span lang="ta">{tTa('video.youtubeHeading')}</span>}
            </h3>
            <p className="vg-lead">{t('video.youtubeLead')}</p>
          </header>
          <ol className="vg-grid">
            {YOUTUBE_VIDEOS.map((v) => (
              <li key={v.id}>
                <YouTubeCard v={v} />
              </li>
            ))}
          </ol>
        </section>
        )}

        {/* the institute's broadcast work, beneath the films */}
        <RecordSections sections={VIDEO_RECORD} scroll={false} className="vg-record" />
      </div>
    </section>
  )
}

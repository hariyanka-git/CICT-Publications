import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, DoorOpen, History, ScrollText } from 'lucide-react'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import LoadingScreen from './components/LoadingScreen'
import Sidebar from './components/Sidebar'
import GuidedTour from './components/GuidedTour'
import useTour from './hooks/useTour'
import { placeLabel, roomById } from './data/rooms'
import { loadPublications } from './data/publications'
import { TIMELINE } from './data/timeline'
import { playSFX, setMusicPlace, setWelcomeLanguage } from './utils/AudioManager'
import useRoomWelcome from './hooks/useRoomWelcome'
import VisitorBadge from './components/VisitorBadge'
import { startsWithReducedMotion } from './data/siteSettings'
import { stopNarration } from './utils/audioPlayer'
import { enterFullscreen, playVideo, stopVideo, unloadVideo, useVideoFullscreen } from './utils/videoPlayer'
import { videoById } from './data/videosData'
import { useLanguage } from './context/LanguageContext'
import './App.css'

// The 3D bundle loads in the background while the welcome page is shown.
const Scene3D = lazy(() => import('./components/Scene3D'))
// Panels load the first time they are opened.
const AboutBook = lazy(() => import('./components/book/AboutBook'))
const NewsExhibits = lazy(() => import('./components/NewsExhibits'))
const RoomPanel = lazy(() => import('./components/RoomPanel'))
const PdfModal = lazy(() => import('./components/PdfReader').then((m) => ({ default: m.PdfModal })))
const BookDetailsPanel = lazy(() => import('./components/BookDetailsPanel'))
const AboutRoomView = lazy(() => import('./components/AboutRoomView'))
const AchievementsRoomView = lazy(() => import('./components/AchievementModal'))
const AudioBooksOverlay = lazy(() => import('./components/AudioBooksOverlay'))
const VideoGallery = lazy(() => import('./components/VideoGallery'))
const NewsletterRoom = lazy(() => import('./components/NewsletterRoom'))
const AudioBooksRoom = lazy(() => import('./components/AudioBooksRoom'))
const TimelineShowcase = lazy(() => import('./components/TimelineShowcase'))
const TheatreBar = lazy(() => import('./components/TheatreBar'))
const FullscreenPlayer = lazy(() => import('./components/FullscreenPlayer'))
const RecordModal = lazy(() => import('./components/RecordSections').then((m) => ({ default: m.RecordModal })))

// The rooms without a side panel open the institute's 2024 record from a button at
// the foot of the view (the others show it in their panel or gallery). Their hint,
// button and title are the interface strings record.<room>.*. The Achievements room's
// button opens its overview of every achievement instead (achievementsData.js
// OVERVIEW_ID, named here so the main bundle doesn't take in the room's data).
const RECORD_ROOMS = { about: true, achievements: true, audio: true }
const ACHIEVEMENTS_OVERVIEW = 'overview'

// the admin dashboard's choice (siteSettings.js), else the visitor's device setting
const prefersReducedMotion = startsWithReducedMotion

function Notice({ children }) {
  const { t } = useLanguage()
  return (
    <div className="scene-notice" role="alert">
      <p>{children ?? t('notice.loadFailed')}</p>
      <button type="button" className="pill-btn" onClick={() => window.location.reload()}>
        {t('notice.reload')}
      </button>
    </div>
  )
}

// how long the atrium's hint bar stays after the visitor arrives there
const ATRIUM_HINT_MS = 60_000

// a hint line at the foot of the view: in Tamil & English, the Tamil under the English
function HintText({ k, vars }) {
  const { tPair } = useLanguage()
  const [main, ta] = tPair(k, vars)
  return (
    <p>
      {main}
      {ta && (
        <span className="hint-ta" lang="ta">
          {ta}
        </span>
      )}
    </p>
  )
}

const typing = (e) => e.target.closest?.('input, textarea, select, [contenteditable="true"]')

function App() {
  const { t, tr, tPair, pair, bilingual, lang } = useLanguage()
  // the 3D world always tries to start; false only if it really couldn't
  const [webgl, setWebgl] = useState(true)
  const [sceneReady, setSceneReady] = useState(false)
  const [assetProgress, setAssetProgress] = useState(0) // textures, 0–100
  const [wantsEnter, setWantsEnter] = useState(false)
  const [landingGone, setLandingGone] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // where the visitor asked to be, and where the camera actually is
  const [destination, setDestination] = useState('atrium')
  const [scenePlace, setScenePlace] = useState('intro')
  const [busy, setBusy] = useState(true)
  const [focus, setFocus] = useState(null) // { room, id } picked in a room
  // when the tour ends, the visitor stays wherever it left them
  const tour = useTour(setDestination)
  const guided = !!tour.state
  const [resetSignal, setResetSignal] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const [bookQuery, setBookQuery] = useState('')
  const [reading, setReading] = useState(null) // { docId, page, title }, or { bookId } for a book's details
  const [isAboutOpen, setIsAboutOpen] = useState(false) // opened from the floating book
  const [aboutOrigin, setAboutOrigin] = useState(null) // where on screen it was clicked
  const [aboutSettled, setAboutSettled] = useState(false) // fully open, hiding the scene
  const [exhibit, setExhibit] = useState(null) // the News room's newspaper or calendar, when open
  const [overlay, setOverlay] = useState(null) // the audio book player: { id: 'audiobook', tab: track id }
  // The Video Archive: the gallery first, then the theatre for the chosen film
  const [theatre, setTheatre] = useState(null) // the film id playing in the theatre
  const filmFullscreen = useVideoFullscreen() // the film is showing full screen
  const [record, setRecord] = useState(null) // the room whose 2024 record is open (RECORD_ROOMS)
  const [recordTab, setRecordTab] = useState(null) // the record's tab to open on (a room's tile asks for one)

  const ready = webgl ? sceneReady : true
  const entered = wantsEnter && ready
  // textures fill the bar to 95%; compiling the shaders is the last stretch
  const loadProgress = ready ? 100 : Math.min(99, Math.round(assetProgress * 0.95))
  // without WebGL there is no journey: the visitor is wherever they asked to be
  const place = webgl ? scenePlace : destination
  const settled = !webgl || !busy
  const room = settled ? roomById(place) : null
  // the atrium's hint bar stays a minute after the visitor arrives there, then goes
  // (and comes back on their next arrival)
  const inAtrium = webgl && settled && place === 'atrium'
  const [atriumHintGone, setAtriumHintGone] = useState(false)
  useEffect(() => {
    if (!inAtrium) return
    const timer = setTimeout(() => setAtriumHintGone(true), ATRIUM_HINT_MS)
    return () => {
      clearTimeout(timer)
      setAtriumHintGone(false)
    }
  }, [inAtrium])
  const focusId = focus && focus.room === place ? focus.id : null
  // A room greets the visitor aloud once they have arrived, in their language
  // (English, Tamil or Hindi; the institute's recording in Tamil & English), unless
  // the admin dashboard has turned the welcomes off. The music pauses meanwhile.
  useEffect(() => setWelcomeLanguage(lang), [lang])
  const welcomeCaption = useRoomWelcome(place, destination, settled)
  // a film in the Video Archive stops as soon as the visitor heads elsewhere
  useEffect(() => {
    if (destination !== 'videos') stopVideo()
  }, [destination])
  // so does any narration (a room guide, a book's or an issue's description)
  useEffect(() => stopNarration(), [destination])
  // the background music follows the visitor: each place can have its own track (admin → Music)
  useEffect(() => setMusicPlace(place), [place])
  // the theatre belongs to the Video Archive: anywhere else, it is closed
  const theatreFilm = destination === 'videos' && theatre ? videoById(theatre) : null
  const inVideos = !!room && place === 'videos'
  // (a room page pauses the 3D view; each must let go the moment the visitor chooses to
  // go elsewhere, as the camera only sets off once frames are drawn again)
  const galleryOpen = inVideos && !theatreFilm && destination === 'videos'
  // the Newsletter room's page covers the room once the visitor is in it
  const newsletterOpen = !!room && place === 'newsletter' && destination === 'newsletter'
  // the Audio Books room's shrine page, the same way
  // the Audio Books room's flat page: only where there is no 3D (with it, the room is built in 3D)
  const audioOpen = !!room && place === 'audio' && destination === 'audio' && !webgl
  // the Timeline's Milestone Showcase: open while a milestone is picked, with the
  // camera drawn up to its card (the Director), the room still in view beside it
  const timelineOpen = !!room && place === 'timeline' && destination === 'timeline' && !!focusId
  const theatreOpen = entered && place === 'videos' && !!theatreFilm

  const markReady = useCallback(() => {
    setSceneReady(true)
    // the Books and Braille rooms' catalogue data
    loadPublications().catch(() => {})
    // have the rooms' pages ready for when the camera arrives
    import('./components/TimelineShowcase').catch(() => {})
    import('./components/AudioBooksRoom').catch(() => {})
  }, [])
  // more files can join the queue as loading goes on: never let the bar slide back
  const trackProgress = useCallback((p) => setAssetProgress((old) => Math.max(old, p)), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const sceneFocus = useCallback((roomId, id) => setFocus(id ? { room: roomId, id } : null), [])
  const sceneFailed = useCallback(() => setWebgl(false), [])
  const closeReader = useCallback(() => setReading(null), [])
  // the selected book flies back to its place on the shelf as the panel closes
  const closeBookDetails = useCallback(() => {
    setReading(null)
    setFocus(null)
  }, [])
  // the narration player's |◀ ▶|: the next book's details open in the same view
  // (`opts`: { langMode, expanded, autoPlay }), and the shelf follows to it
  const navigateBook = useCallback((bookId, opts) => {
    setReading({ bookId, ...opts })
    setFocus((f) => (f?.room === 'books' ? { room: 'books', id: bookId } : f))
  }, [])
  const openAbout = useCallback((origin) => {
    setAboutOrigin(origin ?? null)
    setIsAboutOpen(true)
  }, [])
  const closeExhibit = useCallback(() => setExhibit(null), [])
  const closeRecord = useCallback(() => {
    setRecord(null)
    setRecordTab(null)
  }, [])
  // what a room's exhibit opens: the News room's newspaper or calendar; ({ record: tab })
  // the room's record on that tab;
  // or (from the Audio Books room's cards, { audiobook: id }) the player at that recording
  const openExhibit = useCallback(
    (what) => {
      if (what?.audiobook) {
        setOverlay({ id: 'audiobook', tab: what.audiobook })
        return
      }
      if (what?.record) {
        setRecordTab(what.record)
        setRecord(place)
        return
      }
      setExhibit(what)
    },
    [place],
  )
  const closeOverlay = useCallback(() => setOverlay(null), [])
  const openOverlay = useCallback((id, tab) => setOverlay({ id, tab }), [])
  const selectAchievement = useCallback(
    (id) => {
      playSFX('click')
      sceneFocus('achievements', id)
    },
    [sceneFocus],
  )
  const closeAchievement = useCallback(() => sceneFocus('achievements', null), [sceneFocus])
  const selectAboutMember = useCallback(
    (id) => {
      playSFX('click')
      sceneFocus('about', id)
    },
    [sceneFocus],
  )
  const closeAboutMember = useCallback(() => sceneFocus('about', null), [sceneFocus])
  const selectMilestone = useCallback((id) => sceneFocus('timeline', id), [sceneFocus])
  const closeMilestone = useCallback(() => sceneFocus('timeline', null), [sceneFocus])
  const closeAbout = useCallback(() => {
    setIsAboutOpen(false)
    setAboutSettled(false)
  }, [])

  const cancelTour = tour.cancel
  const goTo = useCallback(
    (dest) => {
      setDestination(dest)
      setFocus(null)
      setRecord(null)
      setRecordTab(null)
      cancelTour()
      setMenuOpen(false)
      // the Video Archive always opens on its gallery
      setTheatre(null)
    },
    [cancelTour],
  )

  // Stage 1 → 2: straight from the card's click, so the film may play with sound
  const chooseFilm = useCallback(
    (id) => {
      playVideo(id, { restart: true })
      // without the 3D theatre, the browser shows the film full screen instead,
      // and the film stops when the visitor leaves full screen
      if (!webgl) return enterFullscreen({ stopOnExit: true })
      setTheatre(id)
    },
    [webgl],
  )
  // Stage 2 → 1: the film stops and is let go
  const backToVideos = useCallback(() => {
    playSFX('click')
    unloadVideo()
    setTheatre(null)
  }, [])

  // the portal in the scene plays its own door sound before calling this
  const enterHallFromScene = useCallback(() => goTo('hallway'), [goTo])
  const enterHall = () => {
    playSFX('door-open')
    goTo('hallway')
  }

  const goHallway = () => {
    playSFX('click')
    goTo('hallway')
  }
  const goAtrium = () => {
    playSFX('click')
    goTo('atrium')
  }

  const toggleGuided = () => {
    if (guided) return tour.exit()
    setFocus(null)
    setReading(null)
    if (theatre) {
      unloadVideo()
      setTheatre(null)
    }
    tour.start()
  }

  const search = (query) => {
    setBookQuery(query)
    goTo('books')
  }

  // entering is silent: sound starts only with a Play or Listen button
  const enter = () => setWantsEnter(true)

  // Escape steps back: close a selected item first, then leave the room.
  useEffect(() => {
    if (!entered) return
    const onKey = (e) => {
      if (e.key !== 'Escape' || typing(e) || menuOpen || reading || isAboutOpen || exhibit || overlay || record) return
      if (focusId) setFocus(null)
      else if (theatreFilm) backToVideos()
      else if (room) goTo('hallway')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [entered, menuOpen, reading, isAboutOpen, exhibit, overlay, record, focusId, room, goTo, theatreFilm, backToVideos])

  // (not during the opening look up into the dome)
  const travelling = entered && webgl && busy && destination !== place && place !== 'intro'
  const travelText = travelling && (roomById(destination) ? t('travel.entering', { room: tr(roomById(destination)) }) : destination === 'hallway' ? t('travel.toHall') : t('travel.toAtrium'))
  // a film's short name for the breadcrumb: "02. Sangam"
  const filmLabel = (film) => `${film.number}. ${tr({ en: film.titleEn, ta: film.titleTa }).split(' — ')[0]}`
  // the record dialog's heading: the room's name over the record's title
  const recordHeading = (id) => {
    const [name, nameTa] = pair(roomById(id))
    const [title, titleTa] = tPair(`record.${id}.title`)
    return { eyebrow: bilingual && nameTa ? `${name} · ${nameTa}` : name, title: { en: title, ta: titleTa } }
  }

  return (
    <div className={`app${entered ? ' is-entered' : ''}${webgl ? '' : ' is-flat'}`}>
      <main className="stage">
        <div className="scene-layer" aria-hidden="true">
          {webgl && (
            <ErrorBoundary name="The 3D view" onError={sceneFailed}>
              <Suspense fallback={<div className="loading-screen">{t('loading.atrium')}</div>}>
                <Scene3D
                  mode={entered ? 'hall' : 'landing'}
                  paused={aboutSettled || !!exhibit || !!overlay || !!record || galleryOpen || newsletterOpen || audioOpen || filmFullscreen || (place === 'achievements' && !!focusId)}
                  onExhibit={openExhibit}
                  destination={destination}
                  tour={tour.scene}
                  resetSignal={resetSignal}
                  reducedMotion={reducedMotion}
                  focus={focus}
                  onFocus={sceneFocus}
                  onDoorSelect={goTo}
                  onOpenBook={openAbout}
                  onEnterHall={enterHallFromScene}
                  onRead={setReading}
                  onPlace={setScenePlace}
                  onBusy={setBusy}
                  onTourArrive={tour.arrive}
                  onTourDone={tour.done}
                  onProgress={trackProgress}
                  onReady={markReady}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>

        {entered && (
          <>
            {/* the live visitor count, bottom right (server/visitors.mjs) */}
            <VisitorBadge />
            <Header
              place={settled ? place : destination}
              detail={theatreFilm ? filmLabel(theatreFilm) : null}
              onBackToVideos={theatreFilm ? backToVideos : null}
              menuOpen={menuOpen}
              onMenu={() => setMenuOpen(true)}
              onHallway={goHallway}
              onAtrium={goAtrium}
              onReset={() => setResetSignal((n) => n + 1)}
              guided={guided}
              onGuided={toggleGuided}
              reducedMotion={reducedMotion}
              onReducedMotion={() => setReducedMotion((r) => !r)}
              onSearch={search}
              has3D={webgl}
            />

            {!webgl && !room && <Notice>{t('notice.noWebgl')}</Notice>}

            {/* the Audio Books room stands empty, with no panel; the Video Archive
                has its gallery and theatre instead */}
            {room && place !== 'about' && place !== 'achievements' && place !== 'audio' && place !== 'videos' && place !== 'newsletter' && !timelineOpen && (
              <ErrorBoundary key={place} name="The room panel" fallback={<Notice />}>
              <Suspense fallback={null}>
                <RoomPanel
                  room={place}
                  focusId={focusId}
                  onFocus={(id) => sceneFocus(place, id)}
                  onRead={setReading}
                  onHallway={goHallway}
                  bookQuery={bookQuery}
                />
              </Suspense>
              </ErrorBoundary>
            )}

            {room && place === 'achievements' && (
              <ErrorBoundary name="The Achievements page" fallback={<Notice />}>
                <Suspense fallback={null}>
                  <AchievementsRoomView flat={!webgl} selectedId={focusId} onSelect={selectAchievement} onClose={closeAchievement} />
                </Suspense>
              </ErrorBoundary>
            )}

            {galleryOpen && (
              <ErrorBoundary name="The Video Gallery" fallback={<Notice />}>
                <Suspense fallback={null}>
                  <VideoGallery onChoose={chooseFilm} onHallway={goHallway} />
                </Suspense>
              </ErrorBoundary>
            )}

            {/* the Milestone Showcase animates in beside the card the camera flies to,
                and out again as the camera draws back to the whole wall */}
            <AnimatePresence>
              {timelineOpen && (
                <ErrorBoundary key="timeline" name="The milestone showcase" fallback={<Notice />}>
                  <Suspense fallback={null}>
                    <TimelineShowcase milestoneId={focusId} onSelect={selectMilestone} onClose={closeMilestone} reducedMotion={reducedMotion} />
                  </Suspense>
                </ErrorBoundary>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {audioOpen && (
                <motion.div key="audio" className="stage-layer" initial={false} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}>
                  <ErrorBoundary name="The Audio Books room" fallback={<Notice />}>
                    <Suspense fallback={null}>
                      <AudioBooksRoom
                        onOpen={(id) => openOverlay('audiobook', id)}
                        onApps={() => {
                          playSFX('click')
                          setRecord('audio')
                        }}
                        reducedMotion={reducedMotion}
                      />
                    </Suspense>
                  </ErrorBoundary>
                </motion.div>
              )}
            </AnimatePresence>

            {newsletterOpen && (
              <ErrorBoundary name="The Newsletter room" fallback={<Notice />}>
                <Suspense fallback={null}>
                  <NewsletterRoom onRead={setReading} />
                </Suspense>
              </ErrorBoundary>
            )}

            {theatreOpen && webgl && (
              <ErrorBoundary name="The theatre controls" fallback={null}>
                <Suspense fallback={null}>
                  <TheatreBar title={tr({ en: theatreFilm.titleEn, ta: theatreFilm.titleTa })} />
                </Suspense>
              </ErrorBoundary>
            )}

            {filmFullscreen && (
              <ErrorBoundary name="The full-screen player" fallback={null}>
                <Suspense fallback={null}>
                  <FullscreenPlayer />
                </Suspense>
              </ErrorBoundary>
            )}

            {room && place === 'about' && (
              <ErrorBoundary name="The About Us page" fallback={<Notice />}>
                <Suspense fallback={null}>
                  <AboutRoomView flat={!webgl} selectedId={focusId} onSelect={selectAboutMember} onClose={closeAboutMember} />
                </Suspense>
              </ErrorBoundary>
            )}

            {travelling && !guided && (
              <p className="travel-label" role="status">
                {travelText}…
              </p>
            )}

            {/* the words of a room's spoken welcome, while it plays */}
            {welcomeCaption && (
              <p className="room-welcome" role="status">
                {welcomeCaption.lang === 'ta-en' ? (
                  <>
                    {welcomeCaption.en}
                    {welcomeCaption.ta && <span lang="ta">{welcomeCaption.ta}</span>}
                  </>
                ) : (
                  <span lang={welcomeCaption.lang}>{welcomeCaption[welcomeCaption.lang] ?? tr({ en: welcomeCaption.en, ta: welcomeCaption.ta })}</span>
                )}
              </p>
            )}

            {inAtrium && !atriumHintGone && (
              <div className="place-hint">
                <HintText k="atrium.hint" />
                <button type="button" className="pill-btn" onClick={enterHall}>
                  <DoorOpen size={16} aria-hidden="true" /> {t('atrium.enter', { place: tr(placeLabel('hallway')) })}
                </button>
              </div>
            )}
            {/* (the Audio Books room's flat page, without 3D, has this bar of its own) */}
            {room && RECORD_ROOMS[place] && !audioOpen && !focusId && !record && !guided && (
              <div className="place-hint">
                {webgl && <HintText k={`record.${place}.hint`} />}
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    if (place === 'achievements') return selectAchievement(ACHIEVEMENTS_OVERVIEW)
                    playSFX('click')
                    setRecord(place)
                  }}
                >
                  <ScrollText size={16} aria-hidden="true" /> {t(`record.${place}.button`)}
                </button>
              </div>
            )}
            {room && place === 'timeline' && !focusId && !guided && (
              <div className="place-hint">
                {webgl && <HintText k="timeline.hint" />}
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    playSFX('click')
                    selectMilestone(TIMELINE[0].id)
                  }}
                >
                  <History size={16} aria-hidden="true" /> {t('timeline.begin', { year: TIMELINE[0].year })}
                </button>
              </div>
            )}
            {webgl && settled && place === 'hallway' && !guided && (
              <div className="place-hint">
                <HintText k="hallway.hint" />
                <button type="button" className="pill-btn" onClick={goAtrium}>
                  <ArrowLeft size={16} aria-hidden="true" /> {t('hallway.back')}
                </button>
              </div>
            )}
            {webgl && <GuidedTour tour={tour} reducedMotion={reducedMotion} />}
          </>
        )}
      </main>

      {entered && <Sidebar open={menuOpen} current={destination} onSelect={goTo} onHallway={goHallway} onAtrium={goAtrium} onClose={closeMenu} />}

      <AnimatePresence>
        {isAboutOpen && (
          <ErrorBoundary key="about" name="The About panel" onError={closeAbout}>
          <Suspense fallback={null}>
            <AboutBook
              origin={aboutOrigin}
              onClose={closeAbout}
              onSettled={setAboutSettled}
              reducedMotion={reducedMotion}
              onNavigate={(id) => {
                closeAbout()
                goTo(id)
              }}
            />
          </Suspense>
          </ErrorBoundary>
        )}
      </AnimatePresence>

      {exhibit && (
        <ErrorBoundary name="The exhibit" onError={closeExhibit}>
          <Suspense fallback={null}>
            <NewsExhibits exhibit={exhibit} onClose={closeExhibit} reducedMotion={reducedMotion} />
          </Suspense>
        </ErrorBoundary>
      )}

      {overlay && (
        <ErrorBoundary name="The audio book player" onError={closeOverlay}>
          <Suspense fallback={null}>
            <AudioBooksOverlay trackId={overlay.tab} onClose={closeOverlay} />
          </Suspense>
        </ErrorBoundary>
      )}

      {record && room?.id === record && (
        <ErrorBoundary name="The institute's record" onError={closeRecord}>
          <Suspense fallback={null}>
            <RecordModal key={recordTab ?? record} room={record} {...recordHeading(record)} initialTab={recordTab} onClose={closeRecord} />
          </Suspense>
        </ErrorBoundary>
      )}

      {reading?.bookId && (
        <ErrorBoundary name="The book details" onError={closeBookDetails}>
          <Suspense fallback={null}>
            <BookDetailsPanel key={reading.bookId} bookId={reading.bookId} onClose={closeBookDetails} onNavigate={navigateBook} initial={reading} />
          </Suspense>
        </ErrorBoundary>
      )}

      {reading?.docId && (
        <ErrorBoundary name="The PDF reader" onError={closeReader}>
          <Suspense fallback={null}>
            <PdfModal docId={reading.docId} page={reading.page} title={reading.title} onClose={closeReader} />
          </Suspense>
        </ErrorBoundary>
      )}

      {!landingGone && <LoadingScreen leaving={entered} progress={loadProgress} ready={ready} onEnter={enter} onExited={() => setLandingGone(true)} reducedMotion={reducedMotion} />}
    </div>
  )
}

export default App

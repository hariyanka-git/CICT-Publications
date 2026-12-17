import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'

/*
 * Guided tour state: which stop is showing, whether the camera has arrived
 * there ('moving' → 'showing'), and whether it is paused. The camera work
 * itself lives in the Director; it reports back through arrive() / done().
 */

// In corridor order, left door then right at each pair, ending back at the
// floating book in the atrium (which opens About Us). `view` tells the
// Director how to show the stop: 'sweep', 'room' or 'book'.
export const TOUR_STOPS = [
  {
    place: 'atrium',
    view: 'sweep',
    en: 'Main Atrium',
    ta: 'மத்திய வரவேற்பு மண்டபம்',
    lines: ['Welcome to CICT 360° Virtual Atrium — gateway to ancient Tamil literature, digital archives, and cultural artifacts.'],
  },
  {
    place: 'timeline',
    view: 'room',
    en: 'CICT’s Timeline',
    ta: 'காலவரிசை',
    lines: ['Follow the golden path through the institute’s history, from the classical-language declaration of 2004 to its digital archives of 2026.'],
  },
  {
    place: 'books',
    view: 'room',
    en: 'Books Room',
    ta: 'நூல்கள் அரங்கம்',
    lines: [
      'Explore rare critical editions of Sangam literature, Tolkappiyam, and classic Tamil poetry.',
      'Click any volume to open its complete structured catalogue summary and historical notes.',
    ],
  },
  {
    place: 'audio',
    view: 'room',
    en: 'Audio Books Room',
    ta: 'ஒலிப் புத்தகங்கள் அரங்கம்',
    lines: ['Listen to authentic bards and scholars reciting classical Tamil poetry, Sangam literature, and Paṇ musical modes.'],
  },
  {
    place: 'braille',
    view: 'room',
    en: 'Braille Books Room',
    ta: 'பிரெய்லி நூல்கள் அரங்கம்',
    lines: ['Showcasing 46 Classical Tamil literary and grammatical works published in Braille for visually impaired readers worldwide.'],
  },
  {
    place: 'achievements',
    view: 'room',
    en: 'Achievements Room',
    ta: 'சாதனைகள் அரங்கம்',
    lines: ['Thirty achievements of the institute: the Tirukkural in 34 languages, 46 Braille books, 41 audio books, a television channel, digital libraries and more.'],
  },
  {
    place: 'news',
    view: 'room',
    en: 'News & Events Room',
    ta: 'செய்திகள் & நிகழ்வுகள் அரங்கம்',
    lines: [
      'Stay updated with official CICT press releases, announcements, and publication updates.',
      'Select Sep 23 on the calendar to launch the interactive AUREX’26 Tech Hackathon spiral flipbook.',
    ],
  },
  {
    place: 'atrium',
    view: 'book',
    en: 'About Us',
    ta: 'எங்களைப் பற்றி',
    lines: ['Explore institute vision, mission, official contacts, and meet our leadership team inside the central manuscript book.'],
  },
]

const LAST = TOUR_STOPS.length - 1

// `onFinish(place)` runs when the tour ends on its own or is exited, with the
// place the camera is at (or heading to), so navigation can stay there.
// The returned callbacks are stable, so passing them into the scene doesn't
// re-render it.
export default function useTour(onFinish) {
  const [state, setState] = useState(null) // { step, phase, paused }
  const latest = useRef({ state, onFinish })
  useLayoutEffect(() => {
    latest.current = { state, onFinish }
  })

  const goto = useCallback((step) => setState((s) => s && { step: Math.max(0, Math.min(LAST, step)), phase: 'moving', paused: false }), [])

  const start = useCallback(() => setState({ step: 0, phase: 'moving', paused: false }), [])
  // stops without moving the visitor anywhere (another destination was chosen)
  const cancel = useCallback(() => setState(null), [])
  const exit = useCallback(() => {
    const { state: s, onFinish: finish } = latest.current
    if (s) finish(TOUR_STOPS[s.step].place)
    setState(null)
  }, [])

  const advance = useCallback(
    (from) => {
      if (from === LAST) exit()
      else goto(from + 1)
    },
    [exit, goto],
  )
  const prev = useCallback(() => latest.current.state && goto(latest.current.state.step - 1), [goto])
  const next = useCallback(() => latest.current.state && advance(latest.current.state.step), [advance])
  const togglePause = useCallback(() => setState((s) => s && { ...s, paused: !s.paused }), [])

  // from the Director: the camera reached `step`, and later finished showing it
  const arrive = useCallback((step) => setState((s) => (s && s.step === step ? { ...s, phase: 'showing' } : s)), [])
  const done = useCallback((step) => latest.current.state?.step === step && advance(step), [advance])

  // what the Director needs: where to go, and whether time is frozen
  const step = state?.step
  const paused = state?.paused
  const scene = useMemo(() => (step == null ? null : { step, place: TOUR_STOPS[step].place, view: TOUR_STOPS[step].view, paused }), [step, paused])

  return { state, stop: state && TOUR_STOPS[state.step], scene, start, cancel, exit, prev, next, togglePause, arrive, done }
}

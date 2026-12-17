import { useCallback, useState } from 'react'
import CalendarModal from './CalendarModal'
import NewsModal from './NewsModal'
import SpiralBookModal from './SpiralBookModal'
import './NewsExhibits.css'

/**
 * The readers behind the News & Events room's exhibits. `exhibit` is the one the
 * visitor clicked. The spiral book opens from the calendar and returns to it.
 */
export default function NewsExhibits({ exhibit, onClose, reducedMotion }) {
  const [bookPage, setBookPage] = useState(null)
  const closeBook = useCallback(() => setBookPage(null), [])
  if (exhibit === 'news') return <NewsModal onClose={onClose} reducedMotion={reducedMotion} />
  return (
    <>
      {bookPage === null && <CalendarModal onClose={onClose} onOpenBook={setBookPage} reducedMotion={reducedMotion} />}
      {bookPage !== null && <SpiralBookModal startPage={bookPage} onClose={closeBook} reducedMotion={reducedMotion} />}
    </>
  )
}

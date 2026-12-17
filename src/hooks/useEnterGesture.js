import { useRef, useState } from 'react'

// Entering from the welcome screen: the button, or "scroll to explore" (a
// scroll down or an upward swipe). Nothing happens until `ready`, and only
// the first gesture counts.
export default function useEnterGesture(ready, onEnter) {
  const [entering, setEntering] = useState(false)
  const touchY = useRef(null)
  const enter = () => {
    if (!ready || entering) return
    setEntering(true)
    onEnter()
  }
  const handlers = {
    onWheel: (e) => e.deltaY > 20 && enter(),
    onTouchStart: (e) => {
      touchY.current = e.touches[0].clientY
    },
    onTouchMove: (e) => {
      if (touchY.current !== null && touchY.current - e.touches[0].clientY > 60) {
        touchY.current = null
        enter()
      }
    },
  }
  return { enter, entering, handlers }
}

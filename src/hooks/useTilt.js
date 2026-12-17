import { useEffect } from 'react'
import { useMotionValue, useSpring, useTransform } from 'framer-motion'

const SPRING = { stiffness: 150, damping: 15 }

// Pointer-follow tilt: where the mouse is relative to the centre of the
// screen, sprung, as rotateX / rotateY motion values within ±maxX / ±maxY
// degrees. Motion values update outside React, so following the pointer
// never re-renders anything. Touch doesn't tilt, and leaving the window
// eases back to level.
export default function useTilt({ maxX = 8, maxY = 10, enabled = true } = {}) {
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  useEffect(() => {
    px.set(0)
    py.set(0)
    if (!enabled) return
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      px.set(e.clientX / window.innerWidth - 0.5)
      py.set(e.clientY / window.innerHeight - 0.5)
    }
    const leave = () => {
      px.set(0)
      py.set(0)
    }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [enabled, px, py])
  const sx = useSpring(px, SPRING)
  const sy = useSpring(py, SPRING)
  return {
    rotateX: useTransform(sy, [-0.5, 0.5], [maxX, -maxX]),
    rotateY: useTransform(sx, [-0.5, 0.5], [-maxY, maxY]),
  }
}

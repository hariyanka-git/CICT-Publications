import { useLayoutEffect, useRef } from 'react'

// Wraps scenery that never moves. Once mounted, its matrices are computed one
// last time and three.js stops recomposing them every frame. Anything that
// animates, or changes position through props, must stay outside this group.
export default function Frozen({ children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    ref.current.traverse((o) => {
      o.updateMatrix()
      o.matrixAutoUpdate = false
    })
  }, [])
  return <group ref={ref}>{children}</group>
}

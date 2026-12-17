import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// One of the admin stores (content | settings | audio): loaded once, saved whole.
// `save(next)` writes it and keeps what the server returns (with its _meta).
export function useStore(name, onError) {
  const [data, setData] = useState(null)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    let alive = true
    api.load(name).then(
      (d) => alive && setData(d ?? {}),
      (error) => {
        if (!alive) return
        setData({})
        onError?.(error)
      },
    )
    return () => {
      alive = false
    }
  }, [name, onError])
  const save = useCallback(
    async (next) => {
      setSaving(true)
      try {
        const saved = await api.save(name, next)
        setData(saved)
        return saved
      } finally {
        setSaving(false)
      }
    },
    [name],
  )
  return { data, save, saving, loading: data === null }
}

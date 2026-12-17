import { useSyncExternalStore } from 'react'

// The event picked in the Events Calendar (CalendarModal.jsx). The News & Events
// room's lectern paints that event's month with its days in gold; with nothing
// picked it shows its own month. Kept after the calendar closes.

let selected = null
const listeners = new Set()

export function selectCalendarEvent(id) {
  if (selected === id) return
  selected = id
  listeners.forEach((fn) => fn())
}

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const snapshot = () => selected

export const useCalendarSelection = () => useSyncExternalStore(subscribe, snapshot)

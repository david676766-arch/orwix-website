import { useSyncExternalStore } from 'react'

const query = '(max-width: 767px)'

/** True on phone-sized viewports; used to lower 3D resolution and particle counts. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

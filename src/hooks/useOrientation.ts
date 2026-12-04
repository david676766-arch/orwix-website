import { useSyncExternalStore } from 'react'

/** Portrait screens (phones and tall tablets): the cards move above the copy. Matches the CSS query. */
const QUERY = '(max-aspect-ratio: 9/10)'

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

export function useIsPortrait(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}

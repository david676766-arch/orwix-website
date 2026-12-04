import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and
 * the 3D scroll scenes stay perfectly in sync. Disabled for reduced motion.
 */
export function initSmoothScroll(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {}
  }
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  // in-page links (navigation, footer, CTAs) glide to their section, clearing the fixed nav
  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    const id = link.getAttribute('href')!
    if (id === '#') return
    const target = id === '#top' ? 0 : document.querySelector(id)
    if (target === null) return
    e.preventDefault()
    lenis.scrollTo(target as HTMLElement | number, { offset: id === '#top' ? 0 : -72, duration: 1.4 })
    history.replaceState(null, '', id)
  }
  document.addEventListener('click', onClick)

  return () => {
    document.removeEventListener('click', onClick)
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}

export { gsap, ScrollTrigger }

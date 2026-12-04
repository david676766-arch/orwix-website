import { gsap, ScrollTrigger } from './smooth'

/**
 * Scroll-triggered reveals. Elements marked data-reveal="line" rise from a mask,
 * data-reveal="fade" fades up once. Each section gets one orchestrated pass.
 */
export function initReveals(root: ParentNode = document): () => void {
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-section]')
      // the hero runs its own load timeline
      .filter((el) => el.dataset.section !== 'hero')
      .forEach((section) => {
      const lines = section.querySelectorAll<HTMLElement>('[data-reveal="line"]')
      const fades = section.querySelectorAll<HTMLElement>('[data-reveal="fade"]')
      if (lines.length) {
        gsap.fromTo(lines, { yPercent: 110 }, {
          yPercent: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1,
          scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        })
      }
      if (fades.length) {
        gsap.fromTo(fades, { opacity: 0, y: 18 }, {
          opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
          scrollTrigger: { trigger: section, start: 'top 80%', once: true },
        })
      }
    })
    ScrollTrigger.refresh()
  }, root as Element)
  return () => ctx.revert()
}

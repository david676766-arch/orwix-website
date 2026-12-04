import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/smooth'
import { cinematic } from '../scene/cinematic'
import { DESKTOP_SLOTS, PORTRAIT_SLOTS, cardUrls } from '../scene/cinematicContent'
import { SceneCanvas } from '../scene/SceneCanvas'
import { BackScene, FrontScene } from '../scene/HeroScene'
import { hasWebGL2 } from '../lib/webgl'
import { useIsMobile } from '../hooks/useIsMobile'
import { useIsPortrait } from '../hooks/useOrientation'
import { useI18n } from '../i18n/useI18n'
import { Magnetic } from './Magnetic'
import styles from './Hero.module.css'

/**
 * First screen. Dark rock formations frame floating photographs of the services, in depth.
 * The copy sits on top of everything, over a veil that keeps it readable.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const mobile = useIsMobile()
  const portrait = useIsPortrait()
  const [webgl] = useState(() => hasWebGL2())
  const slots = portrait ? PORTRAIT_SLOTS : DESKTOP_SLOTS
  const urls = useMemo(() => cardUrls(mobile ? 640 : 1024), [mobile])

  // the pointer and the scroll position drive the camera, through shared state the scene reads each frame
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    cinematic.reduced = reduced
    const onMove = (e: PointerEvent) => {
      cinematic.pxTarget = (e.clientX / window.innerWidth) * 2 - 1
      cinematic.pyTarget = 1 - (e.clientY / window.innerHeight) * 2
    }
    if (!reduced) window.addEventListener('pointermove', onMove, { passive: true })
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        cinematic.scroll = self.progress
      },
    })
    return () => {
      window.removeEventListener('pointermove', onMove)
      trigger.kill()
      cinematic.scroll = 0
    }
  }, [])

  // one orchestrated sequence: the curtain lifts, the camera settles, the copy rises, the scroll cue comes last
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cinematic.reduced) {
        gsap.set('[data-hero="curtain"]', { autoAlpha: 0 })
        cinematic.intro = 1
        return
      }
      gsap.to(cinematic, { intro: 1, duration: 4.4, ease: 'expo.out' })
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to('[data-hero="curtain"]', { opacity: 0, duration: 2.6, ease: 'power2.out' }, 0)
        .fromTo('[data-hero="line"]', { yPercent: 105 }, { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.5)
        .fromTo('[data-hero="fade"]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out' }, 1.2)
        .fromTo('[data-hero="scroll"]', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.8)
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className={styles.hero} aria-labelledby="hero-title" data-section="hero">
      <div className={styles.backdrop} aria-hidden="true" />

      <div className={styles.stage} aria-hidden="true">
        {webgl ? (
          <>
            <div className={styles.back}>
              <SceneCanvas mobile={mobile} shadows={!mobile} className={styles.canvas}>
                <BackScene slots={slots} urls={urls} mobile={mobile} />
              </SceneCanvas>
            </div>
            <div className={styles.veil} />
            <div className={styles.front}>
              <SceneCanvas mobile={mobile} dpr={[0.5, 0.75]} className={styles.canvas}>
                <FrontScene mobile={mobile} />
              </SceneCanvas>
            </div>
          </>
        ) : (
          <>
            <img className={styles.fallback} src={`${import.meta.env.BASE_URL}images/hero/cards/card-01-web-dark-imac-1024.webp`} alt="" />
            <div className={styles.veil} />
          </>
        )}
        <div className={styles.vignette} />
        <div className={styles.grain} />
      </div>

      <HeroCopy />

      <div className={styles.curtain} data-hero="curtain" aria-hidden="true" />
    </section>
  )
}

/**
 * The headline, lede, actions, service list and scroll cue. This is the only part of the hero that
 * reads the language, so switching languages re-renders these few elements and nothing of the scene.
 */
function HeroCopy() {
  const { m } = useI18n()
  const h = m.hero
  return (
    <>
      <div className={styles.copy}>
        <h1 id="hero-title" className={styles.title}>
          {h.title.map((line, i) => (
            <span key={i} className={styles.lineMask}>
              <span className={styles.line} data-hero="line">{line}</span>
            </span>
          ))}
        </h1>
        <p className={styles.lede} data-hero="fade">
          {h.lede}
        </p>
        <div className={styles.actions} data-hero="fade">
          <Magnetic className={styles.primary} href="#contact">
            {h.primary}
          </Magnetic>
          <Magnetic className={styles.secondary} href="#work">
            {h.secondary}
          </Magnetic>
        </div>
        <ul className={styles.services} data-hero="fade" aria-label={h.servicesLabel}>
          {h.services.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
        <p className={styles.caption} data-hero="fade">
          {h.caption}
        </p>
      </div>

      <a className={styles.scroll} href="#services" data-hero="scroll" aria-label={h.scrollLabel}>
        <span className={styles.scrollTrack}>
          <span className={styles.scrollDot} />
        </span>
        <span className={styles.scrollLabel}>{h.scroll}</span>
      </a>
    </>
  )
}

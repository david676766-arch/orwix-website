import { useEffect, useMemo } from 'react'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Services } from './components/Services'
import { Work } from './components/Work'
import { Process } from './components/Process'
import { About } from './components/About'
import { Capabilities } from './components/Capabilities'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Marquee } from './components/Marquee'
import { DesignSystem } from './design/DesignSystem'
import { initSmoothScroll } from './lib/smooth'
import { initReveals } from './lib/reveal'

export default function App() {
  // ?system shows the design-system reference page
  const showSystem = useMemo(() => new URLSearchParams(window.location.search).has('system'), [])

  useEffect(() => {
    if (showSystem) return
    const stopSmooth = initSmoothScroll()
    const stopReveals = initReveals()
    return () => {
      stopReveals()
      stopSmooth()
    }
  }, [showSystem])

  if (showSystem) return <DesignSystem />

  return (
    <div id="top">
      {/* the bar sits outside the hero's stacking context, so it stays above every section while scrolling */}
      <Nav />
      <Hero />
      <main>
        <Services />
        <Marquee />
        <Work />
        <Process />
        <About />
        <Capabilities />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'

/** A failing 3D scene must never take the page down: it renders nothing, and the copy stays readable. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.warn('3D scene disabled:', error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * A transparent WebGL canvas that fills its parent. It renders while it is on or near the screen
 * and pauses once scrolled well away. Until the scene is ready it is transparent, so the dark
 * backdrop behind it shows: there is no placeholder to mistake for a missing image.
 */
export function SceneCanvas({
  children,
  className,
  mobile = false,
  shadows = false,
  dpr,
}: {
  children: ReactNode
  className?: string
  mobile?: boolean
  shadows?: boolean
  /** device-pixel ratio range; lower it for a layer that is blurred anyway */
  dpr?: [number, number]
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <SceneBoundary>
        <Canvas
          dpr={dpr ?? (mobile ? [1, 1.5] : [1, 1.75])}
          frameloop={live ? 'always' : 'never'}
          camera={{ fov: 35, near: 0.1, far: 90, position: [0, 0, 9.2] }}
          gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
          shadows={shadows ? 'percentage' : false}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.NeutralToneMapping
          }}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </SceneBoundary>
    </div>
  )
}

import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { frameFor, type Frame } from './layout'
import { cinematic } from './cinematic'
import { BACK_ROCKS, FRONT_ROCKS } from './cinematicContent'
import { RockField, WarmGlow } from './Rocks'
import { CardField, type CardSlot } from './CardField'

/** The layout frame for the current canvas size. */
function useFrameLayout(): Frame {
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  return useMemo(() => frameFor(width / Math.max(1, height)), [width, height])
}

const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * Camera: a dolly in on load, a slow sway, a drift toward the pointer, and a push forward as the
 * visitor scrolls. The primary canvas damps the pointer; the front canvas only reads it.
 */
function HeroCamera({ frame, primary }: { frame: Frame; primary: boolean }) {
  useFrame((state, dt) => {
    if (primary) {
      const k = 1 - Math.exp(-Math.min(dt, 0.05) * 2.2)
      cinematic.px += (cinematic.pxTarget - cinematic.px) * k
      cinematic.py += (cinematic.pyTarget - cinematic.py) * k
    }
    const still = cinematic.reduced
    const t = state.clock.elapsedTime
    const px = still ? 0 : cinematic.px
    const py = still ? 0 : cinematic.py
    const dolly = (1 - easeOut(cinematic.intro)) * 3.2
    const push = cinematic.scroll * 2.4
    const swayX = still ? 0 : Math.sin(t * 0.11) * 0.1
    const swayY = still ? 0 : Math.sin(t * 0.083 + 1) * 0.06
    state.camera.position.set(swayX + px * 0.4, swayY - py * 0.25, frame.D + dolly - push)
    state.camera.lookAt(px * 0.08, py * 0.05, 0)
  })
  return null
}

/** Warm rim light from behind the formations, a cool fill, and (back scene only) a shadow-casting key. */
function HeroLights({ front, shadows }: { front: boolean; shadows: boolean }) {
  const key = useRef<THREE.DirectionalLight>(null)
  useEffect(() => {
    const light = key.current
    if (!light) return
    light.shadow.mapSize.set(1536, 1536)
    Object.assign(light.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 45 })
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.bias = -0.0004
    light.shadow.normalBias = 0.02
  }, [])
  return (
    <>
      <ambientLight color="#2b2521" intensity={0.25} />
      {/* warm light from above, dark from below: every formation takes its shape from this */}
      <hemisphereLight args={['#d8cfc4', '#060504', 0.4]} />
      {/* the rim: warm light from behind, left and right, draws the silhouettes */}
      <directionalLight color="#ff9a52" intensity={3.2} position={[-7, 4, -10]} />
      <directionalLight color="#ff9a52" intensity={2.4} position={[7, 3, -9]} />
      <directionalLight color="#b9c7ff" intensity={0.25} position={[-8, 2, 5]} />
      {!front && <directionalLight ref={key} color="#ffe6cc" intensity={1.0} position={[6, 9, 8]} castShadow={shadows} />}
    </>
  )
}

/** Back scene: far and mid rock formations, the warm glow, and the floating photographic cards. */
export function BackScene({ slots, urls, mobile }: { slots: CardSlot[]; urls: string[]; mobile: boolean }) {
  const frame = useFrameLayout()
  return (
    <>
      <HeroCamera frame={frame} primary />
      <fog attach="fog" args={['#040405', 12, 42]} />
      <HeroLights front={false} shadows={!mobile} />
      <RockField specs={BACK_ROCKS} frame={frame} detail={mobile ? 30 : 46} shadows={!mobile} />
      <WarmGlow frame={frame} />
      <Suspense fallback={null}>
        <CardField slots={slots} urls={urls} mobile={mobile} frame={frame} />
      </Suspense>
    </>
  )
}

/** Front scene: near rock masses, drawn over the cards and blurred for depth of field. */
export function FrontScene({ mobile }: { mobile: boolean }) {
  const frame = useFrameLayout()
  return (
    <>
      <HeroCamera frame={frame} primary={false} />
      <HeroLights front shadows={false} />
      <RockField specs={FRONT_ROCKS} frame={frame} detail={mobile ? 16 : 26} shadows={false} />
    </>
  )
}

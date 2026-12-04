import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Float, RoundedBox, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { palette } from '../design/tokens'
import { Monitor } from './Monitor'
import { bannerDraw, sceneDraw, timelineDraw, type ScreenDraw } from './screens'
import { Laptop } from './Laptop'
import { mat } from './materials'
import { intro, pointer, serviceScroll } from './state'

/* ---------- 01 · Web development: a three-screen build desk with a responsive device ---------- */

export function WebStation({ mobile }: { mobile: boolean }) {
  const root = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = root.current
    if (!g) return
    const p = serviceScroll.web.value
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (p - 0.5) * 0.7 + pointer.x * 0.12, 4, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.05, 4, dt)
  })
  const res = mobile ? 640 : 1024
  const fps = mobile ? 18 : 30
  return (
    <>
      <ambientLight intensity={0.25} />
      <spotLight position={[3, 6, 5]} angle={0.6} penumbra={0.9} intensity={120} color="#f4f0e8" castShadow />
      <pointLight position={[-4, 1.5, 2]} color={palette.ion400} intensity={8} distance={14} />
      <group ref={root} position={[0, -0.35, 0]}>
        <RoundedBox args={[6, 0.12, 2.6]} radius={0.04} smoothness={4} position={[0, -1.05, -0.1]} material={mat.desk} receiveShadow castShadow />
        <Monitor position={[-1.75, 0.95, -0.6]} rotation={[0, 0.3, 0]} width={1.9} height={1.1} draws={[sceneDraw('web'), sceneDraw('ads')]} phase={0} resolution={res} fps={fps} />
        <Monitor position={[0.2, 1.1, -0.85]} width={2.4} height={1.4} draws={[sceneDraw('web'), sceneDraw('ads')]} phase={0.05} resolution={res} fps={fps} />
        {/* responsive device: a phone standing on the desk, showing a mobile layout */}
        <Monitor position={[1.8, -0.1, 0.1]} rotation={[0, -0.35, 0]} width={0.62} height={1.12} draws={[sceneDraw('web')]} phase={0.12} resolution={512} fps={fps} stand={false} />
        <ContactShadows position={[0, -1.11, -0.1]} opacity={0.6} scale={10} blur={2.4} far={3} />
      </group>
    </>
  )
}

/* ---------- 02 · Digital advertising: floating banners on an orbit ---------- */

function BannerPanel({ draw, position, rotation, width, height, phase }: { draw: ScreenDraw; position: [number, number, number]; rotation: [number, number, number]; width: number; height: number; phase: number }) {
  const ref = useRef<THREE.Group>(null)
  const [{ texture, ctx }] = useState(() => {
    const c = document.createElement('canvas')
    c.width = 900
    c.height = Math.round(900 * (height / width))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return { texture: t, ctx: c.getContext('2d')! }
  })
  useEffect(() => () => texture.dispose(), [texture])
  const acc = useRef(0)
  useFrame((state, dt) => {
    const g = ref.current
    if (!g) return
    const power = THREE.MathUtils.clamp((intro.value - phase) / 0.4, 0, 1)
    g.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + phase * 10) * 0.08 + (1 - power) * -0.8
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, rotation[1] + pointer.x * 0.25, 3, dt)
    acc.current += dt
    if (acc.current > 1 / 24) {
      acc.current = 0
      draw(ctx, state.clock.elapsedTime + phase * 4)
      texture.needsUpdate = true
    }
  })
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.06, height + 0.06, 0.04]} radius={0.02} smoothness={3} material={mat.bezel} castShadow />
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

export function AdsScene({ mobile }: { mobile: boolean }) {
  const root = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = root.current
    if (!g) return
    const p = serviceScroll.ads.value
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (p - 0.5) * 1.1 + pointer.x * 0.15, 3.5, dt)
  })
  const banners: Array<{ draw: ScreenDraw; position: [number, number, number]; rotation: [number, number, number]; width: number; height: number }> = [
    { draw: bannerDraw(0), position: [-2.25, 0.6, -0.4], rotation: [0, 0.5, 0], width: 2.0, height: 1.14 },
    { draw: bannerDraw(1), position: [0.05, 1.1, -0.9], rotation: [0, 0, 0], width: 2.5, height: 1.4 },
    { draw: bannerDraw(2), position: [2.25, 0.4, -0.3], rotation: [0, -0.5, 0], width: 2.0, height: 1.14 },
    { draw: bannerDraw(0), position: [-1.3, -0.8, 0.9], rotation: [0, 0.2, 0], width: 1.2, height: 0.7 },
    { draw: bannerDraw(2), position: [1.6, -0.9, 0.8], rotation: [0, -0.2, 0], width: 1.2, height: 0.7 },
  ]
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 3, 4]} color="#f4f0e8" intensity={20} distance={16} />
      <pointLight position={[-3, 0, 2]} color={palette.ion400} intensity={8} distance={12} />
      <group ref={root} scale={0.8}>
        {banners.map((b, i) => (
          <BannerPanel key={i} draw={b.draw} position={b.position} rotation={b.rotation} width={b.width} height={b.height} phase={i * 0.08} />
        ))}
        <Float speed={1.2} floatIntensity={0.6}>
          <mesh position={[0.4, -1.9, 0.3]}>
            <torusGeometry args={[0.25, 0.04, 16, 64]} />
            <meshStandardMaterial color={palette.ion400} emissive={palette.ion400} emissiveIntensity={1.2} />
          </mesh>
        </Float>
        <Sparkles count={mobile ? 14 : 34} scale={[7, 3.6, 3]} size={2} speed={0.25} color={palette.ion400} opacity={0.5} />
      </group>
    </>
  )
}

/* ---------- 03 · Video production: a laptop edit station in front of a program monitor ---------- */

export function VideoStation({ mobile }: { mobile: boolean }) {
  const root = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = root.current
    if (!g) return
    const p = serviceScroll.video.value
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (p - 0.5) * 0.5 + pointer.x * 0.1, 3.5, dt)
  })
  return (
    <>
      <ambientLight intensity={0.22} />
      <spotLight position={[0, 5, 4]} angle={0.5} penumbra={1} intensity={120} color="#f4f0e8" castShadow />
      <pointLight position={[-3.5, 1, 2]} color={palette.ion400} intensity={10} distance={14} />
      <group ref={root} position={[0, -0.25, 0]}>
        <RoundedBox args={[6.2, 0.12, 2.8]} radius={0.04} smoothness={4} position={[0, -1.55, -0.1]} material={mat.desk} receiveShadow castShadow />
        {/* program monitor */}
        <Monitor position={[0, 1.0, -0.85]} width={3.7} height={1.4} draws={[sceneDraw('video'), sceneDraw('ads')]} phase={0} resolution={mobile ? 800 : 1280} fps={mobile ? 18 : 30} />
        {/* source monitor */}
        <Monitor position={[2.3, 0.55, -0.45]} rotation={[0, -0.4, 0]} width={1.25} height={0.72} draws={[sceneDraw('ads'), sceneDraw('web')]} phase={0.1} resolution={512} fps={mobile ? 12 : 24} />
        {/* MacBook edit station in front */}
        <Laptop draw={timelineDraw()} open={0.82} position={[-0.25, -1.38, 0.1]} rotation={[0, 0.12, 0]} scale={0.36} resolution={mobile ? 768 : 1024} fps={mobile ? 12 : 24} />
        <ContactShadows position={[0, -1.61, -0.1]} opacity={0.6} scale={10} blur={2.4} far={3} />
      </group>
      <Sparkles count={mobile ? 12 : 26} scale={[7, 3.5, 3]} size={2} speed={0.3} color={palette.ion400} opacity={0.5} />
    </>
  )
}

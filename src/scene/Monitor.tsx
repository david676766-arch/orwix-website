import { useEffect, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import type { ScreenDraw } from './screens'
import { intro } from './state'
import { mat } from './materials'

type MonitorProps = {
  position: [number, number, number]
  rotation?: [number, number, number]
  width: number
  height: number
  /** One or more screen contents; a click cycles through them. */
  draws: ScreenDraw[]
  /** Intro phase at which this monitor powers on (0..1). */
  phase: number
  /** Canvas pixel width; lower on mobile to save GPU time. */
  resolution?: number
  /** Redraw rate in Hz. */
  fps?: number
  /** Set false for handheld or floating screens without a stand. */
  stand?: boolean
}

/** A realistic display: bezel, glass, stand and a live procedurally drawn screen. */
export function Monitor({ position, rotation = [0, 0, 0], width, height, draws, phase, resolution = 1280, fps = 30, stand = true }: MonitorProps) {
  const groupRef = useRef<THREE.Group>(null)
  const screenMat = useRef<THREE.MeshBasicMaterial>(null)
  const bezelMat = useRef<THREE.MeshPhysicalMaterial>(null)
  const hover = useRef(0)
  const hovered = useRef(false)
  const index = useRef(0)
  const drawAcc = useRef(0)
  const [{ texture, ctx }] = useState(() => {
    const c = document.createElement('canvas')
    c.width = resolution
    c.height = Math.round(resolution * (height / width))
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return { texture: t, ctx: c.getContext('2d')! }
  })

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((state, dt) => {
    const g = groupRef.current
    if (!g) return
    const power = THREE.MathUtils.clamp((intro.value - phase) / 0.35, 0, 1)
    const eased = power * power * (3 - 2 * power)
    hover.current = THREE.MathUtils.damp(hover.current, hovered.current ? 1 : 0, 6, dt)
    if (screenMat.current) screenMat.current.color.setScalar(eased * (0.92 + hover.current * 0.12))
    if (bezelMat.current) bezelMat.current.emissive.setRGB(0, 0.2, 0.25).multiplyScalar(hover.current * 0.5)
    g.position.y = position[1] + (1 - eased) * -0.6

    drawAcc.current += dt
    if (drawAcc.current > 1 / fps) {
      drawAcc.current = 0
      draws[index.current % draws.length](ctx, state.clock.elapsedTime + phase * 3)
      texture.needsUpdate = true
    }
  })

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = true
    document.body.style.cursor = 'pointer'
  }
  const onOut = () => {
    hovered.current = false
    document.body.style.cursor = ''
  }
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    index.current = (index.current + 1) % draws.length
    if (groupRef.current) {
      gsap.fromTo(groupRef.current.rotation, { x: rotation[0] - 0.03 }, { x: rotation[0], duration: 0.6, ease: 'elastic.out(1,0.5)' })
    }
  }

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.08, height + 0.08, 0.05]} radius={0.025} smoothness={4} castShadow material={mat.bezel}>
        <meshPhysicalMaterial ref={bezelMat} color="#0c0d10" roughness={0.32} metalness={0.5} clearcoat={0.6} clearcoatRoughness={0.25} />
      </RoundedBox>
      <mesh position={[0, 0, 0.026]} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial ref={screenMat} map={texture} toneMapped={false} />
      </mesh>
      {stand && (
        <>
          <mesh position={[0, -height / 2 - 0.32, -0.04]} material={mat.metal} castShadow>
            <boxGeometry args={[0.07, 0.5, 0.05]} />
          </mesh>
          <RoundedBox args={[width * 0.34, 0.035, 0.36]} radius={0.015} smoothness={3} position={[0, -height / 2 - 0.58, 0.02]} material={mat.metal} />
        </>
      )}
    </group>
  )
}

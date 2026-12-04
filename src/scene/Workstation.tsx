import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Edges, Environment, Float, Html, PresentationControls, RoundedBox, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import studioHdr from '@pmndrs/assets/hdri/studio.exr.js'
import { palette } from '../design/tokens'
import { Monitor } from './Monitor'
import { Laptop } from './Laptop'
import { bannerDraw, sceneDraw } from './screens'
import { mat } from './materials'
import { intro, pointer } from './state'

// horizontal centre of the workstation, pushed right so the copy has room on the left
const SCENE_CENTER_X = 0.95

/** Floating UI windows, rendered as crisp DOM anchored in 3D space. */
function FloatingWindow({ position, title, children }: { position: [number, number, number]; title: string; children: React.ReactNode }) {
  return (
    <Html position={position} center distanceFactor={9} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <div className="float-window">
        <div className="float-window__bar">
          <span className="float-window__dot" />
          <span>{title}</span>
        </div>
        <div className="float-window__body">{children}</div>
      </div>
    </Html>
  )
}

/** A wireframe "build" object that floats, follows the cursor, and can be dragged to spin. */
function BuildObject({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null)
  const edgeGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.42, 0), [])
  const drag = useRef({ active: false, x: 0, vel: 0 })
  useEffect(() => () => edgeGeometry.dispose(), [edgeGeometry])

  // window-level drag: keeps tracking even when the cursor leaves the object
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!drag.current.active) return
      const dx = e.clientX - drag.current.x
      drag.current.x = e.clientX
      drag.current.vel = dx * 0.012
      if (ref.current) ref.current.rotation.y += dx * 0.012
    }
    const up = () => {
      drag.current.active = false
      document.body.style.cursor = ''
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    if (!drag.current.active) {
      // inertia after release, then a slow idle spin
      drag.current.vel = THREE.MathUtils.damp(drag.current.vel, 0, 2.2, dt)
      g.rotation.y += drag.current.vel + dt * 0.25
    }
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.y * 0.3, 3, dt)
  })

  return (
    <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.9}>
      <group
        ref={ref}
        position={position}
        scale={scale}
        onPointerDown={(e) => {
          e.stopPropagation()
          drag.current = { active: true, x: e.clientX, vel: 0 }
          document.body.style.cursor = 'grabbing'
        }}
        onPointerOver={() => { if (!drag.current.active) document.body.style.cursor = 'grab' }}
        onPointerOut={() => { if (!drag.current.active) document.body.style.cursor = '' }}
      >
        <mesh material={mat.key}>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#15171c" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.43, 0]} />
          <meshBasicMaterial color={palette.ion400} wireframe transparent opacity={0.35} />
        </mesh>
        <Edges geometry={edgeGeometry} color={palette.ion400} />
      </group>
    </Float>
  )
}

/** A soft light that follows the cursor across the scene. */
function FollowLight() {
  const ref = useRef<THREE.PointLight>(null)
  useFrame((_, dt) => {
    const l = ref.current
    if (!l) return
    l.position.x = THREE.MathUtils.damp(l.position.x, pointer.x * 4.5, 3, dt)
    l.position.y = THREE.MathUtils.damp(l.position.y, 1.4 - pointer.y * 1.2, 3, dt)
  })
  return <pointLight ref={ref} position={[0, 1.4, 3.2]} color="#f1e2bf" intensity={6} distance={12} />
}

export function Workstation({ mobile = false }: { mobile?: boolean }) {
  const root = useRef<THREE.Group>(null)
  // the floating "Build" window collides with the headline on narrower laptops, so it steps aside
  const viewportWidth = useThree((state) => state.size.width)

  useFrame((state, dt) => {
    const g = root.current
    if (!g) return
    // responsive framing: portrait screens get a wider lens and a smaller, raised scene
    const aspect = state.size.width / state.size.height
    const portrait = aspect < 1
    const cam = state.camera as THREE.PerspectiveCamera
    const fovTarget = portrait ? 58 : 32
    if (Math.abs(cam.fov - fovTarget) > 0.01) {
      cam.fov = THREE.MathUtils.damp(cam.fov, fovTarget, 4, dt)
      cam.updateProjectionMatrix()
    }
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, portrait ? 0.62 : 1, 4, dt))
    const centreX = portrait ? 0 : SCENE_CENTER_X
    g.position.x = THREE.MathUtils.damp(g.position.x, centreX, 4, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, portrait ? 0.95 : -0.35, 4, dt)
    // subtle cursor response on the whole rig
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.x * 0.16, 3.5, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.06, 3.5, dt)

    const z = THREE.MathUtils.lerp(12.5, 8.9, intro.value)
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 4, dt)
    cam.position.x = THREE.MathUtils.damp(cam.position.x, pointer.x * 0.35, 2.5, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 2.1 + pointer.y * 0.15, 2.5, dt)
    cam.lookAt(centreX, 0.2, 0)
  })

  return (
    <>
      <Environment files={studioHdr} environmentIntensity={0.55} />
      <PresentationControls global snap cursor={false} polar={[-0.12, 0.12]} azimuth={[-0.45, 0.45]} damping={0.12}>
        <group ref={root} position={[SCENE_CENTER_X, -0.35, 0]}>
          <RoundedBox args={[6.4, 0.12, 2.8]} radius={0.04} smoothness={4} position={[0, -1.05, -0.1]} material={mat.desk} receiveShadow castShadow />
          <mesh position={[0, -1.6, -0.1]} material={mat.metal}>
            <boxGeometry args={[5.7, 0.1, 2.3]} />
          </mesh>

          <Monitor position={[-2.45, 0.95, -0.65]} rotation={[0, 0.34, 0]} width={1.9} height={1.1} draws={[sceneDraw('ads'), sceneDraw('web'), sceneDraw('video')]} phase={0.12} resolution={mobile ? 640 : 1024} fps={mobile ? 20 : 30} />
          <Monitor position={[0, 1.15, -0.8]} width={2.7} height={1.55} draws={[sceneDraw('web'), sceneDraw('ads'), sceneDraw('video')]} phase={0} resolution={mobile ? 800 : 1280} fps={mobile ? 20 : 30} />
          <Monitor position={[2.45, 0.95, -0.65]} rotation={[0, -0.34, 0]} width={1.9} height={1.1} draws={[sceneDraw('video'), bannerDraw(0), bannerDraw(2)]} phase={0.2} resolution={mobile ? 640 : 1024} fps={mobile ? 20 : 30} />

          {/* MacBook centrepiece in front, showing a site build */}
          <Laptop draw={sceneDraw('web')} open={0.95} position={[0.55, -0.82, 1.05]} rotation={[0, -0.16, 0]} scale={0.78} resolution={mobile ? 1024 : 1536} fps={mobile ? 12 : 24} />

          <BuildObject position={[-3.9, -0.1, 0.9]} scale={1} />
          <BuildObject position={[4.3, 1.9, -1.4]} scale={0.7} />

          {!mobile && (
            <>
              {viewportWidth >= 1400 && (
              <FloatingWindow position={[-2.0, 2.3, 0.6]} title="Build · atlas-bank.com">
                <div className="float-window__stat">Lighthouse</div>
                <div className="float-window__big">98</div>
              </FloatingWindow>
              )}
              <FloatingWindow position={[2.35, 1.25, 1.6]} title="Campaign · Q3">
                <div className="float-window__stat">Return on spend</div>
                <div className="float-window__big">4.9x</div>
              </FloatingWindow>
            </>
          )}

          <Sparkles count={mobile ? 18 : 42} scale={[9, 4.5, 4]} size={2} speed={0.3} color={palette.ion400} opacity={0.55} position={[0, 0.6, 0]} />
          <ContactShadows position={[0, -1.11, -0.1]} opacity={0.7} scale={12} blur={2.4} far={3} />
        </group>
      </PresentationControls>

      <FollowLight />
      {/* lights: warm key from above, cool ion rims for the futuristic edge */}
      <ambientLight intensity={0.2} />
      <spotLight position={[3.5, 7, 5]} angle={0.55} penumbra={0.9} intensity={mobile ? 110 : 150} color="#f4f0e8" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 1.5, 2.5]} color={palette.ion400} intensity={10} distance={14} />
      <pointLight position={[4, -0.5, 3]} color={palette.ion600} intensity={4} distance={12} />
    </>
  )
}

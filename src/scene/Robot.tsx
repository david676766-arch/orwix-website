import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import studioHdr from '@pmndrs/assets/hdri/studio.exr.js'
import { palette } from '../design/tokens'
import { pointer, robot } from './state'

/*
 * ORVIX robot: a procedural articulated 3D figure built from geometry.
 * No external model is loaded. Joints: head, neck, shoulders, elbows, wrists, fingers.
 */

/* ---------- materials ---------- */
const chrome = new THREE.MeshPhysicalMaterial({ color: '#4a5160', metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 })
const silver = new THREE.MeshPhysicalMaterial({ color: '#d4dae3', metalness: 1, roughness: 0.14, clearcoat: 0.7, clearcoatRoughness: 0.08, envMapIntensity: 1.4 })
const graphite = new THREE.MeshPhysicalMaterial({ color: '#1c2028', metalness: 0.7, roughness: 0.3, clearcoat: 0.4 })
const visor = new THREE.MeshPhysicalMaterial({ color: '#04060a', metalness: 0.2, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#dfe9ff', metalness: 0, roughness: 0.04, transmission: 0.85, thickness: 0.6, ior: 1.45, transparent: true, opacity: 0.9, clearcoat: 1, envMapIntensity: 1.6 })
const iceCore = new THREE.MeshStandardMaterial({ color: '#bfe9ff', emissive: '#7cf5ff', emissiveIntensity: 1.1, transparent: true, opacity: 0.85, toneMapped: false })
const glow = new THREE.MeshStandardMaterial({ color: palette.ion400, emissive: palette.ion400, emissiveIntensity: 1.6, toneMapped: false })

/* ---------- finger: three capsule segments, each joint curls ---------- */
type Finger = { root: THREE.Group; joints: THREE.Group[] }

function makeFinger(length: number, radius: number): Finger {
  const seg = length / 3
  const root = new THREE.Group()
  const joints: THREE.Group[] = []
  let parent: THREE.Group = root
  for (let i = 0; i < 3; i++) {
    const joint = new THREE.Group()
    joint.position.y = i === 0 ? 0 : seg * 0.9
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius * (1 - i * 0.08), seg * 0.82, 6, 14), silver)
    mesh.position.y = seg * 0.5
    mesh.castShadow = true
    joint.add(mesh)
    parent.add(joint)
    joints.push(joint)
    parent = joint
  }
  return { root, joints }
}

/* ---------- hand: palm, four fingers and a thumb ---------- */
type Hand = { group: THREE.Group; fingers: Finger[] }

function makeHand(): Hand {
  const group = new THREE.Group()
  const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.22, 8, 16), chrome)
  palm.scale.set(1, 1, 0.55)
  palm.castShadow = true
  group.add(palm)
  const xs = [-0.16, -0.055, 0.055, 0.16]
  const lens = [0.4, 0.46, 0.44, 0.36]
  const fingers: Finger[] = xs.map((x, i) => {
    const f = makeFinger(lens[i], 0.042)
    f.root.position.set(x, -0.2, 0)
    group.add(f.root)
    return f
  })
  const thumb = makeFinger(0.34, 0.05)
  thumb.root.position.set(0.22, -0.02, 0.02)
  thumb.root.rotation.set(0, 0, -0.9)
  group.add(thumb.root)
  fingers.push(thumb)
  return { group, fingers }
}

/* ---------- arm: shoulder, upper arm, elbow, forearm, wrist, hand ---------- */
type Arm = { shoulder: THREE.Group; elbow: THREE.Group; hand: Hand; wrist: THREE.Group }

function makeArm(side: 1 | -1): Arm {
  const shoulder = new THREE.Group()
  shoulder.position.set(side * 0.98, 1.42, 0)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), chrome)
  ball.castShadow = true
  shoulder.add(ball)
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 8, 20), chrome)
  upper.position.y = -0.5
  upper.castShadow = true
  shoulder.add(upper)
  const elbow = new THREE.Group()
  elbow.position.y = -1.0
  elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 20), graphite))
  const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.66, 8, 18), silver)
  fore.position.y = -0.48
  fore.castShadow = true
  elbow.add(fore)
  const wrist = new THREE.Group()
  wrist.position.y = -0.98
  const hand = makeHand()
  hand.group.position.y = -0.28
  wrist.add(hand.group)
  elbow.add(wrist)
  shoulder.add(elbow)
  return { shoulder, elbow, hand, wrist }
}

/* ---------- the robot ---------- */
function Robot() {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const eyeL = useRef<THREE.Mesh>(null)
  const eyeR = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh>(null)
  const armL = useMemo(() => makeArm(-1), [])
  const armR = useMemo(() => makeArm(1), [])
  const st = useRef({ t: 0, nextBlink: 2.4, blink: 0, react: 0, hover: 0, lastClicks: robot.clicks })

  useFrame((_, dt) => {
    const s = st.current
    s.t += dt
    if (robot.clicks !== s.lastClicks) {
      s.lastClicks = robot.clicks
      s.react = 1
    }
    s.react = Math.max(0, s.react - dt * 0.9)
    // proximity: how close the cursor is to the robot's position on screen
    const dist = Math.hypot(pointer.x - 0.2, pointer.y + 0.05)
    s.hover = THREE.MathUtils.damp(s.hover, THREE.MathUtils.clamp(1 - dist / 1.1, 0, 1), 3, dt)

    // breathing and idle sway
    if (torso.current) {
      torso.current.position.y = Math.sin(s.t * 1.2) * 0.03
      torso.current.rotation.y = THREE.MathUtils.damp(torso.current.rotation.y, pointer.x * 0.16 + Math.sin(s.t * 0.4) * 0.03, 2.5, dt)
      torso.current.scale.y = 1 + Math.sin(s.t * 1.2) * 0.008
    }

    // head follows the cursor, idles otherwise, nods on click
    if (head.current) {
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, pointer.x * 0.6 + Math.sin(s.t * 0.5) * 0.06, 5, dt)
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, -pointer.y * 0.3 + s.react * 0.18, 6, dt)
    }

    // blinking at random intervals
    s.nextBlink -= dt
    if (s.nextBlink <= 0) {
      s.blink = 1
      s.nextBlink = 2.2 + Math.random() * 3.4
    }
    if (s.blink > 0) s.blink = Math.max(0, s.blink - dt * 7)
    const lid = 1 - Math.sin(Math.min(1, s.blink) * Math.PI) * 0.92
    if (eyeL.current) {
      eyeL.current.scale.y = lid
      eyeL.current.position.x = -0.26 + pointer.x * 0.06
      eyeL.current.position.y = 0.05 - pointer.y * 0.04
    }
    if (eyeR.current) {
      eyeR.current.scale.y = lid
      eyeR.current.position.x = 0.26 + pointer.x * 0.06
      eyeR.current.position.y = 0.05 - pointer.y * 0.04
    }
    if (ring.current) ring.current.rotation.z += dt * (0.5 + s.hover * 1.2)

    // right arm reaches toward the cursor; index finger extends, others curl
    armR.shoulder.rotation.x = THREE.MathUtils.damp(armR.shoulder.rotation.x, -0.9 + pointer.x * 0.35 - s.hover * 0.3, 4, dt)
    armR.shoulder.rotation.z = THREE.MathUtils.damp(armR.shoulder.rotation.z, -0.35 - pointer.x * 0.2 - s.hover * 0.15, 4, dt)
    armR.elbow.rotation.x = THREE.MathUtils.damp(armR.elbow.rotation.x, -0.5 - pointer.y * 0.55 - s.react * 0.5, 4, dt)
    armR.wrist.rotation.x = THREE.MathUtils.damp(armR.wrist.rotation.x, -0.25 + pointer.y * 0.2, 5, dt)
    armR.hand.fingers.forEach((f, i) => {
      const curl = i === 1 ? 0.05 : 1.0 + Math.sin(s.t * 2 + i) * 0.04
      f.joints.forEach((j, k) => { j.rotation.x = THREE.MathUtils.damp(j.rotation.x, curl * (k === 0 ? 0.3 : 0.5), 8, dt) })
    })

    // left arm rests with a slow idle motion; it lifts a little on click
    armL.shoulder.rotation.x = THREE.MathUtils.damp(armL.shoulder.rotation.x, -0.12 + Math.sin(s.t * 0.9) * 0.05 - s.react * 0.4, 3, dt)
    armL.shoulder.rotation.z = THREE.MathUtils.damp(armL.shoulder.rotation.z, 0.22 + s.react * 0.2, 3, dt)
    armL.elbow.rotation.x = THREE.MathUtils.damp(armL.elbow.rotation.x, -0.55 + Math.sin(s.t * 0.9 + 1) * 0.06, 3, dt)
    armL.hand.fingers.forEach((f) => {
      f.joints.forEach((j) => { j.rotation.x = THREE.MathUtils.damp(j.rotation.x, 0.35 + Math.sin(s.t * 1.4) * 0.05, 4, dt) })
    })

    if (root.current) root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, 1 + s.hover * 0.04, 3, dt))
  })

  return (
    <group ref={root}>
      <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.35} floatingRange={[-0.05, 0.05]}>
        <group ref={torso} position={[0, 0.2, 0]}>
          {/* chest */}
          <mesh position={[0, 0.6, 0]} castShadow material={chrome}>
            <capsuleGeometry args={[0.6, 0.55, 10, 24]} />
          </mesh>
          {/* chest core: translucent glass capsule with an icy-blue light inside */}
          <mesh position={[0, 0.3, 0.12]} material={glass}>
            <capsuleGeometry args={[0.36, 0.5, 12, 28]} />
          </mesh>
          <mesh position={[0, 0.3, 0.12]} material={iceCore}>
            <capsuleGeometry args={[0.2, 0.3, 8, 18]} />
          </mesh>
          {/* core ring */}
          <mesh ref={ring} position={[0, 0.25, 0.52]} material={glow}>
            <torusGeometry args={[0.24, 0.028, 16, 96]} />
          </mesh>
          {/* hips */}
          <mesh position={[0, -0.5, 0]} castShadow material={graphite}>
            <capsuleGeometry args={[0.46, 0.3, 8, 20]} />
          </mesh>

          {/* neck */}
          <mesh position={[0, 1.2, 0]} castShadow material={graphite}>
            <cylinderGeometry args={[0.2, 0.26, 0.42, 32]} />
          </mesh>

          {/* head */}
          <group ref={head} position={[0, 1.85, 0]}>
            <mesh castShadow material={chrome}>
              <capsuleGeometry args={[0.52, 0.42, 12, 28]} />
            </mesh>
            {/* face visor */}
            <mesh position={[0, 0.02, 0.4]} scale={[1, 0.62, 0.3]} material={visor}>
              <sphereGeometry args={[0.5, 32, 24, 0, Math.PI * 2, Math.PI * 0.32, Math.PI * 0.36]} />
            </mesh>
            <mesh ref={eyeL} position={[-0.26, 0.05, 0.5]} material={glow}>
              <capsuleGeometry args={[0.055, 0.16, 6, 12]} />
            </mesh>
            <mesh ref={eyeR} position={[0.26, 0.05, 0.5]} material={glow}>
              <capsuleGeometry args={[0.055, 0.16, 6, 12]} />
            </mesh>
            {/* ear rings */}
            <mesh position={[0.52, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={silver}>
              <torusGeometry args={[0.16, 0.04, 14, 40]} />
            </mesh>
            <mesh position={[-0.52, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={silver}>
              <torusGeometry args={[0.16, 0.04, 14, 40]} />
            </mesh>
            {/* antenna with a light */}
            <mesh position={[0, 0.7, 0]} material={silver}>
              <cylinderGeometry args={[0.018, 0.018, 0.3, 8]} />
            </mesh>
            <mesh position={[0, 0.88, 0]} material={glow}>
              <sphereGeometry args={[0.07, 20, 20]} />
            </mesh>
          </group>

          {/* shoulders and arms */}
          <primitive object={armL.shoulder} />
          <primitive object={armR.shoulder} />
        </group>
      </Float>
      <ContactShadows position={[0, -2.6, 0]} opacity={0.55} scale={7} blur={2.6} far={3} />
    </group>
  )
}

/* ---------- translucent glass panels that float around the robot ---------- */
function GlassPanel({ position, rotation, size, phase }: { position: [number, number, number]; rotation: [number, number, number]; size: [number, number]; phase: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    const g = ref.current
    if (!g) return
    const t = state.clock.elapsedTime + phase
    g.position.y = position[1] + Math.sin(t * 0.9) * 0.08
    g.rotation.y = rotation[1] + Math.sin(t * 0.5) * 0.12
  })
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh material={glass}>
        <planeGeometry args={size} />
      </mesh>
      {/* a thin icy bar and a short line: abstract interface detail, no text */}
      <mesh position={[-size[0] * 0.18, size[1] * 0.18, 0.01]} material={iceCore}>
        <planeGeometry args={[size[0] * 0.5, 0.025]} />
      </mesh>
      <mesh position={[-size[0] * 0.25, -size[1] * 0.08, 0.01]} material={iceCore}>
        <planeGeometry args={[size[0] * 0.3, 0.018]} />
      </mesh>
    </group>
  )
}

/* ---------- light rings and particles around the robot ---------- */
function Halo({ mobile }: { mobile: boolean }) {
  const outer = useRef<THREE.Mesh>(null)
  const inner = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (outer.current) outer.current.rotation.z += dt * 0.12
    if (inner.current) inner.current.rotation.x += dt * 0.2
  })
  return (
    <group position={[0, 0.9, -1]}>
      <mesh ref={outer} rotation={[1.2, 0, 0]}>
        <torusGeometry args={[2.6, 0.008, 8, 180]} />
        <meshBasicMaterial color={palette.ion400} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh ref={inner} rotation={[0.2, 0.9, 0]}>
        <torusGeometry args={[1.95, 0.006, 8, 160]} />
        <meshBasicMaterial color={palette.bone100} transparent opacity={0.2} toneMapped={false} />
      </mesh>
      <Sparkles count={mobile ? 24 : 70} scale={[6.5, 5, 3]} size={2.2} speed={0.35} color={palette.ion400} opacity={0.7} />
    </group>
  )
}

/** The hero robot scene: studio HDR reflections, champagne key light, turquoise rim light. */
export function RobotScene({ mobile = false }: { mobile?: boolean }) {
  return (
    <>
      <Environment files={studioHdr} environmentIntensity={1.25} />
      <ambientLight intensity={0.15} />
      <spotLight position={[4, 6, 5]} angle={0.5} penumbra={1} intensity={mobile ? 120 : 220} color="#f3e6c8" castShadow={!mobile} shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 1.5, -1.5]} color={palette.ion400} intensity={10} distance={12} />
      <pointLight position={[2, -1, 3]} color={palette.ion600} intensity={3} distance={10} />
      {/* icy lavender fill: cool, soft light from the upper left */}
      <pointLight position={[-3, 3, 4]} color="#cfc4ff" intensity={mobile ? 4 : 8} distance={14} />
      <group position={[0, -0.35, 0]} scale={mobile ? 0.62 : 0.74}>
        <Robot />
        <Halo mobile={mobile} />
        {!mobile && (
          <>
            <GlassPanel position={[1.0, 1.5, 0.7]} rotation={[0, -0.5, 0.05]} size={[0.8, 0.5]} phase={0} />
            <GlassPanel position={[-1.15, -0.5, 0.9]} rotation={[0, 0.5, -0.04]} size={[0.62, 0.4]} phase={2} />
          </>
        )}
      </group>
    </>
  )
}

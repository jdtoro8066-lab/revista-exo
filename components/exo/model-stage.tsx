'use client'

import { Suspense, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bounds, Center, ContactShadows, Environment, Float, Html, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ModelProject } from '@/lib/content'

const RED = '#FF3528'
const CREAM = '#F5E9C9'
const BLUE = '#075681'
const GOLD = '#D9A441'

function lathe(points: [number, number][]) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 64)
}

function Matryoshka() {
  const body = useMemo(
    () =>
      lathe([
        [0, -1.2], [0.72, -1.18], [0.86, -0.9], [0.9, -0.4], [0.78, 0.1], [0.58, 0.42],
        [0.62, 0.7], [0.6, 1.0], [0.44, 1.24], [0.2, 1.36], [0, 1.38],
      ]),
    [],
  )
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color={RED} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[0, 0.78, 0.42]} scale={[0.36, 0.4, 0.2]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color={CREAM} roughness={0.5} />
      </mesh>
      {[0.42, -0.4].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[y > 0 ? 0.6 : 0.9, 0.035, 16, 96]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, -0.35, 0.86]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.32, 0.32, 0.06]} />
        <meshStandardMaterial color={CREAM} />
      </mesh>
      <mesh position={[0, -0.35, 0.9]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.14, 0.14, 0.04]} />
        <meshStandardMaterial color={BLUE} />
      </mesh>
    </group>
  )
}

function Ornament() {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.12
  })
  const rings = [
    { r: 1.25, t: 0.09, c: RED, z: 0 },
    { r: 0.95, t: 0.07, c: CREAM, z: 0.12 },
    { r: 0.65, t: 0.07, c: RED, z: 0.22 },
    { r: 0.38, t: 0.06, c: CREAM, z: 0.3 },
  ]
  return (
    <group ref={ref}>
      {rings.map((ring) => (
        <mesh key={ring.r} position={[0, 0, ring.z]} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[ring.r, ring.t, 6, 4]} />
          <meshStandardMaterial color={ring.c} roughness={0.35} metalness={0.1} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.36]}>
        <octahedronGeometry args={[0.2]} />
        <meshStandardMaterial color={GOLD} metalness={0.95} roughness={0.2} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2
        return (
          <mesh key={i} position={[Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshStandardMaterial color={RED} />
          </mesh>
        )
      })}
      <mesh position={[0, 0, -0.08]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[1.7, 1.7, 0.06]} />
        <meshStandardMaterial color={BLUE} roughness={0.6} />
      </mesh>
    </group>
  )
}

function Egg() {
  const geometry = useMemo(() => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI
      const y = -Math.cos(t) * 1.2
      const x = Math.sin(t) * 0.82 * (1 - 0.18 * (y / 1.2))
      pts.push([Math.max(x, 0.0001), y])
    }
    return lathe(pts)
  }, [])
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial color={RED} roughness={0.2} clearcoat={1} />
      </mesh>
      {[-0.35, 0.05, 0.45].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.86 - i * 0.06 - Math.abs(y) * 0.15, 0.03, 12, 96]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.86, 0.05, Math.sin(a) * 0.86]}>
            <octahedronGeometry args={[0.07]} />
            <meshStandardMaterial color={CREAM} />
          </mesh>
        )
      })}
      <mesh position={[0, 1.24, 0]}>
        <octahedronGeometry args={[0.12]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.15} />
      </mesh>
    </group>
  )
}

function UploadedModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}

function Loader() {
  return (
    <Html center>
      <span className="font-display text-xs uppercase tracking-[0.3em] text-exo-cream/70">Cargando modelo…</span>
    </Html>
  )
}

export default function ModelStage({
  model,
  uploadedUrl,
  controlsRef,
  autoRotate,
}: {
  model: ModelProject
  uploadedUrl: string | null
  controlsRef: RefObject<OrbitControlsImpl | null>
  autoRotate: boolean
}) {
  const builtIn = model.model === 'matryoshka' ? <Matryoshka /> : model.model === 'ornament' ? <Ornament /> : <Egg />
  const url = uploadedUrl ?? model.modelUrl ?? null

  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.6, 5], fov: 38 }} gl={{ antialias: true }}>
      <ambientLight intensity={0.35} />
      <spotLight position={[4, 6, 4]} angle={0.4} penumbra={1} intensity={60} castShadow color={CREAM} />
      <pointLight position={[-4, 1, -2]} intensity={20} color={RED} />
      <Suspense fallback={<Loader />}>
        <Bounds fit clip observe margin={1.3} key={url ?? model.id}>
          <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.4}>
            <Center>{url ? <UploadedModel url={url} /> : builtIn}</Center>
          </Float>
        </Bounds>
        <ContactShadows position={[0, -1.5, 0]} opacity={0.5} scale={8} blur={2.6} far={3} color="#000" />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[6, 2, 1]} color={CREAM} />
          <Lightformer form="rect" intensity={2} position={[-4, 1, -2]} scale={[2, 4, 1]} color={RED} />
          <Lightformer form="rect" intensity={1.5} position={[4, 0, 2]} scale={[2, 4, 1]} color={BLUE} />
        </Environment>
      </Suspense>
      <OrbitControls
        ref={controlsRef as never}
        makeDefault
        enablePan={false}
        minDistance={2.5}
        maxDistance={9}
        autoRotate={autoRotate}
        autoRotateSpeed={0.8}
        enableDamping
      />
    </Canvas>
  )
}

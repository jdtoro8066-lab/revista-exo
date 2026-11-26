'use client'

import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, ContactShadows, Environment, Html, Lightformer, OrbitControls, PerformanceMonitor, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ModelProject } from '@/lib/content'
import { ExoLoader } from './exo-loader'

const RED = '#FF3528'
const CREAM = '#F5E9C9'
const BLUE = '#075681'
const GOLD = '#D9A441'

export type MotionLevel = 'full' | 'lite' | 'none'
export type LodQualityMode = 'auto' | 'fps' | 'detail'
type ScreenDetail = 'far' | 'normal' | 'near'
export type StageHandle = { reset: () => void; zoom: (factor: number) => void }
export type StageEntry = { key: string; model?: ModelProject; url?: string }

type Measure = { radius: number; bottom: number }

const TIMING: Record<MotionLevel, { intro: number; enter: number; exit: number; swap: number }> = {
  full: { intro: 2.1, enter: 1.05, exit: 0.5, swap: 560 },
  lite: { intro: 1.2, enter: 0.7, exit: 0.35, swap: 380 },
  none: { intro: 0.25, enter: 0.25, exit: 0.15, swap: 160 },
}

const DEFAULT_DIR = new THREE.Vector3(0, 0.14, 1).normalize()
const ORIGIN = new THREE.Vector3()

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

/**
 * Start loading a single GLB before the visitor selects it. useGLTF caches
 * the decoded scene for the viewer, without changing the original face detail.
 */
export function preloadExoModel(url: string) {
  useGLTF.preload(url)
}

function UploadedModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const gl = useThree((state) => state.gl)

  // Preserve the original mesh and face textures. Improve texture sharpness at
  // oblique viewing angles without destructive geometry/texture compression.
  useEffect(() => {
    const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture && value.anisotropy < maxAnisotropy) {
            value.anisotropy = maxAnisotropy
            value.needsUpdate = true
          }
        }
      }
    })
  }, [scene, gl])

  return <primitive object={scene} />
}

function builtIn(model: ModelProject) {
  if (model.modelUrl) return <UploadedModel url={model.modelUrl} />
  if (model.model === 'matryoshka') return <Matryoshka />
  if (model.model === 'ornament') return <Ornament />
  return <Egg />
}

type MaterialState = { opacity: number; transparent: boolean; depthWrite: boolean }

/** Fades a model at render time only; each material's original values are cached and restored once fully visible. */
function applyOpacity(root: THREE.Object3D, cache: Map<THREE.Material, MaterialState>, alpha: number) {
  const fading = alpha < 0.999
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of materials) {
      let original = cache.get(m)
      if (!original) {
        original = { opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite }
        cache.set(m, original)
      }
      const transparent = fading || original.transparent
      if (m.transparent !== transparent) {
        m.transparent = transparent
        m.needsUpdate = true
      }
      m.opacity = original.opacity * alpha
      m.depthWrite = fading ? original.depthWrite && alpha > 0.65 : original.depthWrite
    }
  })
}

/** Show the selected model without floating, sweeping, fading or position animation. */
function Slot({
  id,
  onMeasure,
  children,
}: {
  id: string
  active: boolean
  intro: boolean
  level: MotionLevel
  interactedRef: RefObject<boolean>
  onMeasure: (id: string, m: Measure) => void
  children: ReactNode
  fadeMaterials?: boolean
}) {
  const content = useRef<THREE.Group>(null)
  const measured = useRef(false)
  const box = useMemo(() => new THREE.Box3(), [])
  const size = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    if (measured.current || !content.current) return
    box.setFromObject(content.current)
    if (box.isEmpty()) return
    box.getSize(size)
    if (size.lengthSq() === 0) return
    onMeasure(id, { radius: size.length() / 2, bottom: -size.y / 2 })
    measured.current = true
  })

  return (
    <group ref={content}>
      <Center>{children}</Center>
    </group>
  )
}

function CameraRig({
  displayed,
  measures,
  controls,
  handleRef,
  interactions,
  level,
  shadow,
}: {
  displayed: string | null
  measures: RefObject<Record<string, Measure>>
  controls: RefObject<OrbitControlsImpl | null>
  handleRef: RefObject<StageHandle | null>
  interactions: RefObject<number>
  level: MotionLevel
  shadow: RefObject<THREE.Group | null>
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const rig = useRef({ fitted: null as string | null, fitDist: 5, dist: 5, dir: null as THREE.Vector3 | null, animating: true, shadowY: -1.45, seen: 0 })
  const offset = useMemo(() => new THREE.Vector3(), [])

  useImperativeHandle(handleRef, () => ({
    reset() {
      rig.current.dir = DEFAULT_DIR.clone()
      rig.current.dist = rig.current.fitDist
      rig.current.animating = true
    },
    zoom(factor) {
      const c = controls.current
      if (!c) return
      const current = camera.position.distanceTo(c.target)
      // The zoom controls always approach the center of the selected character.
      // Otherwise a previous right-click pan can send the camera into empty space.
      rig.current.dist = THREE.MathUtils.clamp(current * factor, c.minDistance, c.maxDistance)
      rig.current.dir = null
      rig.current.animating = true
    },
  }))

  useFrame((_, rawDt) => {
    const c = controls.current
    if (!c) return
    const r = rig.current
    const dt = Math.min(rawDt, 0.1)

    if (interactions.current !== r.seen) {
      r.seen = interactions.current
      r.animating = false
      r.dir = null
    }

    if (displayed && r.fitted !== displayed) {
      const m = measures.current[displayed]
      if (m) {
        const vFov = THREE.MathUtils.degToRad(camera.fov)
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
        // Keep the full character comfortably framed with extra space around it.
        r.fitDist = (m.radius / Math.sin(Math.min(vFov, hFov) / 2)) * 1.5
        r.dist = r.fitDist
        r.animating = true
        r.fitted = displayed
        r.shadowY = m.bottom - 0.08
        // Permit closer manual zoom without inserting a custom camera collision handler.
        // OrbitControls keeps rotate, pan and zoom independent.
        c.minDistance = Math.max(m.radius * 0.85, 0.05)
        c.maxDistance = Math.max(r.fitDist * 2.2, c.minDistance * 1.25)
      }
    }

    const lambda = level === 'none' ? 24 : 3
    if (shadow.current) shadow.current.position.y = THREE.MathUtils.damp(shadow.current.position.y, r.shadowY, lambda, dt)

    if (!r.animating) return
    offset.copy(camera.position).sub(c.target)
    const currentDist = offset.length()
    offset.normalize()
    if (r.dir) offset.lerp(r.dir, 1 - Math.exp(-lambda * dt)).normalize()
    const nextDist = THREE.MathUtils.damp(currentDist, r.dist, lambda, dt)
    c.target.lerp(ORIGIN, 1 - Math.exp(-lambda * dt))
    camera.position.copy(c.target).addScaledVector(offset, nextDist)
    c.update()
    if (Math.abs(nextDist - r.dist) < 0.003 && (!r.dir || offset.distanceTo(r.dir) < 0.003)) {
      r.animating = false
      r.dir = null
    }
  })

  return null
}

/**
 * Distance-aware screen-space detail: smaller on-screen models can be rendered
 * with fewer pixels. Nearby models keep sharp faces. This complements the
 * measured-FPS budget and never simplifies facial geometry.
 */
function ScreenDetailMonitor({
  displayed,
  measures,
  controls,
  onChange,
}: {
  displayed: string | null
  measures: RefObject<Record<string, Measure>>
  controls: RefObject<OrbitControlsImpl | null>
  onChange: (detail: ScreenDetail) => void
}) {
  const lastCheck = useRef(0)
  const lastDetail = useRef<ScreenDetail>('normal')
  useFrame(({ clock, camera, size }) => {
    if (clock.elapsedTime - lastCheck.current < 0.55 || !displayed) return
    lastCheck.current = clock.elapsedTime
    const measure = measures.current[displayed]
    const c = controls.current
    if (!measure || !c) return
    const perspective = camera as THREE.PerspectiveCamera
    const distance = Math.max(0.01, camera.position.distanceTo(c.target))
    const radiusPx = (measure.radius * size.height) / (2 * distance * Math.tan(THREE.MathUtils.degToRad(perspective.fov) / 2))
    const ratio = radiusPx / size.height
    const next: ScreenDetail = ratio < 0.19 ? 'far' : ratio > 0.39 ? 'near' : 'normal'
    if (next !== lastDetail.current) {
      lastDetail.current = next
      onChange(next)
    }
  })
  return null
}

export default function ModelStage({
  entries,
  activeKey,
  autoRotate,
  level,
  qualityMode,
  zoomEnabled,
  paused,
  handleRef,
  onInteract,
  onReady,
}: {
  entries: StageEntry[]
  activeKey: string
  autoRotate: boolean
  level: MotionLevel
  qualityMode: LodQualityMode
  zoomEnabled: boolean
  paused: boolean
  handleRef: RefObject<StageHandle | null>
  onInteract: () => void
  onReady: () => void
}) {
  const [displayed, setDisplayed] = useState<string | null>(activeKey)
  // Scale render resolution to observed device FPS without changing the GLB asset.
  const [qualityFactor, setQualityFactor] = useState(0.6)
  const [screenDetail, setScreenDetail] = useState<ScreenDetail>('normal')
  const activeEntry = entries.find((entry) => entry.key === activeKey)
  const isHeavyGlb = Boolean(activeEntry?.url || activeEntry?.model?.modelUrl)
  const baseDpr = isHeavyGlb ? 0.65 + qualityFactor * 0.55 : 0.85 + qualityFactor * 0.65
  const distanceMultiplier = screenDetail === 'far' ? 0.76 : screenDetail === 'near' ? 1.12 : 1
  const modeMultiplier = qualityMode === 'fps' ? 0.78 : qualityMode === 'detail' ? 1.17 : 1
  const dpr = Math.max(0.55, baseDpr * distanceMultiplier * modeMultiplier)
  const [introKey] = useState(activeKey)
  const controls = useRef<OrbitControlsImpl | null>(null)
  const measures = useRef<Record<string, Measure>>({})
  const interacted = useRef(false)
  const interactions = useRef(0)
  const shadow = useRef<THREE.Group>(null)
  const shownKey = useRef(activeKey)

  useEffect(() => {
    if (shownKey.current === activeKey) return
    shownKey.current = activeKey
    setDisplayed(null)
    const timer = window.setTimeout(() => setDisplayed(activeKey), 80)
    return () => window.clearTimeout(timer)
  }, [activeKey, level])

  return (
    <Canvas
      shadows={!isHeavyGlb}
      dpr={Math.min(dpr, level === 'full' ? 1.5 : 1.15)}
      frameloop={paused ? 'never' : 'always'}
      camera={{ position: [0, 1.1, 11], fov: 36, near: 0.01 }}
      gl={{ antialias: level === 'full', powerPreference: 'high-performance' }}
      onCreated={onReady}
    >
      <PerformanceMonitor
        factor={0.6}
        step={0.15}
        flipflops={4}
        bounds={(refreshRate) => refreshRate > 90 ? [45, 75] : [32, 53]}
        onChange={({ factor }) => setQualityFactor(factor)}
        onFallback={() => setQualityFactor(0)}
      />
      <ScreenDetailMonitor displayed={displayed} measures={measures} controls={controls} onChange={setScreenDetail} />
      <ambientLight intensity={0.3} />
      <spotLight position={[4, 6, 4]} angle={0.4} penumbra={1} intensity={60} castShadow={!isHeavyGlb} color={CREAM} shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-4, 1, -2]} intensity={20} color={RED} />
      <directionalLight position={[0, 3, -5]} intensity={1.2} color={CREAM} />

      {entries.filter((entry) => entry.key === displayed).map((entry) => (
        <Slot
          key={entry.key}
          id={entry.key}
          active={displayed === entry.key}
          intro={entry.key === introKey}
          level={level}
          fadeMaterials={!entry.url && !entry.model?.modelUrl}
          interactedRef={interacted}
          onMeasure={(id, m) => {
            measures.current[id] = m
          }}
        >
          <Suspense
            fallback={
              <Html center>
                <ExoLoader label="Cargando modelo…" />
              </Html>
            }
          >
            {entry.url ? <UploadedModel url={entry.url} /> : entry.model ? builtIn(entry.model) : null}
          </Suspense>
        </Slot>
      ))}

      <group ref={shadow} position={[0, -1.45, 0]}>
        {!isHeavyGlb && <ContactShadows opacity={0.55} scale={9} blur={2.6} far={3} resolution={256} color="#000" />}
      </group>

      <Suspense fallback={null}>
        <Environment resolution={64}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[6, 2, 1]} color={CREAM} />
          <Lightformer form="rect" intensity={2} position={[-4, 1, -2]} scale={[2, 4, 1]} color={RED} />
          <Lightformer form="rect" intensity={1.5} position={[4, 0, 2]} scale={[2, 4, 1]} color={BLUE} />
        </Environment>
      </Suspense>

      <OrbitControls
        ref={controls as never}
        makeDefault
        enablePan
        panSpeed={1.15}
        screenSpacePanning
        mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        enableZoom={zoomEnabled}
        zoomSpeed={0.45}
        zoomToCursor={false}
        rotateSpeed={0.7}
        autoRotate={autoRotate && displayed !== null}
        autoRotateSpeed={0.6}
        enableDamping
        dampingFactor={0.08}
        onStart={() => {
          interacted.current = true
          interactions.current += 1
          onInteract()
        }}
      />
      <CameraRig
        displayed={displayed}
        measures={measures}
        controls={controls}
        handleRef={handleRef}
        interactions={interactions}
        level={level}
        shadow={shadow}
      />
    </Canvas>
  )
}

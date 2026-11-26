'use client'

import { Suspense, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

/** Exact original EXO GLB assets. Only the in-scene scale and origin change. */
export const WORLD_MODELS = {
  ivan: '/models/IVAN_PRINCE_optimized.glb',
  vasilisa: '/models/vasilisa_optimized.glb',
  koschei: '/models/goshei_inmortal_v1_optimized.glb',
  babaYaga: '/models/baba_yaga_web.glb',
  wolf: '/models/lobobon_web.glb',
  bird: '/models/ave_web.glb',
} as const

export type WorldModelName = keyof typeof WORLD_MODELS

function NormalizedModel({ model, height, rotation = 0 }: {
  model: WorldModelName
  height: number
  rotation?: number
}) {
  const { scene } = useGLTF(WORLD_MODELS[model])
  const clone = useMemo(() => scene.clone(true), [scene])
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    if (!Number.isFinite(size.y) || size.y <= 0) {
      return { scale: 1, x: 0, y: 0, z: 0 }
    }
    const scale = height / size.y
    return { scale, x: -center.x * scale, y: -box.min.y * scale, z: -center.z * scale }
  }, [clone, height])

  return (
    <group rotation={[0, rotation, 0]}>
      <group scale={fit.scale} position={[fit.x, fit.y, fit.z]}>
        <primitive object={clone} />
      </group>
    </group>
  )
}

/** Suspense boundary for each character so the world works while models download. */
export function ExoWorldModel({ model, height, rotation, fallback = null }: {
  model: WorldModelName
  height: number
  rotation?: number
  fallback?: React.ReactNode
}) {
  return (
    <Suspense fallback={fallback}>
      <NormalizedModel model={model} height={height} rotation={rotation} />
    </Suspense>
  )
}

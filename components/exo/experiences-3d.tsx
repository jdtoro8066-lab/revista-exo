'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { Maximize2, Pause, Play, RotateCcw, Upload } from 'lucide-react'
import type { OrbitControls as OrbitControlsImpl } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ModelProject } from '@/lib/content'
import { toggleFullscreen } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SectionHeading } from './ornaments'

const ModelStage = dynamic(() => import('./model-stage'), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center font-display text-xs uppercase tracking-[0.3em] text-exo-cream/60">
      Preparando escena…
    </div>
  ),
})

const toolButton =
  'inline-flex h-11 items-center gap-2 border border-exo-cream/25 bg-exo-deep/70 px-3 font-display text-[0.65rem] uppercase tracking-[0.2em] text-exo-cream backdrop-blur transition-colors hover:border-exo-red hover:bg-exo-red'

export function Experiences3D({ items }: { items: ModelProject[] }) {
  const [activeId, setActiveId] = useState(items[0].id)
  const [uploaded, setUploaded] = useState<{ url: string; name: string } | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const stageRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const inView = useInView(stageRef, { once: true, margin: '200px' })
  const active = items.find((m) => m.id === activeId) ?? items[0]

  useEffect(() => () => {
    if (uploaded) URL.revokeObjectURL(uploaded.url)
  }, [uploaded])

  return (
    <section id="experiencias-3d" aria-labelledby="exp3d-title" className="relative overflow-hidden bg-exo-blue py-24 md:py-36">
      <div aria-hidden="true" className="exo-texture absolute inset-0 opacity-60" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute aspect-square rotate-45 border border-exo-cream/10"
            style={{ width: `${40 + i * 22}rem` }}
            animate={{ rotate: [45, 135] }}
            transition={{ duration: 60 + i * 30, repeat: Infinity, ease: 'linear', repeatType: 'reverse' }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="exp3d-title">
          <SectionHeading
            eyebrow="Volumen"
            title="Experiencias 3D"
            description="Objetos del relato llevados al espacio. Arrastra para girar, usa la rueda o pellizca para acercar."
          />
        </div>

        <motion.div
          initial={{ opacity: 0, rotateX: 14, y: 60 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 1600 }}
          className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <div
              ref={stageRef}
              className="relative aspect-[4/3] overflow-hidden border border-exo-cream/15 bg-[radial-gradient(circle_at_50%_40%,#0a6aa0,#062D4B_75%)] md:aspect-[16/10]"
            >
              {inView ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} className="absolute inset-0">
                  <ModelStage model={active} uploadedUrl={uploaded?.url ?? null} controlsRef={controlsRef} autoRotate={autoRotate} />
                </motion.div>
              ) : null}

              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={toolButton} onClick={() => controlsRef.current?.reset()}>
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Restablecer
                  </button>
                  <button type="button" className={toolButton} onClick={() => setAutoRotate((v) => !v)} aria-pressed={autoRotate}>
                    {autoRotate ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                    Giro
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className={cn(toolButton, 'cursor-pointer focus-within:outline-2 focus-within:outline-exo-cream')}>
                    <Upload className="size-4" aria-hidden="true" />
                    GLB / GLTF
                    <input
                      type="file"
                      accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) setUploaded({ url: URL.createObjectURL(file), name: file.name })
                        e.target.value = ''
                      }}
                    />
                  </label>
                  <button type="button" className={toolButton} onClick={() => toggleFullscreen(stageRef.current)}>
                    <Maximize2 className="size-4" aria-hidden="true" />
                    <span className="sr-only">Pantalla completa</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={uploaded?.name ?? active.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="border-l-2 border-exo-red pl-5"
              >
                <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-red">{uploaded ? 'Modelo cargado' : active.material}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold uppercase text-exo-cream">{uploaded ? uploaded.name : active.title}</h3>
                <p className="mt-2 leading-relaxed text-exo-cream/70">
                  {uploaded ? 'Vista previa local de tu archivo. No se sube a ningún servidor.' : active.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <ul className="flex flex-col gap-2" aria-label="Modelos disponibles">
              {items.map((m, i) => {
                const isActive = !uploaded && m.id === active.id
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setUploaded(null)
                        setActiveId(m.id)
                      }}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'flex w-full items-center justify-between gap-4 border px-4 py-4 text-left transition-colors',
                        isActive ? 'border-exo-red bg-exo-deep/50' : 'border-exo-cream/15 hover:border-exo-cream/50',
                      )}
                    >
                      <span className="flex items-center gap-4">
                        <span className="font-display text-xs text-exo-red">{String(i + 1).padStart(2, '0')}</span>
                        <span className="font-display text-sm font-semibold uppercase tracking-wide text-exo-cream">{m.title}</span>
                      </span>
                      <span className="text-xs text-exo-cream/50">{m.year}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

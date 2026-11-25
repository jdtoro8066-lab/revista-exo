'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform, type Variants } from 'motion/react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Minus, Move, Pause, Play, Plus, RotateCcw, Upload } from 'lucide-react'
import type { ModelProject } from '@/lib/content'
import { toggleFullscreen, useMediaQuery } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SectionHeading } from './ornaments'
import { ExoLoader } from './exo-loader'
import type { MotionLevel, StageEntry, StageHandle } from './model-stage'

const ModelStage = dynamic(() => import('./model-stage'), {
  ssr: false,
  loading: () => null,
})

const EASE = [0.22, 1, 0.36, 1] as const

const toolButton =
  'inline-flex h-10 items-center gap-2 border border-exo-cream/20 bg-exo-deep/70 px-3 font-display text-[0.62rem] uppercase tracking-[0.2em] text-exo-cream backdrop-blur transition-colors hover:border-exo-red hover:bg-exo-red focus-visible:outline-2 focus-visible:outline-exo-cream'

const panelVariants: Variants = {
  hidden: {},
  show: (delay: number) => ({ transition: { staggerChildren: 0.09, delayChildren: delay } }),
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
}

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.25, ease: 'easeIn' } },
}

const ruleVariants: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.8, ease: EASE } },
  exit: { scaleX: 0, transition: { duration: 0.25 } },
}

type Uploaded = { key: string; url: string; name: string }

function useScrollStyles(target: React.RefObject<HTMLElement | null>, reduced: boolean) {
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'start 0.15'] })
  const veil = useTransform(scrollYProgress, [0, 0.7], [0, 1])
  const hall = useTransform(scrollYProgress, [0.3, 1], [0, 1])
  const ornOpacity = useTransform(scrollYProgress, [0.35, 1], [0, 1])
  const ornScale = useTransform(scrollYProgress, [0.35, 1], [0.86, 1])
  const ornRotate = useTransform(scrollYProgress, [0, 1], [25, 45])
  const contentY = useTransform(scrollYProgress, [0.2, 1], [70, 0])
  const contentOpacity = useTransform(scrollYProgress, [0.25, 0.9], [0, 1])

  if (reduced) {
    return { veil: { opacity: 1 }, hall: { opacity: 1 }, ornaments: { opacity: 1 }, diamond: { rotate: 45 }, content: {} }
  }
  return {
    veil: { opacity: veil },
    hall: { opacity: hall },
    ornaments: { opacity: ornOpacity, scale: ornScale },
    diamond: { rotate: ornRotate },
    content: { y: contentY, opacity: contentOpacity },
  }
}

function HallOrnaments({ style, diamond }: { style: object; diamond: object }) {
  return (
    <motion.div aria-hidden="true" style={style} className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {[34, 54, 74].map((size, i) => (
        <motion.span
          key={size}
          style={{ ...diamond, width: `${size}rem` }}
          className={cn('absolute aspect-square border', i === 1 ? 'border-exo-red/15' : 'border-exo-cream/[0.07]')}
        />
      ))}
      <div className="absolute inset-y-0 left-6 hidden flex-col justify-center gap-3 md:flex">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('size-2 rotate-45', i === 1 ? 'bg-exo-red' : 'bg-exo-cream/25')} />
        ))}
      </div>
      <div className="absolute inset-y-0 right-6 hidden flex-col justify-center gap-3 md:flex">
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('size-2 rotate-45', i === 1 ? 'bg-exo-red' : 'bg-exo-cream/25')} />
        ))}
      </div>
    </motion.div>
  )
}

function FrameCorners() {
  const base = 'pointer-events-none absolute size-6 border-exo-cream/50'
  return (
    <>
      <span aria-hidden="true" className={cn(base, 'left-3 top-3 border-l border-t')} />
      <span aria-hidden="true" className={cn(base, 'right-3 top-3 border-r border-t')} />
      <span aria-hidden="true" className={cn(base, 'bottom-3 left-3 border-b border-l')} />
      <span aria-hidden="true" className={cn(base, 'bottom-3 right-3 border-b border-r')} />
    </>
  )
}

function SwapOrnament({ id }: { id: number }) {
  return (
    <div key={id} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <motion.span
        className="absolute h-px w-1/2 bg-gradient-to-r from-transparent via-exo-cream/60 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: [0, 1, 1.2], opacity: [0, 0.8, 0] }}
        transition={{ duration: 1.1, times: [0, 0.45, 1], ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute size-28 border border-exo-red md:size-36"
        initial={{ scale: 0.4, rotate: 45, opacity: 0 }}
        animate={{ scale: [0.4, 1, 1.45], rotate: [45, 90, 135], opacity: [0, 0.85, 0] }}
        transition={{ duration: 1.1, times: [0, 0.45, 1], ease: 'easeInOut' }}
      />
      <motion.span
        className="absolute size-3 bg-exo-cream"
        initial={{ scale: 0, rotate: 45, opacity: 0 }}
        animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
        transition={{ duration: 0.9, delay: 0.1, ease: 'easeInOut' }}
      />
    </div>
  )
}

export function Experiences3D({ items }: { items: ModelProject[] }) {
  const reduced = useReducedMotion() ?? false
  const isMobile = useMediaQuery('(max-width: 767px)')
  const isCoarse = useMediaQuery('(pointer: coarse)')
  const level: MotionLevel = reduced ? 'none' : isMobile ? 'lite' : 'full'

  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<StageHandle | null>(null)
  const previewHandleRef = useRef<StageHandle | null>(null)
  const swipeStart = useRef<number | null>(null)
  const swipeConsumed = useRef(false)
  const wheelTimer = useRef<number | undefined>(undefined)

  const [activeKey, setActiveKey] = useState(items[0].id)
  const [uploaded, setUploaded] = useState<Uploaded | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [interacted, setInteracted] = useState(false)
  const [engaged, setEngaged] = useState(false)
  const [wheelHint, setWheelHint] = useState(false)
  const [ready, setReady] = useState(false)
  const [swaps, setSwaps] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const mountStage = useInView(stageRef, { once: true, margin: '200px' })
  const stageVisible = useInView(stageRef, { margin: '100px' })
  const scroll = useScrollStyles(sectionRef, reduced)

  const entries = useMemo<StageEntry[]>(
    () => [...items.map((model) => ({ key: model.id, model })), ...(uploaded ? [{ key: uploaded.key, url: uploaded.url }] : [])],
    [items, uploaded],
  )

  const activeIndex = items.findIndex((m) => m.id === activeKey)
  const activeModel = activeIndex >= 0 ? items[activeIndex] : null
  const isUploadActive = uploaded?.key === activeKey
  const panel = isUploadActive
    ? { eyebrow: 'Pieza invitada', title: uploaded.name, description: 'Vista previa local de tu archivo. No se sube a ningún servidor.', meta: 'GLB / GLTF' }
    : activeModel
      ? { eyebrow: activeModel.material, title: activeModel.title, description: activeModel.description, meta: String(activeModel.year) }
      : null
  const pieceNumber = isUploadActive ? items.length + 1 : activeIndex + 1
  const total = items.length + (uploaded ? 1 : 0)
  const activeEntryIndex = entries.findIndex((entry) => entry.key === activeKey)
  // Show a real second 3D model in the receding card, not a placeholder image.
  // All existing models and the local upload remain accessible in the list.
  const neighborIndex = entries.length > 1 ? (Math.max(0, activeEntryIndex) + 1) % entries.length : -1
  const neighbor = neighborIndex >= 0 ? entries[neighborIndex] : null
  const selectRelative = (direction: number) => {
    if (entries.length < 2) return
    const currentIndex = Math.max(0, entries.findIndex((entry) => entry.key === activeKey))
    select(entries[(currentIndex + direction + entries.length) % entries.length].key)
  }

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => () => {
    if (uploaded) URL.revokeObjectURL(uploaded.url)
  }, [uploaded])

  useEffect(() => () => window.clearTimeout(wheelTimer.current), [])

  const select = (key: string) => {
    if (key === activeKey) return
    setActiveKey(key)
    setSwaps((n) => n + 1)
  }

  const zoomEnabled = engaged || isCoarse || isFullscreen

  return (
    <section
      ref={sectionRef}
      id="experiencias-3d"
      aria-labelledby="exp3d-title"
      className="relative z-10 bg-exo-deep py-24 md:py-36"
    >
      <motion.div
        aria-hidden="true"
        style={scroll.veil}
        className="pointer-events-none absolute inset-x-0 bottom-full h-56 bg-gradient-to-b from-exo-deep/0 via-exo-deep/70 to-exo-deep"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={scroll.hall}
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_45%_55%,rgba(7,86,129,0.55),transparent_70%)]"
        />
        <div className="exo-texture absolute inset-0 opacity-30" />
        <HallOrnaments style={scroll.ornaments} diamond={scroll.diamond} />
      </div>

      <motion.div style={scroll.content} className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="exp3d-title">
          <SectionHeading
            eyebrow="Sala de volumen"
            title="Experiencias 3D"
            description="Explora las figuras en profundidad: una pieza protagonista y la siguiente en segundo plano. Toca la vista secundaria para cambiar, gira y acércate a cada modelo."
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <div
              ref={stageRef}
              role="region"
              aria-label="Visor 3D interactivo"
              onPointerDown={() => setEngaged(true)}
              onContextMenu={(event) => event.preventDefault()}
              onPointerLeave={() => setEngaged(false)}
              onWheel={() => {
                if (zoomEnabled) return
                setWheelHint(true)
                window.clearTimeout(wheelTimer.current)
                wheelTimer.current = window.setTimeout(() => setWheelHint(false), 1600)
              }}
              className="relative aspect-[4/5] overflow-hidden border border-exo-cream/10 bg-[radial-gradient(circle_at_50%_42%,#0a5f8f_0%,#062D4B_62%)] sm:aspect-[4/3] md:aspect-[16/11] [&:fullscreen]:aspect-auto"
            >
              {mountStage ? (
                <>
                  {/* The primary 3D model remains interactive. The second model
                      occupies a smaller, receding stage inspired by the video. */}
                  <motion.div
                    className="absolute inset-y-0 left-0 w-[88%] sm:w-[82%] [--stage-depth:1]"
                    initial={false}
                    animate={{ x: reduced ? '0%' : '-2%', scale: 1, opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 0.85, ease: EASE }}
                  >
                    <ModelStage
                      entries={entries}
                      activeKey={activeKey}
                      autoRotate={autoRotate && !reduced}
                      level={level}
                      zoomEnabled={zoomEnabled}
                      paused={!stageVisible}
                      handleRef={handleRef}
                      onInteract={() => {
                        setInteracted(true)
                        setAutoRotate(false)
                      }}
                      onReady={() => setReady(true)}
                    />
                  </motion.div>
                  {neighbor && (
                    <motion.div
                      key={'neighbor-' + neighbor.key}
                      className="absolute right-[2%] top-[21%] z-10 h-[48%] w-[34%] overflow-hidden border border-exo-cream/25 bg-[#05263F]/75 shadow-[-22px_15px_50px_rgba(0,0,0,0.5)] backdrop-blur-sm sm:right-[3%] sm:top-[17%] sm:h-[56%] sm:w-[31%]"
                      initial={reduced ? false : { x: 100, scale: 0.68, opacity: 0, filter: 'blur(7px)' }}
                      animate={{ x: 0, scale: 1, opacity: 0.85, filter: 'blur(0.8px)' }}
                      exit={reduced ? undefined : { x: -70, scale: 0.72, opacity: 0, filter: 'blur(6px)' }}
                      transition={{ duration: reduced ? 0 : 0.8, ease: EASE }}
                      onTouchStart={(event) => { swipeStart.current = event.touches[0]?.clientX ?? null }}
                      onTouchEnd={(event) => {
                        const startX = swipeStart.current
                        swipeStart.current = null
                        if (startX === null) return
                        const moved = event.changedTouches[0]?.clientX - startX
                        if (moved !== undefined && Math.abs(moved) > 45) {
                          swipeConsumed.current = true
                          selectRelative(moved < 0 ? 1 : -1)
                        }
                      }}
                    >
                      <div className="pointer-events-none absolute inset-0">
                        <ModelStage
                          entries={[neighbor]}
                          activeKey={neighbor.key}
                          preview
                          autoRotate={!reduced}
                          level={reduced ? 'none' : 'lite'}
                          zoomEnabled={false}
                          paused={!stageVisible}
                          handleRef={previewHandleRef}
                          onInteract={() => {}}
                          onReady={() => {}}
                        />
                      </div>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-exo-deep via-exo-deep/80 to-transparent px-3 pb-4 pt-16 text-center">
                        <p className="font-display text-[0.55rem] uppercase tracking-[0.19em] text-exo-cream/70">Siguiente pieza</p>
                        <p className="mt-1 text-balance font-display text-[0.65rem] font-semibold uppercase text-exo-cream">{neighbor.model?.title ?? uploaded?.name ?? 'Modelo 3D'}</p>
                      </div>
                      <button
                        type="button"
                        className="absolute inset-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-exo-cream"
                        aria-label={'Traer al frente: ' + (neighbor.model?.title ?? uploaded?.name ?? 'modelo 3D')}
                        onClick={() => {
                          if (swipeConsumed.current) {
                            swipeConsumed.current = false
                            return
                          }
                          select(neighbor.key)
                        }}
                      />
                    </motion.div>
                  )}
                </>
              ) : null}

              <AnimatePresence>
                {!ready ? (
                  <motion.div
                    key="loader"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0 flex items-center justify-center bg-exo-deep"
                  >
                    <ExoLoader />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {swaps > 0 && !reduced ? <SwapOrnament key={swaps} id={swaps} /> : null}

              <FrameCorners />

              {entries.length > 1 && (
                <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
                  <button type="button" className={cn(toolButton, 'size-9 justify-center px-0')} aria-label="Modelo anterior" onClick={() => selectRelative(-1)}>
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button type="button" className={cn(toolButton, 'size-9 justify-center px-0')} aria-label="Modelo siguiente" onClick={() => selectRelative(1)}>
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="pointer-events-none absolute left-6 top-6 flex items-center gap-3 font-display text-[0.6rem] uppercase tracking-[0.3em] text-exo-cream/60">
                <span className="size-1.5 rotate-45 bg-exo-red" aria-hidden="true" />
                Sala 3D · Pieza {String(pieceNumber).padStart(2, '0')}
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center md:top-auto md:bottom-20">
                <AnimatePresence mode="wait">
                  {wheelHint ? (
                    <motion.p
                      key="wheel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-exo-deep/80 px-3 py-2 font-display text-[0.6rem] uppercase tracking-[0.25em] text-exo-cream backdrop-blur"
                    >
                      Haz clic en el visor para usar la rueda
                    </motion.p>
                  ) : !interacted ? (
                    <motion.p
                      key="drag"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.6 } }}
                      transition={{ delay: reduced ? 0 : 2.2, duration: 0.8 }}
                      className="flex items-center gap-2 font-display text-[0.6rem] uppercase tracking-[0.3em] text-exo-cream/60"
                    >
                      <Move className="size-3.5" aria-hidden="true" />
                      {isCoarse ? "Un dedo: girar · Dos dedos: mover y ampliar" : "Clic izquierdo: girar · Derecho: mover"}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>

              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={toolButton} onClick={() => handleRef.current?.reset()}>
                    <RotateCcw className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Restablecer</span>
                    <span className="sr-only sm:hidden">Restablecer vista</span>
                  </button>
                  <button
                    type="button"
                    className={toolButton}
                    onClick={() => setAutoRotate((v) => !v)}
                    aria-pressed={autoRotate && !reduced}
                    disabled={reduced}
                  >
                    {autoRotate && !reduced ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                    <span className="hidden sm:inline">Giro</span>
                    <span className="sr-only sm:hidden">Giro automático</span>
                  </button>
                  <div className="flex">
                    <button type="button" className={cn(toolButton, 'px-2.5')} onClick={() => handleRef.current?.zoom(1.25)}>
                      <Minus className="size-4" aria-hidden="true" />
                      <span className="sr-only">Alejar</span>
                    </button>
                    <button type="button" className={cn(toolButton, '-ml-px px-2.5')} onClick={() => handleRef.current?.zoom(0.8)}>
                      <Plus className="size-4" aria-hidden="true" />
                      <span className="sr-only">Acercar</span>
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className={cn(toolButton, 'cursor-pointer focus-within:outline-2 focus-within:outline-exo-cream')}>
                    <Upload className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">GLB / GLTF</span>
                    <span className="sr-only sm:hidden">Cargar modelo GLB o GLTF</span>
                    <input
                      type="file"
                      accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        if (!file) return
                        const url = URL.createObjectURL(file)
                        const key = `upload:${url}`
                        setUploaded({ key, url, name: file.name })
                        setActiveKey(key)
                        setSwaps((n) => n + 1)
                      }}
                    />
                  </label>
                  <button type="button" className={toolButton} onClick={() => toggleFullscreen(stageRef.current)}>
                    {isFullscreen ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
                    <span className="sr-only">{isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <aside className="flex flex-col justify-between gap-12 lg:col-span-4 lg:py-4" aria-label="Ficha de la pieza">
            <div>
              <div className="flex items-baseline gap-3 font-display text-exo-cream" aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={pieceNumber}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: 0.35 } }}
                    exit={{ opacity: 0, y: -24, transition: { duration: 0.3 } }}
                    className="text-6xl font-semibold leading-none md:text-7xl"
                  >
                    {String(pieceNumber).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
                <span className="text-sm tracking-[0.2em] text-exo-cream/40">/ {String(total).padStart(2, '0')}</span>
              </div>

              <div className="mt-8 min-h-56">
                <AnimatePresence mode="wait" initial={false}>
                  {panel ? (
                    <motion.div
                      key={activeKey}
                      variants={panelVariants}
                      custom={swaps > 0 && !reduced ? 0.2 : 0}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                    >
                      <motion.p variants={lineVariants} className="font-display text-[0.65rem] uppercase tracking-[0.32em] text-exo-red">
                        {panel.eyebrow}
                      </motion.p>
                      <motion.h3
                        variants={lineVariants}
                        className="mt-3 text-balance font-display text-3xl font-semibold uppercase leading-tight text-exo-cream md:text-4xl"
                      >
                        {panel.title}
                      </motion.h3>
                      <motion.div variants={ruleVariants} className="mt-6 flex origin-left items-center gap-2" aria-hidden="true">
                        <span className="h-px w-16 bg-exo-cream/40" />
                        <span className="size-1.5 rotate-45 bg-exo-red" />
                      </motion.div>
                      <motion.p variants={lineVariants} className="mt-6 max-w-sm text-pretty leading-relaxed text-exo-cream/70">
                        {panel.description}
                      </motion.p>
                      <motion.p variants={lineVariants} className="mt-6 font-display text-xs uppercase tracking-[0.25em] text-exo-cream/40">
                        {panel.meta}
                      </motion.p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            <ul className="flex flex-col border-t border-exo-cream/10" aria-label="Piezas de la sala">
              {[...items.map((m, i) => ({ key: m.id, label: m.title, meta: String(m.year), n: i + 1 })), ...(uploaded ? [{ key: uploaded.key, label: uploaded.name, meta: 'Local', n: items.length + 1 }] : [])].map(
                (item) => {
                  const isActive = item.key === activeKey
                  return (
                    <li key={item.key} className="border-b border-exo-cream/10">
                      <button
                        type="button"
                        onClick={() => select(item.key)}
                        aria-current={isActive ? 'true' : undefined}
                        className="group relative flex w-full items-center justify-between gap-4 py-4 pl-5 pr-2 text-left focus-visible:outline-2 focus-visible:outline-exo-cream"
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="exp3d-active"
                            transition={{ duration: 0.5, ease: EASE }}
                            className="absolute inset-y-3 left-0 w-0.5 bg-exo-red"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="flex min-w-0 items-center gap-4">
                          <span className={cn('font-display text-xs transition-colors', isActive ? 'text-exo-red' : 'text-exo-cream/40')}>
                            {String(item.n).padStart(2, '0')}
                          </span>
                          <span
                            className={cn(
                              'truncate font-display text-sm font-semibold uppercase tracking-wide transition-colors',
                              isActive ? 'text-exo-cream' : 'text-exo-cream/55 group-hover:text-exo-cream',
                            )}
                          >
                            {item.label}
                          </span>
                        </span>
                        <span className="text-xs text-exo-cream/40">{item.meta}</span>
                      </button>
                    </li>
                  )
                },
              )}
            </ul>
          </aside>
        </div>
      </motion.div>
    </section>
  )
}

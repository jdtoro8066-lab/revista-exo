'use client'

import { useEffect, useRef, useState, type PointerEvent, type TouchEvent } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Camera, ChevronLeft, ChevronRight, Expand, Layers3, X } from 'lucide-react'
import { SectionHeading } from './ornaments'

const photos = [
  { src: '/videos/diorama-clips/diorama-zip-02.jpg', title: 'Diorama · Fotografía 01', label: 'Estudio de escena' },
  { src: '/videos/diorama-clips/diorama-zip-03.jpg', title: 'Diorama · Fotografía 02', label: 'Detalle y composición' },
  { src: '/videos/diorama-clips/diorama-zip-04.jpg', title: 'Diorama · Fotografía 03', label: 'Atmósfera y profundidad' },
  { src: '/videos/diorama-clips/diorama-zip-05.jpg', title: 'Diorama · Fotografía 04', label: 'Perspectiva de la escena' },
  { src: '/videos/diorama-clips/diorama-zip-06.jpg', title: 'Diorama · Fotografía 05', label: 'Exploración de volúmenes' },
  { src: '/videos/diorama-clips/diorama-zip-07.jpg', title: 'Diorama · Fotografía 06', label: 'Luces y sombras' },
  { src: '/videos/diorama-clips/diorama-zip-08.jpg', title: 'Diorama · Fotografía 07', label: 'Registro del proyecto' },
  { src: '/videos/diorama-clips/diorama-zip-09.jpg', title: 'Diorama · Fotografía 08', label: 'Otra mirada al diorama' },
  { src: '/videos/figuras-3d.jpg', title: 'Figuras tridimensionales', label: 'Registro visual de las figuras' },
]

export function PhotoGallery() {
  const reduced = useReducedMotion() ?? false
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const cinematicTilt = useTransform(scrollYProgress, [0, .24, .45], [12, 0, -3])
  const cinematicScale = useTransform(scrollYProgress, [0, .25, .48], [.88, 1, 1.035])
  const cinematicLift = useTransform(scrollYProgress, [0, .4, .75], [65, 0, -65])
  const captionLift = useTransform(scrollYProgress, [0, .42, .72], [35, 0, -55])
  const [selected, setSelected] = useState<number | null>(null)
  const [point, setPoint] = useState({ x: 0, y: 0 })
  const [direction, setDirection] = useState(1)
  const [galleryMode, setGalleryMode] = useState<'showcase' | 'grid'>('showcase')
  const [wheelStep, setWheelStep] = useState(0)
  const showcaseIndex = ((wheelStep % photos.length) + photos.length) % photos.length
  const [showcaseDrag, setShowcaseDrag] = useState(0)
  const [viewerDrag, setViewerDrag] = useState(0)
  const gestureStart = useRef<{ x: number; y: number } | null>(null)
  const lastSwipeAt = useRef(0)
  const current = selected === null ? null : photos[selected]
  const moveShowcase = (step: number) => {
    setWheelStep(prev => prev + step)
    setShowcaseDrag(0)
  }
  const startGesture = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0]
    if (touch) gestureStart.current = { x: touch.clientX, y: touch.clientY }
  }
  const updateGesture = (event: TouchEvent<HTMLElement>, inViewer: boolean) => {
    const start = gestureStart.current
    const touch = event.touches[0]
    if (!start || !touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) < Math.abs(dy)) return
    if (inViewer) {
      setViewerDrag(Math.max(-115, Math.min(115, dx)))
      if (!reduced) setPoint({ x: Math.max(-1, Math.min(1, dx / 120)), y: Math.max(-1, Math.min(1, dy / 120)) })
    } else setShowcaseDrag(Math.max(-110, Math.min(110, dx)))
  }
  const endGesture = (event: TouchEvent<HTMLElement>, inViewer: boolean) => {
    const start = gestureStart.current
    gestureStart.current = null
    if (!start) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (inViewer) navigate(dx < 0 ? 1 : -1)
      else moveShowcase(dx < 0 ? 1 : -1)
      lastSwipeAt.current = Date.now()
    }
    if (inViewer) setViewerDrag(0)
    else setShowcaseDrag(0)
  }
  const navigate = (step: number) => {
    setDirection(step)
    setSelected(prev => prev === null ? null : (prev + step + photos.length) % photos.length)
    setPoint({ x: 0, y: 0 })
    setViewerDrag(0)
  }
  useEffect(() => {
    if (selected === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
      if (event.key === 'ArrowRight') navigate(1)
      if (event.key === 'ArrowLeft') navigate(-1)
    }
    document.addEventListener('keydown', onKey)
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = before
    }
  }, [selected])

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || selected === null) return
    const rect = event.currentTarget.getBoundingClientRect()
    setPoint({
      x: Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2)),
      y: Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2)),
    })
  }

  return (
    <section ref={sectionRef} id="fotografias" aria-labelledby="fotografias-title" className="relative overflow-hidden border-y border-[#EAC77C]/20 bg-[#081b31] py-20 text-[#F6ECD3] md:py-28">
      <div className="pointer-events-none absolute inset-0 opacity-[.08]" aria-hidden="true"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '170px 190px' }} />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="fotografias-title">
          <SectionHeading
            eyebrow="Archivo visual · EXO"
            title="Galería fotográfica"
            description="Una colección de fotografías del diorama y sus figuras tridimensionales. Explora diferentes encuadres, detalles y perspectivas antes de entrar a la galería de modelados 3D."
          />
        </div>
        {/* Cinematic editorial entrance inspired by the reference:
            a single framed scene settles from an angled camera view
            as the user scrolls. Touch navigation below stays unchanged. */}
        <div className="relative mt-10 overflow-hidden border border-[#DDB96F]/30 bg-[linear-gradient(135deg,#071629,#0A3B4C_55%,#071629)] px-3 py-8 sm:px-7 sm:py-12 md:mt-14">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[8%] inset-y-0 opacity-[.12]"
            style={reduced ? undefined : { y: captionLift, backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '180px 203px' }}
          />
          <div className="relative mx-auto max-w-5xl" style={{ perspective: '1450px' }}>
            <motion.div
              className="relative isolate mx-auto aspect-[16/10] w-full max-w-4xl overflow-hidden border border-[#F2CB84]/60 bg-[#0C3449] shadow-[0_28px_70px_rgba(0,0,0,.42)] sm:aspect-[16/8]"
              style={reduced ? undefined : { rotateX: cinematicTilt, scale: cinematicScale, y: cinematicLift, transformOrigin: '50% 60%' }}
              initial={reduced ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: .1 }}
              transition={{ duration: .6 }}
            >
              <Image
                src="/videos/diorama-clips/diorama-zip-02.jpg"
                alt="Fotografía del diorama de EXO en la entrada cinematográfica de la galería"
                fill
                sizes="(min-width: 1024px) 896px, 95vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06172D]/95 via-[#06172D]/15 to-[#06172D]/20" />
              <div className="pointer-events-none absolute inset-[10px] border border-[#F6D8A0]/60 sm:inset-[18px]" />
              <div className="absolute inset-x-4 bottom-5 text-center sm:bottom-8">
                <p className="font-display text-[.58rem] uppercase tracking-[.32em] text-[#F2CB84] sm:text-xs">EXO · Archivo visual</p>
                <p className="mt-2 font-display text-2xl font-semibold uppercase leading-none tracking-[.03em] text-[#F6ECD3] sm:text-5xl lg:text-6xl">
                  Imágenes que cuentan historias
                </p>
              </div>
            </motion.div>
            <motion.div
              className="pointer-events-none relative mx-auto mt-6 flex max-w-4xl items-center justify-between gap-3 border-t border-[#F2CB84]/35 pt-4 font-display text-[.58rem] uppercase tracking-[.15em] text-[#F2CB84]/85 sm:text-xs sm:tracking-[.23em]"
              style={reduced ? undefined : { y: captionLift }}
            >
              <span>Un recorrido entre luces y sombras</span>
              <span>Desliza y descubre</span>
            </motion.div>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-y border-[#EAC77C]/25 py-4 md:mt-14">
          <p className="font-display text-[.7rem] uppercase tracking-[.19em] text-[#F1C77E]">
            <Layers3 className="mr-2 inline size-4" aria-hidden="true" /> Archivo en movimiento · {photos.length} fotografías
          </p>
          <div className="flex gap-2" role="group" aria-label="Presentación de fotografías">
            <button type="button" onClick={() => setGalleryMode('showcase')} aria-pressed={galleryMode === 'showcase'}
              className={'border px-3 py-2 font-display text-[.65rem] uppercase tracking-wider transition-colors ' + (galleryMode === 'showcase' ? 'border-[#F2CB84] bg-[#F2CB84] text-[#071B32]' : 'border-[#F2CB84]/40 hover:bg-[#F2CB84]/10')}>
              Exposición animada
            </button>
            <button type="button" onClick={() => setGalleryMode('grid')} aria-pressed={galleryMode === 'grid'}
              className={'border px-3 py-2 font-display text-[.65rem] uppercase tracking-wider transition-colors ' + (galleryMode === 'grid' ? 'border-[#F2CB84] bg-[#F2CB84] text-[#071B32]' : 'border-[#F2CB84]/40 hover:bg-[#F2CB84]/10')}>
              Ver todas
            </button>
          </div>
        </div>
        {galleryMode === 'showcase' && (
          <div className="relative mt-6 overflow-hidden border border-[#DDB96F]/40 bg-[radial-gradient(ellipse_at_50%_35%,#1D5364_0%,#081A31_76%)] px-2 pb-8 pt-8 sm:px-8 sm:pb-12">
            <div className="pointer-events-none absolute inset-0 opacity-[.07]"
              style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '180px 202px' }} />
            <p className="relative z-10 text-center font-display text-[.66rem] uppercase tracking-[.3em] text-[#F2CB84]">El archivo cobra vida</p>
            <div
              className="relative mx-auto mt-6 h-[355px] w-full max-w-5xl overflow-visible sm:h-[465px] lg:h-[550px]"
              onTouchStart={startGesture}
              onTouchMove={event => updateGesture(event, false)}
              onTouchEnd={event => endGesture(event, false)}
              onTouchCancel={() => { gestureStart.current = null; setShowcaseDrag(0) }}
              style={{ perspective: '1250px', perspectiveOrigin: '50% 50%', touchAction: 'pan-y' }}
              aria-label="Carrusel de fotografías que gira en tres dimensiones"
            >
              {/* Each image is a face of a REAL 3D carousel. The entire ring
                  rotates in Y, so photos visibly turn into/out of view. */}
              <motion.div
                className="absolute inset-0 [--photo-radius:270px] sm:[--photo-radius:400px] lg:[--photo-radius:520px]"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: reduced ? -wheelStep * 40 : -wheelStep * 40 + showcaseDrag / 5 }}
                transition={{ type: 'spring', stiffness: reduced ? 400 : 95, damping: reduced ? 40 : 20, mass: .9 }}
              >
                {photos.map((photo, index) => {
                  const isFront = index === showcaseIndex
                  const delta = ((index - showcaseIndex + photos.length + 4) % photos.length) - 4
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => {
                        if (Date.now() - lastSwipeAt.current < 450) return
                        if (isFront) { setDirection(1); setSelected(index) }
                        else moveShowcase(delta)
                      }}
                      className="group absolute left-1/2 top-1/2 h-[76%] w-[min(46vw,205px)] overflow-hidden border-[3px] border-[#F2CB84]/80 bg-[#092b43] shadow-[0_25px_55px_rgba(0,0,0,.48)] focus-visible:outline-4 focus-visible:outline-[#F2CB84] sm:w-[min(34vw,280px)] lg:w-[320px]"
                      style={{
                        transform: `translate(-50%, -50%) rotateY(${index * 40}deg) translateZ(var(--photo-radius))`,
                        transformOrigin: 'center center',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        touchAction: 'pan-y',
                      }}
                      aria-label={(isFront ? 'Ampliar ' : 'Girar hasta ') + photo.title}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.title}
                        fill
                        sizes="(min-width: 1024px) 330px, (min-width: 640px) 300px, 55vw"
                        className="pointer-events-none select-none object-cover"
                        draggable={false}
                      />
                      <span aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-[#FADEAA]/60" />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061629] via-[#061629]/80 to-transparent px-3 pb-5 pt-16 text-center font-display text-xs uppercase tracking-[.12em] sm:text-sm">
                        {photo.title}
                      </span>
                    </button>
                  )
                })}
              </motion.div>
              <div className="pointer-events-none absolute inset-x-[12%] bottom-2 h-10 rounded-full bg-[#010e1b]/55 blur-xl" />
            </div>
            <div className="relative mt-3 flex items-center justify-center gap-5">
              <button type="button" onClick={() => moveShowcase(-1)} aria-label="Fotografía anterior en la exposición"
                className="flex size-11 items-center justify-center border border-[#F2CB84]/65 text-[#F2CB84] hover:bg-[#F2CB84]/15">
                <ChevronLeft className="size-5" />
              </button>
              <p className="text-center text-xs text-[#F6ECD3]/85">Desliza las fotos · {showcaseIndex + 1} / {photos.length}</p>
              <button type="button" onClick={() => moveShowcase(1)} aria-label="Siguiente fotografía en la exposición"
                className="flex size-11 items-center justify-center border border-[#F2CB84]/65 text-[#F2CB84] hover:bg-[#F2CB84]/15">
                <ChevronRight className="size-5" />
              </button>
            </div>
            <button type="button" onClick={() => { setDirection(1); setSelected(showcaseIndex) }}
              className="relative mx-auto mt-5 flex min-h-11 items-center gap-2 border border-[#F2CB84] px-6 py-3 font-display text-xs uppercase tracking-[.15em] text-[#F2CB84] hover:bg-[#F2CB84] hover:text-[#071B32]">
              <Expand className="size-4" aria-hidden="true" /> Ver fotografía completa
            </button>
          </div>
        )}
        <div className={'grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 ' + (galleryMode === 'grid' ? 'mt-7' : 'mt-8')}>
          {photos.map((photo, index) => (
            <motion.button
              key={photo.src}
              type="button"
              onClick={() => { setDirection(1); setSelected(index) }}
              initial={reduced ? false : { opacity: 0, y: 28, rotateX: 12, scale: .95 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              whileHover={reduced ? undefined : { y: -7, rotateY: index % 2 ? 4 : -4, scale: 1.025 }}
              viewport={{ once: true, amount: .12 }}
              transition={{ delay: reduced ? 0 : (index % 3) * .08, duration: .55 }}
              style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
              className="group relative aspect-[4/5] overflow-hidden border border-[#EAC77C]/35 bg-[#133d50] text-left shadow-[0_10px_30px_rgba(0,0,0,.15)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CC7F] sm:aspect-[5/4]"
              aria-label={'Ampliar ' + photo.title}
            >
              <Image src={photo.src} alt={photo.title} fill sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.065]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05182c]/95 via-transparent to-transparent" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-[#f6d79a]/40" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-5">
                <div>
                  <p className="font-display text-[.56rem] uppercase tracking-[.2em] text-[#F1C77E] sm:text-[.65rem]">Fotografía {String(index + 1).padStart(2, '0')}</p>
                  <p className="mt-1 font-display text-xs font-semibold uppercase leading-tight sm:text-base">{photo.title}</p>
                </div>
                <Expand className="size-4 shrink-0 text-[#F3D087]" aria-hidden="true" />
              </div>
            </motion.button>
          ))}
        </div>
        <p className="mt-5 text-center font-display text-[.67rem] uppercase tracking-[.18em] text-[#F6ECD3]/65">
          <Camera className="mr-2 inline size-4" aria-hidden="true" />
          Fotografías originales del archivo de EXO
        </p>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            key="foto-ampliada"
            role="dialog"
            aria-modal="true"
            aria-label={'Fotografía ampliada: ' + current.title}
            className="fixed inset-0 z-[70] flex flex-col bg-[#051528]/98 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-[max(64px,env(safe-area-inset-top))] backdrop-blur-md sm:px-9 sm:pt-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mx-auto flex w-full max-w-6xl min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-hidden sm:gap-4">
              <div
                className="relative min-h-0 w-full flex-1 touch-pan-y overflow-hidden border border-[#F1CB84]/45 bg-[#071c31]"
                onPointerMove={onMove}
                onTouchStart={startGesture}
                onTouchMove={event => updateGesture(event, true)}
                onTouchEnd={event => endGesture(event, true)}
                onTouchCancel={() => { gestureStart.current = null; setViewerDrag(0) }}
                onPointerLeave={() => setPoint({ x: 0, y: 0 })}
                style={{ touchAction: 'pan-y', perspective: '1400px' }}
              >
                <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                  <motion.div
                    key={current.src}
                    custom={direction}
                    initial={reduced ? false : { opacity: 0, rotateY: direction * 40, x: direction * 180, scale: .84, filter: 'blur(12px)' }}
                    animate={{ opacity: 1, rotateY: viewerDrag / 18, x: viewerDrag, scale: 1 - Math.abs(viewerDrag) / 1800, filter: 'blur(0px)' }}
                    exit={reduced ? undefined : { opacity: 0, rotateY: -direction * 35, x: -direction * 180, scale: .88, filter: 'blur(10px)' }}
                    transition={{ duration: reduced ? 0 : .78, ease: [.22, 1, .36, 1] }}
                    className="absolute inset-0"
                    style={{ backfaceVisibility: 'hidden', transformStyle: 'preserve-3d' }}
                  >
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[12%] opacity-40 blur-[24px]"
                      animate={reduced ? undefined : { x: point.x * 16, y: point.y * 11 }}
                      transition={{ type: 'spring', stiffness: 70, damping: 20 }}
                    >
                      <Image src={current.src} alt="" fill sizes="100vw" className="object-cover" />
                    </motion.div>
                    <motion.div
                      className="absolute inset-0 sm:inset-[2%]"
                      animate={reduced ? undefined : { x: -point.x * 9, y: -point.y * 6 }}
                      transition={{ type: 'spring', stiffness: 80, damping: 22 }}
                    >
                      <Image src={current.src} alt={current.title} fill sizes="(min-width: 1024px) 80vw, 100vw" className="object-contain" priority />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <div aria-hidden="true" className="pointer-events-none absolute inset-[11px] border border-[#F0CB81]/40" />
                <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
                  <span className="bg-[#071b31]/80 px-3 py-2 text-center font-display text-[.65rem] uppercase tracking-wider text-[#F6ECD3]/85">
                    Foto completa · Desliza para cambiar
                  </span>
                </div>
              </div>
              <div className="flex w-full max-w-xl items-center justify-center gap-1.5" role="group" aria-label="Seleccionar una fotografía">
                {photos.map((photo, index) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => { setDirection(index > selected! ? 1 : -1); setSelected(index); setPoint({x:0,y:0}) }}
                    aria-label={'Ver ' + photo.title}
                    aria-pressed={index === selected}
                    className={'h-2.5 min-w-2.5 rounded-full transition-all duration-300 ' + (index === selected ? 'w-10 bg-[#F2CB84]' : 'w-4 bg-[#F6ECD3]/35 hover:bg-[#F2CB84]/70')}
                  />
                ))}
              </div>
              <div className="flex w-full flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-display uppercase tracking-[.16em] text-[#F1C77E]">{current.title}</span>
                <span className="text-[#F6ECD3]/70">{current.label} · {selected! + 1} / {photos.length}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button type="button" onClick={() => navigate(-1)}
                  aria-label="Fotografía anterior"
                  className="flex size-12 items-center justify-center border border-[#F2CB84]/50 hover:bg-[#F2CB84]/20">
                  <ChevronLeft className="size-5" />
                </button>
                <span className="font-display text-xs uppercase tracking-[.16em] text-[#F6ECD3]/70">Explorar fotografías</span>
                <button type="button" onClick={() => navigate(1)}
                  aria-label="Siguiente fotografía"
                  className="flex size-12 items-center justify-center border border-[#F2CB84]/50 hover:bg-[#F2CB84]/20">
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
            <button type="button"
              autoFocus
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 flex size-12 items-center justify-center border border-[#F6ECD3]/40 bg-[#061a30] hover:bg-[#B50755]"
              aria-label="Cerrar fotografía">
              <X className="size-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

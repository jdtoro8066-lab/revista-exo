'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { BookOpen, ChevronLeft, ChevronRight, Download, Grid3X3, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react'
import type { MagazineIssue } from '@/lib/content'
import { useMediaQuery } from '@/lib/hooks'
import { MagazineReader } from './magazine-reader'
import { SectionHeading } from './ornaments'
import { cn } from '@/lib/utils'

const PAGE_COUNT = 52
const PAGE_RATIO = 630 / 810
const PAGE_URL = (number: number) => '/revista/paginas/' + String(number).padStart(3, '0') + '.webp'
const HD_PAGE_URL = (number: number) => '/revista/paginas-hd/' + String(number).padStart(3, '0') + '.webp'

const CHAPTERS = [
  { page: 1, label: 'Portada' },
  { page: 5, label: 'Contenido' },
  { page: 7, label: 'Capítulo I' },
  { page: 10, label: 'Vasilisa' },
  { page: 12, label: 'Baba Yagá' },
  { page: 17, label: 'Iván Zarévich' },
  { page: 20, label: 'Capítulo II' },
  { page: 26, label: 'Iván Bilibin' },
  { page: 42, label: 'Diseño de EXO' },
  { page: 49, label: 'Créditos' },
  { page: 52, label: 'Contraportada' },
]

function Sheet({ number, detailed = false }: { number: number; detailed?: boolean }) {
  const [highResolutionReady, setHighResolutionReady] = useState(false)
  const [highResolutionUnavailable, setHighResolutionUnavailable] = useState(false)

  return (
    <div className="relative size-full overflow-hidden bg-[#f7edcf]">
      {/* Fast, high-quality preview is immediately available without opening the PDF. */}
      <img
        src={PAGE_URL(number)}
        alt={'Página ' + number + ' de EXO'}
        width={1400}
        height={1800}
        draggable={false}
        decoding="async"
        loading="eager"
        className="block size-full select-none object-fill"
      />
      {/* HD assets download only when the page is enlarged. Keep the fast image
          underneath until the high-resolution layer has loaded completely. */}
      {detailed && !highResolutionUnavailable && (
        <img
          src={HD_PAGE_URL(number)}
          alt=""
          aria-hidden="true"
          width={2200}
          height={2829}
          draggable={false}
          decoding="async"
          onLoad={() => setHighResolutionReady(true)}
          onError={() => setHighResolutionUnavailable(true)}
          className={cn(
            'pointer-events-none absolute inset-0 block size-full select-none object-fill transition-opacity duration-200',
            highResolutionReady ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  )
}

function MagazinePreview({ onOpen, reduced }: { onOpen: () => void; reduced: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const visible = useInView(stageRef, { once: true, amount: 0.4 })
  const [paused, setPaused] = useState(false)
  const play = visible && !paused && !reduced
  const face = 'absolute inset-0 size-full bg-[#f7edcf] object-fill [backface-visibility:hidden]'
  const turn = (times: number[]) => ({ duration: 4.8, times, ease: 'easeInOut' as const })

  return (
    <div ref={stageRef} className="relative mt-8 overflow-hidden border border-exo-cream/20 bg-exo-deep px-4 pb-7 pt-10 text-center sm:mt-12 sm:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#25485d,transparent_68%)]" />
      <div className="relative mx-auto flex aspect-[2/1.5] w-full max-w-[760px] items-center justify-center [perspective:1000px]">
        <motion.div
          aria-hidden="true"
          className="relative aspect-[126/81] w-[90%] [transform-style:preserve-3d]"
          initial={false}
          animate={play
            ? { x: ['-25%', '0%', '2%', '0%'], rotateX: [12, 20, 10, 13], rotateY: [-14, -10, 8, 0], rotateZ: [-6, -7, -3, 0], scale: [1, 0.96, 1.07, 1] }
            : { x: '-25%', rotateX: 12, rotateY: -14, rotateZ: -6, scale: 1 }}
          transition={play ? turn([0, 0.42, 0.72, 1]) : { duration: 0 }}
        >
          <div className="absolute inset-y-0 right-0 w-1/2 bg-[#f7edcf] shadow-[5px_5px_0_#bcb197,10px_20px_38px_rgba(0,0,0,0.55)]">
            {visible && !reduced && <img src={PAGE_URL(5)} alt="" draggable={false} className="block size-full object-fill" />}
          </div>
          {visible && !reduced && (
            <motion.div
              className="absolute inset-y-0 right-0 w-1/2 origin-left [transform-style:preserve-3d]"
              initial={false}
              animate={play ? { rotateY: [0, 0, -179, -179], z: 1 } : { rotateY: 0, z: 1 }}
              transition={play ? turn([0, 0.53, 0.82, 1]) : { duration: 0 }}
            >
              <img src={PAGE_URL(3)} alt="" draggable={false} className={face} />
              <img src={PAGE_URL(4)} alt="" draggable={false} className={face + ' [transform:rotateY(180deg)]'} />
            </motion.div>
          )}
          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 origin-left [transform-style:preserve-3d]"
            initial={false}
            animate={play ? { rotateY: [0, 0, -180, -180], z: 2 } : { rotateY: 0, z: 2 }}
            transition={play ? turn([0, 0.12, 0.46, 1]) : { duration: 0 }}
          >
            <img src={PAGE_URL(1)} alt="" draggable={false} className={face} />
            {visible && !reduced && <img src={PAGE_URL(2)} alt="" draggable={false} className={face + ' [transform:rotateY(180deg)]'} />}
          </motion.div>
        </motion.div>
      </div>
      <div className="relative flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onOpen} className="inline-flex min-h-11 items-center gap-2 bg-exo-cream px-5 font-display text-sm text-exo-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-cream">
          <BookOpen aria-hidden="true" className="size-4" /> Abrir revista
        </button>
        {!reduced && (
          <button type="button" onClick={() => setPaused((value) => !value)} className="min-h-11 border border-exo-cream/30 px-4 text-sm text-exo-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-cream">
            {paused ? 'Ver animación' : 'Ver portada fija'}
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * An image-based book avoids downloading and rasterizing a multi-megabyte PDF
 * on every visit. It fetches only the displayed pages and their neighbours.
 * The untouched print-quality content stays available as the downloadable PDF.
 */
export function PdfMagazineReader({ issue }: { issue: MagazineIssue }) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const [reading, setReading] = useState(false)
  const readerRef = useRef<HTMLDivElement>(null)
  const [mobileDoublePage, setMobileDoublePage] = useState(false)
  // An open book by default on desktop, with an optional two-page view on phones.
  const spread = desktop || mobileDoublePage
  const reduced = useReducedMotion() ?? false
  const [assetsAvailable, setAssetsAvailable] = useState<boolean | null>(null)
  const [page, setPage] = useState(1)
  const [turnDirection, setTurnDirection] = useState(1)
  const [scrub, setScrub] = useState(1)
  const [showIndex, setShowIndex] = useState(false)
  const [showThumbnails, setShowThumbnails] = useState(false)
  const [thumbnailGroup, setThumbnailGroup] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; id: number } | null>(null)
  const pdfUrl = issue.pdfUrl || '/revista-exo.pdf'

  useEffect(() => {
    // Do not break the previously published magazine while assets are being uploaded.
    const image = new window.Image()
    image.onload = () => setAssetsAvailable(true)
    image.onerror = () => setAssetsAvailable(false)
    image.src = PAGE_URL(1)
    return () => { image.onload = null; image.onerror = null }
  }, [])

  useEffect(() => {
    if (!spread) return
    setPage((current) => current === 1 || current === PAGE_COUNT ? current : current % 2 === 1 ? current - 1 : current)
  }, [spread])

  const displayedPages = useMemo(() => {
    if (!spread || page === 1 || page === PAGE_COUNT) return [page]
    return [page, Math.min(PAGE_COUNT, page + 1)]
  }, [spread, page])

  const next = useCallback(() => {
    setTurnDirection(1)
    setPage((current) => {
      if (!spread) return Math.min(PAGE_COUNT, current + 1)
      if (current === 1) return 2
      if (current >= 50) return PAGE_COUNT
      return Math.min(PAGE_COUNT, current + 2)
    })
  }, [spread])

  const previous = useCallback(() => {
    setTurnDirection(-1)
    setPage((current) => {
      if (!spread) return Math.max(1, current - 1)
      if (current <= 2) return 1
      return Math.max(2, current === PAGE_COUNT ? 50 : current - 2)
    })
  }, [spread])

  const jump = useCallback((number: number) => {
    if (!Number.isFinite(number)) return
    const bounded = Math.max(1, Math.min(PAGE_COUNT, Math.round(number)))
    setTurnDirection(bounded >= page ? 1 : -1)
    setPage(spread && bounded !== PAGE_COUNT && bounded > 1 && bounded % 2 ? bounded - 1 : bounded)
    setShowIndex(false)
    setShowThumbnails(false)
    setZoom(false)
  }, [spread, page])

  useEffect(() => setScrub(page), [page])

  useEffect(() => {
    if (!assetsAvailable) return
    // At most a few nearby WebP images. This avoids the 52-page memory spike
    // and lets swipes feel immediate even on a phone.
    const warm = new Set<number>()
    const step = spread ? 2 : 1
    for (const number of [page - step, page - 1, ...displayedPages, page + 1, page + step, page + step + 1]) {
      if (number >= 1 && number <= PAGE_COUNT) warm.add(number)
    }
    warm.forEach((number) => {
      const image = new window.Image()
      image.decoding = 'async'
      image.src = PAGE_URL(number)
    })
  }, [assetsAvailable, spread, displayedPages, page])

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    if (reading) readerRef.current?.focus({ preventScroll: true })
  }, [reading])

  if (assetsAvailable === false) return <MagazineReader issue={issue} />

  const pageLabel = spread && displayedPages.length === 2
    ? 'Páginas ' + displayedPages[0] + '–' + displayedPages[1]
    : 'Página ' + page

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.closest('button, a, input') || zoom || event.button !== 0) return
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    dragRef.current = null
    if (zoom || !drag || drag.id !== event.pointerId || (event.target as HTMLElement).closest('button, a, input')) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) next()
      else previous()
      return
    }
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return
    const rect = event.currentTarget.getBoundingClientRect()
    const percent = (event.clientX - rect.left) / rect.width
    if (percent < 0.16) previous()
    if (percent > 0.84) next()
  }

  const thumbnailStart = thumbnailGroup * 12 + 1
  const thumbnails = Array.from({ length: Math.min(12, PAGE_COUNT - thumbnailStart + 1) }, (_, i) => thumbnailStart + i)
  const duration = reduced ? 0 : 0.35

  return (
    <section id="revista" aria-labelledby="revista-title" className="relative overflow-hidden bg-exo-blue py-14 sm:py-20 md:py-32">
      <div aria-hidden="true" className="exo-texture absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-7xl px-3 sm:px-5 md:px-8">
        <div id="revista-title">
          <SectionHeading
            eyebrow={issue.number + ' — ' + issue.country}
            title="La revista"
            description="Abre EXO como una revista: dos páginas enfrentadas, giros suaves y ampliación de alta definición para leer cada detalle."
          />
        </div>

        {!reading ? <MagazinePreview reduced={reduced} onOpen={() => setReading(true)} /> : (
        <div ref={frameRef} className="relative mt-8 overflow-hidden border border-exo-cream/20 bg-exo-deep px-2 pb-4 pt-4 shadow-[0_25px_90px_rgba(0,0,0,0.3)] sm:mt-12 sm:p-5 md:mt-14 md:p-7 [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:overflow-y-auto">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 text-exo-cream sm:mb-5">
            <div className="flex items-center gap-2 font-display text-[0.65rem] uppercase tracking-[0.18em] sm:text-xs">
              <BookOpen className="size-4 text-exo-red" aria-hidden="true" />
              EXO · Edición completa
            </div>
            <span aria-live="polite" className="font-display text-[0.65rem] uppercase tracking-[0.15em] text-exo-cream/80">
              {pageLabel} / {PAGE_COUNT}
            </span>
          </div>

          <div className={cn('relative overflow-auto', zoom ? 'max-h-[77vh]' : '')}>
            <div className={cn('flex min-w-0 items-center', zoom ? 'justify-start' : 'justify-center')}>
              <div
                ref={readerRef}
                role="group"
                aria-label={'Lector de EXO, ' + pageLabel}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return
                  if (event.key === 'ArrowRight') { event.preventDefault(); next() }
                  if (event.key === 'ArrowLeft') { event.preventDefault(); previous() }
                  if (event.key === 'Home') { event.preventDefault(); jump(1) }
                  if (event.key === 'End') { event.preventDefault(); jump(PAGE_COUNT) }
                }}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => { dragRef.current = null }}
                className={cn('relative shrink-0 touch-pan-y select-none overflow-hidden bg-[#f7edcf] shadow-[0_18px_42px_rgba(0,0,0,0.4)] outline-offset-4 focus-visible:outline-2 focus-visible:outline-exo-red', !zoom && 'cursor-grab active:cursor-grabbing')}
                style={{
                  width: zoom ? (desktop ? '155%' : spread ? '210%' : '175%') : '100%',
                  maxWidth: zoom ? 'none' : spread ? '1080px' : '600px',
                  aspectRatio: spread ? 2 * PAGE_RATIO : PAGE_RATIO,
                  touchAction: zoom ? 'auto' : 'pan-y pinch-zoom',
                }}
              >
                {assetsAvailable ? (
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={(spread ? 'spread-' : 'single-') + page}
                      className="absolute inset-0 grid"
                      style={{ gridTemplateColumns: spread ? 'repeat(2, minmax(0,1fr))' : 'minmax(0,1fr)', transformPerspective: 1100, transformOrigin: turnDirection > 0 ? 'right center' : 'left center' }}
                      initial={reduced ? false : { opacity: 0.7, x: turnDirection * 22, rotateY: turnDirection * -11 }}
                      animate={{ opacity: 1, x: 0, rotateY: 0 }}
                      exit={reduced ? undefined : { opacity: 0.65, x: turnDirection * -18, rotateY: turnDirection * 9 }}
                      transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {spread && page === 1 && <div aria-hidden="true" className="bg-[#102c3d] shadow-[inset_-15px_0_28px_rgba(0,0,0,0.25)]" />}
                      {displayedPages.map((number) => <Sheet key={number} number={number} detailed={zoom} />)}
                      {spread && page === PAGE_COUNT && <div aria-hidden="true" className="bg-[#102c3d] shadow-[inset_15px_0_28px_rgba(0,0,0,0.25)]" />}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-exo-deep text-center font-display text-sm uppercase tracking-widest text-exo-cream/70" role="status">
                    Preparando la nueva edición…
                  </div>
                )}
                {spread && page > 1 && page < PAGE_COUNT && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-3 -translate-x-1/2 bg-gradient-to-r from-black/25 via-[#fcf3d8]/40 to-black/25 shadow-[0_0_18px_rgba(0,0,0,0.24)]" />
                )}
                {!zoom && (
                  <>
                    <button type="button" aria-label="Página anterior" onClick={(event) => { event.stopPropagation(); previous() }}
                      disabled={page === 1}
                      className="absolute inset-y-0 left-0 z-20 hidden w-10 items-center justify-start bg-gradient-to-r from-exo-deep/25 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 focus:opacity-100 disabled:hidden sm:flex">
                      <ChevronLeft className="size-7 drop-shadow-md" />
                    </button>
                    <button type="button" aria-label="Página siguiente" onClick={(event) => { event.stopPropagation(); next() }}
                      disabled={page === PAGE_COUNT}
                      className="absolute inset-y-0 right-0 z-20 hidden w-10 items-center justify-end bg-gradient-to-l from-exo-deep/25 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 focus:opacity-100 disabled:hidden sm:flex">
                      <ChevronRight className="size-7 drop-shadow-md" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:mt-6">
            <div className="flex items-center justify-between gap-2 text-exo-cream">
              <button type="button" onClick={previous} disabled={page === 1} aria-label="Ir a la página anterior"
                className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 transition-colors hover:bg-exo-cream/10 disabled:opacity-30">
                <ChevronLeft className="size-5" />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <input
                  type="range" min={1} max={PAGE_COUNT} step={1} value={scrub}
                  aria-label={'Ir a página ' + scrub}
                  onChange={(event) => setScrub(Number(event.target.value))}
                  onPointerUp={() => jump(scrub)}
                  onKeyUp={(event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Enter') jump(scrub) }}
                  className="h-2 w-full min-w-0 cursor-pointer accent-[#f0b332]"
                />
                <span className="w-12 shrink-0 text-right font-display text-xs tabular-nums text-exo-cream/70">{scrub}/{PAGE_COUNT}</span>
              </div>
              <button type="button" onClick={next} disabled={page === PAGE_COUNT} aria-label="Ir a la página siguiente"
                className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 transition-colors hover:bg-exo-cream/10 disabled:opacity-30">
                <ChevronRight className="size-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-exo-cream">
              <button type="button" onClick={() => { setShowIndex((v) => !v); setShowThumbnails(false) }}
                aria-expanded={showIndex}
                className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                <BookOpen className="size-4" /> Índice
              </button>
              <button type="button" onClick={() => { setShowThumbnails((v) => !v); setShowIndex(false); setThumbnailGroup(Math.floor((page - 1) / 12)) }}
                aria-expanded={showThumbnails}
                className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                <Grid3X3 className="size-4" /> Miniaturas
              </button>
              {!desktop && (
                <button type="button" onClick={() => { setMobileDoublePage((value) => !value); setZoom(false) }}
                  aria-pressed={mobileDoublePage}
                  aria-label={mobileDoublePage ? 'Mostrar una página' : 'Mostrar dos páginas enfrentadas'}
                  className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                  <BookOpen className="size-4" /> {mobileDoublePage ? 'Una página' : 'Doble página'}
                </button>
              )}
              <button type="button" onClick={() => setZoom((v) => !v)}
                aria-label={zoom ? 'Reducir página' : 'Ampliar página'}
                className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                {zoom ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />} {zoom ? 'Reducir' : 'Ampliar'}
              </button>
              <button type="button" onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen()
                else void frameRef.current?.requestFullscreen()
              }} aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />} <span className="hidden sm:inline">Pantalla</span>
              </button>
              <a href={pdfUrl} download="Revista EXO - edicion completa.pdf"
                className="inline-flex min-h-10 items-center gap-2 border border-exo-cream/25 px-3 font-display text-[0.65rem] uppercase tracking-wider transition-colors hover:bg-exo-cream/10">
                <Download className="size-4" /> PDF completo
              </a>
            </div>
          </div>

          <AnimatePresence>
            {showIndex && (
              <motion.div key="index" initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-4 overflow-hidden border-t border-exo-cream/15 text-exo-cream">
                <div className="grid grid-cols-2 gap-2 py-4 sm:grid-cols-3 lg:grid-cols-4">
                  {CHAPTERS.map((chapter) => (
                    <button type="button" key={chapter.page} onClick={() => jump(chapter.page)}
                      className="flex min-h-12 items-center justify-between gap-2 border border-exo-cream/15 p-3 text-left text-xs hover:bg-exo-cream/10">
                      <span>{chapter.label}</span><span className="text-exo-red">{String(chapter.page).padStart(2, '0')}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
            {showThumbnails && (
              <motion.div key="thumbnails" initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-4 overflow-hidden border-t border-exo-cream/15 text-exo-cream">
                <div className="grid grid-cols-3 gap-2 py-4 sm:grid-cols-6">
                  {thumbnails.map((number) => (
                    <button type="button" key={number} onClick={() => jump(number)}
                      aria-label={'Abrir página ' + number}
                      className={cn('group border p-1 transition-colors hover:border-exo-red', displayedPages.includes(number) ? 'border-exo-red' : 'border-exo-cream/20')}>
                      <img src={PAGE_URL(number)} loading="lazy" decoding="async" width={140} height={180} draggable={false}
                        alt="" className="aspect-[630/810] w-full object-cover" />
                      <span className="block py-1 text-center font-display text-xs">{number}</span>
                    </button>
                  ))}
                </div>
                <div className="mb-4 flex items-center justify-between gap-3 font-display text-xs">
                  <button type="button" disabled={thumbnailGroup === 0} onClick={() => setThumbnailGroup((n) => n - 1)}
                    className="min-h-10 border border-exo-cream/20 px-4 disabled:opacity-30">Anteriores</button>
                  <span>{thumbnailStart}–{Math.min(PAGE_COUNT, thumbnailStart + 11)} / {PAGE_COUNT}</span>
                  <button type="button" disabled={thumbnailStart + 12 > PAGE_COUNT} onClick={() => setThumbnailGroup((n) => n + 1)}
                    className="min-h-10 border border-exo-cream/20 px-4 disabled:opacity-30">Siguientes</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-relaxed text-exo-cream/65">
            {desktop
              ? 'Vista de revista abierta: pasa pliegos con las flechas o arrastrando. Al ampliar se cargará automáticamente la versión HD del pliego.'
              : 'En móvil, desliza para pasar páginas. Activa «Doble página» para ver la revista abierta y «Ampliar» para leer con mayor nitidez.'}
          </p>
        </div>
        )}
      </div>
    </section>
  )
}

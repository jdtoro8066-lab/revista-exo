'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { ChevronLeft, ChevronRight, Download, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react'
import type { MagazineIssue } from '@/lib/content'
import { MagazineReader } from './magazine-reader'
import { SectionHeading } from './ornaments'
import { cn } from '@/lib/utils'

const PDF_URL = '/revista-exo.pdf'
const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
const WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'

type PdfViewport = { width: number; height: number }
type PdfPage = {
  getViewport: (options: { scale: number }) => PdfViewport
  render: (options: { canvasContext: CanvasRenderingContext2D; viewport: PdfViewport }) => { promise: Promise<void> }
}
type PdfDocument = { numPages: number; getPage: (number: number) => Promise<PdfPage> }
type PdfJs = {
  GlobalWorkerOptions: { workerSrc: string }
  getDocument: (url: string) => { promise: Promise<PdfDocument> }
}

declare global {
  interface Window {
    pdfjsLib?: PdfJs
  }
}



/**
 * The PDF contains two very different physical formats: portrait covers and
 * landscape double-page spreads. Render both within the same fixed book
 * footprint so neither the paper nor the book is stretched when turning.
 */
function pageArtworkStyle(src: string, page: number, total: number): {
  backgroundImage: string
  backgroundSize: string
  backgroundPosition: string
  backgroundRepeat: 'no-repeat'
} {
  const cover = page === 1 || page === total
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: cover ? 'auto 100%' : '100% 100%',
    backgroundPosition: page === 1 ? 'right center' : page === total ? 'left center' : 'center',
    backgroundRepeat: 'no-repeat',
  }
}

type PageTurn = { from: number; to: number; direction: number; previous: string; next: string; nextAspect: number; previousAspect: number }

/**
 * Flexible paper approximation: the turning front is clipped by a curved edge
 * moving from the lower outer corner toward the spine. The printed face and
 * paper underside are opaque; the next page appears only as it is uncovered.
 * rectangular panel. All pixels still come from the original PDF pages.
 */
function CurlingSheet({ turn, progress, totalPages }: { turn: PageTurn; progress: MotionValue<number>; totalPages: number }) {
  const forward = turn.direction > 0
  const mirror = (x: number) => forward ? x : 1 - x
  const clamp = (x: number) => Math.max(0, Math.min(1, x))

  const fold = (p: number, y: number) => {
    const top = clamp(1 - Math.max(0, (p - 0.3) / 0.7))
    const bottom = clamp(1 - p * 1.04)
    const easing = y * y * (3 - 2 * y)
    const curve = 0.045 * Math.sin(y * Math.PI) * Math.sin(p * Math.PI)
    return clamp(top + (bottom - top) * easing + curve)
  }

  const pathFor = (p: number, kind: 'front' | 'reveal' | 'back') => {
    const samples = Array.from({ length: 21 }, (_, i) => i / 20)
    const band = (0.04 + 0.16 * Math.sin(Math.PI * p)) * Math.min(1, p * 8, (1 - p) * 8)
    const edge = (y: number) => mirror(fold(p, y))
    const outer = (y: number) => mirror(clamp(fold(p, y) + band))
    const pct = (x: number) => (x * 100).toFixed(2) + '%'
    const line = (fn: (y: number) => number, reverse = false) =>
      (reverse ? [...samples].reverse() : samples).map((y) => `${pct(fn(y))} ${pct(y)}`)
    if (kind === 'front' || kind === 'reveal') {
      const fixed = kind === 'front'
        ? (forward ? '0%' : '100%')
        : (forward ? '100%' : '0%')
      return kind === 'front'
        ? `polygon(${fixed} 0%, ${line(edge).join(', ')}, ${fixed} 100%)`
        : `polygon(${line(edge).join(', ')}, ${fixed} 100%, ${fixed} 0%)`
    }
    const first = edge
    const second = outer
    return `polygon(${line(first).join(', ')}, ${line(second, true).join(', ')})`
  }

  const frontClip = useTransform(progress, (p) => pathFor(p, 'front'))
  const revealClip = useTransform(progress, (p) => pathFor(p, 'reveal'))
  const backClip = useTransform(progress, (p) => pathFor(p, 'back'))

  return (
    <>
      {/* Reveal actual pixels of the incoming page only in the area uncovered
          by the moving paper edge. No fade/opacity: the page peeks out as
          the corner is lifted and retracts if the gesture is reversed. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: revealClip,
          ...pageArtworkStyle(turn.next, turn.to, totalPages),
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: frontClip,
          // No alpha on printed sheets. For covers, only the physical half
          // is paper; the unused opposite half remains empty.
          backgroundColor: turn.from === 1 || turn.from === totalPages ? 'transparent' : '#f3efe6',
          backgroundImage: turn.from === 1 || turn.from === totalPages
            ? `url("${turn.previous}"), linear-gradient(to right, ${turn.from === 1 ? 'transparent 50%, #f3efe6 50%' : '#f3efe6 50%, transparent 50%'})`
            : `url("${turn.previous}")`,
          backgroundSize: turn.from === 1 || turn.from === totalPages ? 'auto 100%, 100% 100%' : '100% 100%',
          backgroundPosition: turn.from === 1 ? 'right center, center' : turn.from === totalPages ? 'left center, center' : 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: backClip,
          // An opaque paper underside; never layer the next page or a
          // translucent highlight through the folded sheet.
          backgroundColor: '#f3efe6',
          backgroundImage: 'linear-gradient(110deg, #ded8ca 0%, #faf7ed 38%, #f3efe6 75%, #e4dfd4 100%)',
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          boxShadow: 'inset 0 0 10px rgba(60,50,35,0.14)',
        }}
      />
    </>
  )
}

/**
 * Every PDF sheet is one original InDesign export page:
 * 1 = front cover; 2–24 = already assembled two-page spreads; 25 = back cover.
 * Do not pair adjacent PDF pages: that would show four printed pages at a time.
 */
export function PdfMagazineReader({ issue }: { issue: MagazineIssue }) {
  const [document, setDocument] = useState<PdfDocument | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [pageNumber, setPageNumber] = useState(1)
  const [turn, setTurn] = useState<PageTurn | null>(null)
  const busyRef = useRef(false)
  const pageCache = useRef(new Map<number, { src: string; aspect: number }>())
  const [image, setImage] = useState<string | null>(null)
  const [pageAspect, setPageAspect] = useState(612 / 792)
  // This is the book's immutable landscape footprint, not the active sheet size.
  const [bookAspect, setBookAspect] = useState(1.55)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const curlProgress = useMotionValue(0)
  const turnRef = useRef<PageTurn | null>(null)
  const animationRef = useRef<{ stop: () => void } | null>(null)
  const gestureRef = useRef<{ id: number; startX: number; width: number; direction: number; progress: number; released: boolean } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await fetch(PDF_URL, { method: 'HEAD' })
        if (!response.ok) throw new Error('The magazine PDF is not yet in /public')
        if (!window.pdfjsLib) {
          await new Promise<void>((resolve, reject) => {
            const script = window.document.createElement('script')
            script.src = PDFJS_URL
            script.async = true
            script.onload = () => resolve()
            script.onerror = () => reject(new Error('Unable to load PDF renderer'))
            window.document.head.appendChild(script)
          })
        }
        const pdfjs = window.pdfjsLib
        if (!pdfjs) throw new Error('PDF renderer unavailable')
        pdfjs.GlobalWorkerOptions.workerSrc = WORKER_URL
        const pdf = await pdfjs.getDocument(PDF_URL).promise
        const spread = await pdf.getPage(Math.min(2, pdf.numPages))
        const spreadSize = spread.getViewport({ scale: 1 })
        if (!cancelled) {
          setBookAspect(spreadSize.width / spreadSize.height)
          setDocument(pdf)
        }
      } catch {
        if (!cancelled) setUnavailable(true)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const renderPage = useCallback(async (pdf: PdfDocument, number: number) => {
    const cached = pageCache.current.get(number)
    if (cached) return cached
    const page = await pdf.getPage(number)
    const original = page.getViewport({ scale: 1 })
    // Smaller canvases save memory and decode time on mobile devices.
    const targetWidth = window.innerWidth < 640 ? 1100 : 1600
    const viewport = page.getViewport({ scale: targetWidth / original.width })
    const canvas = window.document.createElement('canvas')
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable')
    await page.render({ canvasContext: context, viewport }).promise
    const result = { src: canvas.toDataURL('image/jpeg', 0.89), aspect: original.width / original.height }
    pageCache.current.set(number, result)
    // Keep only recently visited sheets rather than retaining a 25-page
    // PDF's worth of high-resolution canvas images on a phone.
    if (pageCache.current.size > 7) {
      const oldest = pageCache.current.keys().next().value
      if (oldest !== undefined) pageCache.current.delete(oldest)
    }
    return result
  }, [])

  useEffect(() => {
    if (!document) return
    let cancelled = false
    void renderPage(document, pageNumber).then((page) => {
      if (!cancelled) {
        setImage(page.src)
        setPageAspect(page.aspect)
      }
    }).catch(() => {
      if (!cancelled) setUnavailable(true)
    })
    return () => { cancelled = true }
  }, [document, renderPage])

  const go = useCallback(async (delta: number) => {
    if (!document || !image || busyRef.current) return
    const to = pageNumber + delta
    if (to < 1 || to > document.numPages) return
    busyRef.current = true
    try {
      const next = await renderPage(document, to)
      curlProgress.set(0)
      const nextTurn = { from: pageNumber, to, direction: delta, previous: image, next: next.src, nextAspect: next.aspect, previousAspect: pageAspect }
      turnRef.current = nextTurn
      setTurn(nextTurn)
    } catch {
      busyRef.current = false
    }
  }, [document, image, pageNumber, pageAspect, renderPage, curlProgress])

  const settleTurn = useCallback((finish: boolean) => {
    const active = turnRef.current
    animationRef.current?.stop()
    animationRef.current = null
    if (active && finish) {
      setPageNumber(active.to)
      setImage(active.next)
      setPageAspect(active.nextAspect)
    }
    turnRef.current = null
    setTurn(null)
    curlProgress.set(0)
    busyRef.current = false
  }, [curlProgress])

  const animateRelease = useCallback((finish: boolean) => {
    animationRef.current?.stop()
    const distance = Math.abs(Number(finish) - curlProgress.get())
    animationRef.current = animate(curlProgress, finish ? 1 : 0, {
      duration: Math.max(0.18, Math.min(0.68, distance * 0.72)),
      ease: [0.23, 0.8, 0.28, 1],
      onComplete: () => settleTurn(finish),
    })
  }, [curlProgress, settleTurn])

  const goAutomatically = useCallback(async (delta: number) => {
    if (gestureRef.current) return
    await go(delta)
    if (turnRef.current) animateRelease(true)
  }, [go, animateRelease])

  // Pre-render neighbouring pliegos so a grabbed corner can track the cursor
  // without waiting for a PDF render on most interactions.
  useEffect(() => {
    if (!document || !image) return
    if (pageNumber > 1) void renderPage(document, pageNumber - 1).catch(() => {})
    if (pageNumber < document.numPages) void renderPage(document, pageNumber + 1).catch(() => {})
  }, [document, image, pageNumber, renderPage])

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(window.document.fullscreenElement === frameRef.current)
    window.document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => window.document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!fullscreen) return
      if (event.key === 'ArrowRight') void goAutomatically(1)
      if (event.key === 'ArrowLeft') void goAutomatically(-1)
      if (event.key === 'Escape') setZoom(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullscreen, goAutomatically])

  // Preserve the currently published magazine while the original PDF has not been uploaded.
  if (unavailable) return <MagazineReader issue={issue} />

  const onPagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !document || !image || busyRef.current || gestureRef.current) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const relativeX = x / rect.width
    // Only outer 30% edges act as grab handles; the book itself never drags.
    // Bigger corner grab zones on touch screens, without changing desktop.
    const grabWidth = event.pointerType === 'touch' ? 0.40 : 0.30
    const direction = relativeX >= 1 - grabWidth ? 1 : relativeX <= grabWidth ? -1 : 0
    if (!direction || pageNumber + direction < 1 || pageNumber + direction > document.numPages) return
    gestureRef.current = { id: event.pointerId, startX: event.clientX, width: rect.width, direction, progress: 0, released: false }
    event.currentTarget.setPointerCapture(event.pointerId)
    const gesture = gestureRef.current
    void go(direction).then(() => {
      if (!turnRef.current) return
      if (gesture.released) {
        animateRelease(gesture.progress >= 0.43)
      } else {
        curlProgress.set(gesture.progress)
      }
    })
  }

  const onPagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current
    if (!gesture || gesture.id !== event.pointerId || gesture.released) return
    const travel = (gesture.startX - event.clientX) * gesture.direction
    // A little resistance makes the paper respond organically, but it follows
    // the pointer immediately and can be pulled back before being released.
    const distance = Math.max(0, travel / Math.max(1, gesture.width * 0.72))
    gesture.progress = Math.min(0.985, distance)
    if (turnRef.current) curlProgress.set(gesture.progress)
  }

  const releasePage = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const gesture = gestureRef.current
    if (!gesture || gesture.id !== event.pointerId) return
    gesture.released = true
    gestureRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const finish = !cancelled && gesture.progress >= 0.43
    if (turnRef.current) animateRelease(finish)
    // When PDF loading is still pending, the onPointerDown promise handles release.
  }

  return (
    <section id="revista" aria-labelledby="revista-title" className="relative overflow-hidden bg-exo-blue py-14 sm:py-20 md:py-32">
      <div aria-hidden="true" className="exo-texture absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-7xl px-3 sm:px-5 md:px-8">
        <div id="revista-title">
          <SectionHeading
            eyebrow={`${issue.number} — ${issue.country}`}
            title="La revista"
            description="Lee la edición completa de EXO. Sujeta una esquina y arrastra para doblar la hoja, o usa las flechas para navegar."
          />
        </div>
        <div ref={frameRef} className="mt-8 min-w-0 overflow-hidden border border-exo-cream/15 bg-exo-deep p-2 sm:mt-12 sm:p-4 md:mt-14 md:p-6 [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:overflow-auto">
          <div className={cn('relative flex min-w-0 items-center justify-center overflow-auto', fullscreen ? 'min-h-0 flex-1' : 'min-h-0 py-2 sm:h-[min(75vh,720px)] sm:min-h-[340px]')}>
            <div
              className="relative flex w-full items-center justify-center"
              style={{ perspective: 1800 }}
            >
              {image ? (
                <div
                  className={cn('relative w-full max-w-full shrink-0 cursor-grab touch-pan-y select-none shadow-2xl active:cursor-grabbing', zoom && 'scale-125')}
                  onPointerDown={onPagePointerDown}
                  onPointerMove={onPagePointerMove}
                  onPointerUp={(event) => releasePage(event)}
                  onPointerCancel={(event) => releasePage(event, true)}
                  style={{ aspectRatio: bookAspect, maxWidth: `calc(min(68vh, 680px) * ${bookAspect})`, transformStyle: 'preserve-3d' }}
                >
                  <div
                    className="absolute inset-0"
                    style={turn ? { backgroundImage: 'none' } : pageArtworkStyle(image, pageNumber, document?.numPages ?? 25)}
                    role="img"
                    aria-label={pageNumber === 1 && !turn ? 'Portada de EXO' : `Pliego ${turn?.to ?? pageNumber} de la revista EXO`}
                  />
                  {turn ? (
                    <CurlingSheet key={`${turn.from}-${turn.to}`} turn={turn} progress={curlProgress} totalPages={document?.numPages ?? 25} />
                  ) : null}
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/15 shadow-[0_0_12px_2px_rgba(0,0,0,0.12)]" />
                </div>
              ) : (
                <p role="status" className="font-display text-sm uppercase tracking-widest text-exo-cream/70">Cargando revista…</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-col items-center gap-3 text-exo-cream sm:flex-row sm:flex-wrap sm:justify-between">
            <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-3">
              <button type="button" aria-label="Página anterior" disabled={pageNumber === 1 || !document} onClick={() => void goAutomatically(-1)} className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
              <span aria-live="polite" className="min-w-0 text-center font-display text-[0.68rem] uppercase tracking-wider sm:text-xs sm:tracking-widest">Pliego {pageNumber} / {document?.numPages ?? 25}</span>
              <button type="button" aria-label="Página siguiente" disabled={!document || pageNumber === document.numPages} onClick={() => void goAutomatically(1)} className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 disabled:opacity-30"><ChevronRight className="size-5" /></button>
            </div>
            <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start">
              <button type="button" aria-label={zoom ? 'Reducir' : 'Ampliar'} onClick={() => setZoom((value) => !value)} className="flex size-11 items-center justify-center border border-exo-cream/30">{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</button>
              <button type="button" aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={() => { if (fullscreen) void window.document.exitFullscreen(); else void frameRef.current?.requestFullscreen() }} className="flex size-11 items-center justify-center border border-exo-cream/30">{fullscreen ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}</button>
              <a href={PDF_URL} download="Revista EXO.pdf" className="inline-flex min-h-11 items-center justify-center gap-2 border border-exo-cream/30 px-3 py-2 font-display text-xs uppercase tracking-wider"><Download className="size-5" /><span>Descargar PDF</span></a>
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-lg px-1 text-center text-xs leading-relaxed text-exo-cream/60">En el móvil, desliza desde una esquina para pasar de hoja o usa las flechas. También puedes ampliar y abrir en pantalla completa.</p>
        </div>
      </div>
    </section>
  )
}

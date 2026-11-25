'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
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


type PageTurn = { from: number; to: number; direction: number; previous: string; next: string; nextAspect: number; previousAspect: number }

/**
 * Flexible paper approximation: the turning front is clipped by a curved edge
 * moving from the lower outer corner toward the spine. A narrow reflective
 * underside and moving cast shadow track the fold instead of rotating a rigid
 * rectangular panel. All pixels still come from the original PDF pages.
 */
function CurlingSheet({ turn, onComplete }: { turn: PageTurn; onComplete: () => void }) {
  const progress = useMotionValue(0)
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

  const pathFor = (p: number, kind: 'front' | 'back' | 'shadow') => {
    const samples = Array.from({ length: 21 }, (_, i) => i / 20)
    const band = (0.04 + 0.16 * Math.sin(Math.PI * p)) * Math.min(1, p * 8, (1 - p) * 8)
    const edge = (y: number) => mirror(fold(p, y))
    const outer = (y: number) => mirror(clamp(fold(p, y) + band))
    const innerShadow = (y: number) => mirror(clamp(fold(p, y) - band * 0.7))
    const pct = (x: number) => (x * 100).toFixed(2) + '%'
    const line = (fn: (y: number) => number, reverse = false) =>
      (reverse ? [...samples].reverse() : samples).map((y) => `${pct(fn(y))} ${pct(y)}`)
    if (kind === 'front') {
      const fixed = forward ? '0%' : '100%'
      return `polygon(${fixed} 0%, ${line(edge).join(', ')}, ${fixed} 100%)`
    }
    const first = kind === 'back' ? edge : innerShadow
    const second = kind === 'back' ? outer : outer
    return `polygon(${line(first).join(', ')}, ${line(second, true).join(', ')})`
  }

  const frontClip = useTransform(progress, (p) => pathFor(p, 'front'))
  const backClip = useTransform(progress, (p) => pathFor(p, 'back'))
  const shadowClip = useTransform(progress, (p) => pathFor(p, 'shadow'))
  const foldShine = useTransform(progress, [0, 0.23, 0.52, 0.78, 1], [0, 0.42, 0.8, 0.38, 0])
  const castShadow = useTransform(progress, [0, 0.45, 0.85, 1], [0, 0.65, 0.38, 0])

  useEffect(() => {
    const controls = animate(progress, 1, {
      duration: 1.35,
      ease: [0.35, 0, 0.18, 1],
      onComplete,
    })
    return () => controls.stop()
  }, [onComplete, progress])

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `url("${turn.next}")`, backgroundSize: Math.abs(turn.nextAspect - turn.previousAspect) > 0.1 ? 'contain' : '100% 100%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: shadowClip,
          opacity: castShadow,
          background: forward
            ? 'linear-gradient(90deg, transparent, rgba(1,12,23,0.7) 55%, rgba(1,12,23,0.08))'
            : 'linear-gradient(270deg, transparent, rgba(1,12,23,0.7) 55%, rgba(1,12,23,0.08))',
          filter: 'blur(10px)',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: frontClip,
          backgroundImage: `url("${turn.previous}")`,
          backgroundSize: '100% 100%',
          filter: 'drop-shadow(2px 1px 4px rgba(0,0,0,0.2))',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: backClip,
          backgroundImage: `linear-gradient(${forward ? '102deg' : '258deg'}, rgba(30,28,24,0.32), rgba(247,244,228,0.88) 34%, rgba(255,255,250,0.97) 52%, rgba(95,83,69,0.26) 92%), url("${turn.previous}")`,
          backgroundSize: '100% 100%',
          boxShadow: 'inset 0 0 12px rgba(38,32,23,0.22)',
        }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          clipPath: backClip,
          opacity: foldShine,
          background: forward
            ? 'linear-gradient(110deg, transparent 3%, rgba(255,255,250,0.94) 42%, rgba(249,242,214,0.25) 68%, transparent)'
            : 'linear-gradient(250deg, transparent 3%, rgba(255,255,250,0.94) 42%, rgba(249,242,214,0.25) 68%, transparent)',
          mixBlendMode: 'screen',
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
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const pointerStartX = useRef<number | null>(null)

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
        if (!cancelled) setDocument(pdf)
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
    const viewport = page.getViewport({ scale: 1600 / original.width })
    const canvas = window.document.createElement('canvas')
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is unavailable')
    await page.render({ canvasContext: context, viewport }).promise
    const result = { src: canvas.toDataURL('image/jpeg', 0.89), aspect: original.width / original.height }
    pageCache.current.set(number, result)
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
      setTurn({ from: pageNumber, to, direction: delta, previous: image, next: next.src, nextAspect: next.aspect, previousAspect: pageAspect })
    } catch {
      busyRef.current = false
    }
  }, [document, image, pageNumber, pageAspect, renderPage])

  const completeTurn = useCallback(() => {
    if (!turn) return
    setPageNumber(turn.to)
    setImage(turn.next)
    setPageAspect(turn.nextAspect)
    setTurn(null)
    busyRef.current = false
  }, [turn])

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(window.document.fullscreenElement === frameRef.current)
    window.document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => window.document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!fullscreen) return
      if (event.key === 'ArrowRight') void go(1)
      if (event.key === 'ArrowLeft') void go(-1)
      if (event.key === 'Escape') setZoom(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullscreen, go])

  // Preserve the currently published magazine while the original PDF has not been uploaded.
  if (unavailable) return <MagazineReader issue={issue} />

  const onPagePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartX.current
    pointerStartX.current = null
    if (start === null) return
    const distance = event.clientX - start
    if (distance < -65) void go(1)
    else if (distance > 65) void go(-1)
  }

  return (
    <section id="revista" aria-labelledby="revista-title" className="relative overflow-hidden bg-exo-blue py-24 md:py-32">
      <div aria-hidden="true" className="exo-texture absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="revista-title">
          <SectionHeading
            eyebrow={`${issue.number} — ${issue.country}`}
            title="La revista"
            description="Lee la edición completa de EXO. Pasa las hojas deslizando, con las flechas o desde el modo pantalla completa."
          />
        </div>
        <div ref={frameRef} className="mt-14 overflow-hidden border border-exo-cream/15 bg-exo-deep p-3 sm:p-6 [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center">
          <div className={cn('relative flex min-h-[340px] items-center justify-center overflow-auto', fullscreen ? 'flex-1' : 'h-[min(75vh,720px)]')}>
            <div
              className="relative flex h-full w-full cursor-default items-center justify-center touch-pan-y"
              onPointerDown={(event) => { pointerStartX.current = event.clientX }}
              onPointerUp={onPagePointerUp}
              onPointerCancel={() => { pointerStartX.current = null }}
              style={{ perspective: 1800 }}
            >
              {image ? (
                <div
                  className={cn('relative h-full max-w-full select-none shadow-2xl', zoom && 'scale-125')}
                  style={{ aspectRatio: pageAspect, transformStyle: 'preserve-3d' }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage: `url("${image}")`,
                      backgroundSize: '100% 100%',
                    }}
                    role="img"
                    aria-label={pageNumber === 1 && !turn ? 'Portada de EXO' : `Pliego ${turn?.to ?? pageNumber} de la revista EXO`}
                  />
                  {turn ? (
                    <CurlingSheet key={`${turn.from}-${turn.to}`} turn={turn} onComplete={completeTurn} />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: 'linear-gradient(127deg, rgba(255,255,255,0.17) 0%, transparent 23%, transparent 69%, rgba(243,234,207,0.07) 87%, rgba(10,24,31,0.14) 100%)',
                      mixBlendMode: 'soft-light',
                    }}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/15 shadow-[0_0_12px_2px_rgba(0,0,0,0.12)]" />
                </div>
              ) : (
                <p role="status" className="font-display text-sm uppercase tracking-widest text-exo-cream/70">Cargando revista…</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-exo-cream">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Página anterior" disabled={pageNumber === 1 || !document} onClick={() => void go(-1)} className="border border-exo-cream/30 p-3 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
              <span aria-live="polite" className="font-display text-xs uppercase tracking-widest">Pliego {pageNumber} / {document?.numPages ?? 25}</span>
              <button type="button" aria-label="Página siguiente" disabled={!document || pageNumber === document.numPages} onClick={() => void go(1)} className="border border-exo-cream/30 p-3 disabled:opacity-30"><ChevronRight className="size-5" /></button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={zoom ? 'Reducir' : 'Ampliar'} onClick={() => setZoom((value) => !value)} className="border border-exo-cream/30 p-3">{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</button>
              <button type="button" aria-label={fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={() => { if (fullscreen) void window.document.exitFullscreen(); else void frameRef.current?.requestFullscreen() }} className="border border-exo-cream/30 p-3">{fullscreen ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}</button>
              <a href={PDF_URL} download="Revista EXO.pdf" className="inline-flex items-center gap-2 border border-exo-cream/30 p-3 font-display text-xs uppercase tracking-wider"><Download className="size-5" /><span className="hidden sm:inline">Descargar PDF</span></a>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-exo-cream/50">Portada y contraportada individuales · El interior conserva los pliegos originales del PDF.</p>
        </div>
      </div>
    </section>
  )
}

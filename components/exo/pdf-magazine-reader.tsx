'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'motion/react'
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
 * Every PDF sheet is one original InDesign export page:
 * 1 = front cover; 2–24 = already assembled two-page spreads; 25 = back cover.
 * Do not pair adjacent PDF pages: that would show four printed pages at a time.
 */
export function PdfMagazineReader({ issue }: { issue: MagazineIssue }) {
  const [document, setDocument] = useState<PdfDocument | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [pageNumber, setPageNumber] = useState(1)
  const [direction, setDirection] = useState(1)
  const [image, setImage] = useState<string | null>(null)
  const [pageAspect, setPageAspect] = useState(612 / 792)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let script: HTMLScriptElement | null = null

    async function load() {
      try {
        const response = await fetch(PDF_URL, { method: 'HEAD' })
        if (!response.ok) throw new Error('The magazine PDF is not yet in /public')
        if (!window.pdfjsLib) {
          await new Promise<void>((resolve, reject) => {
            script = window.document.createElement('script')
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
      // Keep the shared PDF.js script loaded for later re-mounts.
      if (script) script.onerror = null
    }
  }, [])

  useEffect(() => {
    if (!document) return
    let cancelled = false
    setImage(null)
    void (async () => {
      try {
        const page = await document.getPage(pageNumber)
        const original = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: 1600 / original.width })
        const canvas = window.document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const context = canvas.getContext('2d')
        if (!context) return
        await page.render({ canvasContext: context, viewport }).promise
        if (!cancelled) {
          setPageAspect(original.width / original.height)
          setImage(canvas.toDataURL('image/jpeg', 0.89))
        }
      } catch {
        if (!cancelled) setImage(null)
      }
    })()
    return () => { cancelled = true }
  }, [document, pageNumber])

  const go = useCallback((delta: number) => {
    if (!document) return
    setDirection(delta)
    setPageNumber((current) => Math.max(1, Math.min(document.numPages, current + delta)))
  }, [document])

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(window.document.fullscreenElement === frameRef.current)
    window.document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => window.document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!fullscreen) return
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
      if (event.key === 'Escape') setZoom(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullscreen, go])

  // Preserve the currently published magazine while the original PDF has not been uploaded.
  if (unavailable) return <MagazineReader issue={issue} />

  const onSwipe = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -65) go(1)
    if (info.offset.x > 65) go(-1)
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
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={pageNumber}
                custom={direction}
                initial={{ opacity: 0, rotateY: direction > 0 ? -17 : 17, x: direction > 0 ? 50 : -50 }}
                animate={{ opacity: 1, rotateY: 0, x: 0 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 17 : -17, x: direction > 0 ? -50 : 50 }}
                transition={{ duration: 0.45 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={onSwipe}
                className="flex h-full w-full items-center justify-center"
                style={{ perspective: 1600 }}
              >
                {image ? (
                  // These images are rendered from the PDF locally in the browser, not external assets.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt={pageNumber === 1 ? 'Portada de la revista EXO' : pageNumber === document?.numPages ? 'Contraportada de EXO' : `Pliego ${pageNumber} de EXO`}
                    draggable={false}
                    className={cn('block h-auto max-h-full object-contain shadow-2xl select-none', zoom ? 'min-w-[125%] max-w-none sm:min-w-[110%]' : 'max-w-full')}
                    style={{ aspectRatio: pageAspect }}
                  />
                ) : (
                  <p role="status" className="font-display text-sm uppercase tracking-widest text-exo-cream/70">Cargando pliego…</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-exo-cream">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Página anterior" disabled={pageNumber === 1 || !document} onClick={() => go(-1)} className="border border-exo-cream/30 p-3 disabled:opacity-30"><ChevronLeft className="size-5" /></button>
              <span aria-live="polite" className="font-display text-xs uppercase tracking-widest">Pliego {pageNumber} / {document?.numPages ?? 25}</span>
              <button type="button" aria-label="Página siguiente" disabled={!document || pageNumber === document.numPages} onClick={() => go(1)} className="border border-exo-cream/30 p-3 disabled:opacity-30"><ChevronRight className="size-5" /></button>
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

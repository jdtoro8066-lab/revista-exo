'use client'

import Image from 'next/image'
import { useCallback, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, type PanInfo } from 'motion/react'
import { ChevronLeft, ChevronRight, Download, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { MagazineIssue, MagazinePage } from '@/lib/content'
import { useDialogKeys, useMediaQuery } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SectionHeading } from './ornaments'

function buildSpreads(pages: MagazinePage[], double: boolean): number[][] {
  if (!double) return pages.map((_, i) => [i])
  const spreads: number[][] = [[0]]
  for (let i = 1; i < pages.length; i += 2) {
    spreads.push(i + 1 < pages.length ? [i, i + 1] : [i])
  }
  return spreads
}

const flipVariants = {
  enter: (dir: number) => ({ opacity: 0, rotateY: dir > 0 ? 35 : -35, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, rotateY: 0, x: 0 },
  exit: (dir: number) => ({ opacity: 0, rotateY: dir > 0 ? -35 : 35, x: dir > 0 ? -60 : 60 }),
}

function Spread({ issue, indices, priority }: { issue: MagazineIssue; indices: number[]; priority?: boolean }) {
  return (
    <div className={cn('flex h-full w-full items-center justify-center', indices.length === 2 && 'gap-0')}>
      {indices.map((idx, n) => {
        const page = issue.pages[idx]
        return (
          <div
            key={idx}
            className={cn(
              'relative h-full',
              indices.length === 2 && n === 0 && 'shadow-[inset_-24px_0_30px_-20px_rgba(0,0,0,0.5)]',
            )}
            style={{ aspectRatio: '832 / 1076' }}
          >
            <Image
              src={page.src}
              alt={page.alt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
              draggable={false}
            />
            {indices.length === 2 ? (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-y-0 w-8',
                  n === 0 ? 'right-0 bg-gradient-to-l from-black/35 to-transparent' : 'left-0 bg-gradient-to-r from-black/30 to-transparent',
                )}
              />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export function MagazineReader({ issue }: { issue: MagazineIssue }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const spreads = useMemo(() => buildSpreads(issue.pages, isDesktop), [issue.pages, isDesktop])
  const [[spreadIndex, direction], setSpread] = useState<[number, number]>([0, 0])
  const [reading, setReading] = useState(false)
  const [zoom, setZoom] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  const safeIndex = Math.min(spreadIndex, spreads.length - 1)
  const current = spreads[safeIndex]

  const go = useCallback(
    (delta: number) => {
      setSpread(([i]) => {
        const next = Math.max(0, Math.min(spreads.length - 1, Math.min(i, spreads.length - 1) + delta))
        return [next, delta]
      })
      setZoom(false)
    },
    [spreads.length],
  )

  const jumpToPage = (pageIdx: number) => {
    const target = spreads.findIndex((s) => s.includes(pageIdx))
    setSpread(([i]) => [target, target >= i ? 1 : -1])
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1)
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
  }

  useDialogKeys(reading, { onClose: () => setReading(false), onPrev: () => go(-1), onNext: () => go(1) })

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['end end', 'end start'] })
  const exitScale = useTransform(scrollYProgress, [0, 1], [1, 0.88])
  const exitOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.3])

  const pageLabel =
    current.length === 2 ? `${current[0] + 1}–${current[1] + 1}` : `${current[0] + 1}`

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={safeIndex === 0}
          className="flex size-12 items-center justify-center border border-exo-cream/25 text-exo-cream transition-colors hover:border-exo-red hover:bg-exo-red disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          <span className="sr-only">Página anterior</span>
        </button>
        <p className="min-w-28 text-center font-display text-sm uppercase tracking-[0.2em] text-exo-cream" aria-live="polite">
          <span className="text-exo-red">{pageLabel}</span>
          <span className="text-exo-cream/40"> / {issue.pages.length}</span>
        </p>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={safeIndex === spreads.length - 1}
          className="flex size-12 items-center justify-center border border-exo-cream/25 text-exo-cream transition-colors hover:border-exo-red hover:bg-exo-red disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
          <span className="sr-only">Página siguiente</span>
        </button>
      </div>
      <div className="flex items-center gap-2">
        {issue.pdfUrl ? (
          <a
            href={issue.pdfUrl}
            download
            className="inline-flex h-12 items-center gap-2 border border-exo-cream/25 px-4 font-display text-xs uppercase tracking-[0.2em] text-exo-cream transition-colors hover:border-exo-cream"
          >
            <Download className="size-4" aria-hidden="true" />
            Descargar PDF
          </a>
        ) : null}
        {!reading ? (
          <button
            type="button"
            onClick={() => setReading(true)}
            className="inline-flex h-12 items-center gap-2 bg-exo-cream px-5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-exo-deep transition-colors hover:bg-exo-red hover:text-exo-cream"
          >
            <Maximize2 className="size-4" aria-hidden="true" />
            Modo lectura
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            className="inline-flex h-12 items-center gap-2 border border-exo-cream/25 px-4 font-display text-xs uppercase tracking-[0.2em] text-exo-cream hover:border-exo-cream"
          >
            {zoom ? <ZoomOut className="size-4" aria-hidden="true" /> : <ZoomIn className="size-4" aria-hidden="true" />}
            {zoom ? 'Reducir' : 'Ampliar'}
          </button>
        )}
      </div>
    </div>
  )

  const stage = (heightClass: string, priority = false) => (
    <div className={cn('relative w-full touch-pan-y', heightClass)} style={{ perspective: 2000 }}>
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={current.join('-') + (isDesktop ? 'd' : 'm')}
          custom={direction}
          variants={flipVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={onDragEnd}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <Spread issue={issue} indices={current} priority={priority} />
        </motion.div>
      </AnimatePresence>
    </div>
  )

  return (
    <section ref={sectionRef} id="revista" aria-labelledby="revista-title" className="relative overflow-hidden bg-exo-blue py-24 md:py-32">
      <div aria-hidden="true" className="exo-texture absolute inset-0 opacity-70" />
      <motion.div style={{ scale: exitScale, opacity: exitOpacity }} className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div id="revista-title">
            <SectionHeading
              eyebrow={`${issue.number} — ${issue.country}`}
              title="La revista"
              description="Hojea la edición completa. Arrastra o desliza para pasar las páginas, usa las flechas del teclado o abre el modo lectura."
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 flex flex-col gap-8"
          role="region"
          aria-roledescription="visor de revista"
          aria-label={`EXO ${issue.number}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          {stage('h-[min(75vh,46rem)] md:h-[min(78vh,52rem)]')}
          {controls}
          <ol className="flex gap-3 overflow-x-auto pb-2" aria-label="Miniaturas de páginas">
            {issue.pages.map((page, i) => (
              <li key={page.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => jumpToPage(i)}
                  aria-current={current.includes(i) ? 'page' : undefined}
                  className={cn(
                    'relative block h-24 overflow-hidden border-2 transition-[border-color,opacity]',
                    current.includes(i) ? 'border-exo-red' : 'border-transparent opacity-50 hover:opacity-100',
                  )}
                  style={{ aspectRatio: '832 / 1076' }}
                >
                  <Image src={page.src} alt="" fill sizes="80px" className="object-cover" />
                  <span className="sr-only">Ir a la página {i + 1}</span>
                </button>
              </li>
            ))}
          </ol>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {reading ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Modo lectura"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-exo-deep/97 backdrop-blur"
          >
            <div className="flex items-center justify-between px-5 py-4 md:px-8">
              <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-cream/70">
                EXO {issue.number} — {issue.country}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setReading(false)}
                className="flex size-11 items-center justify-center border border-exo-cream/25 text-exo-cream hover:bg-exo-red"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">Cerrar modo lectura</span>
              </button>
            </div>
            <div className={cn('flex-1 px-4 md:px-8', zoom ? 'overflow-auto' : 'overflow-hidden')}>
              <div className={cn('mx-auto transition-[height] duration-500', zoom ? 'h-[180vh]' : 'h-full')}>
                {stage('h-full', true)}
              </div>
            </div>
            <div className="mx-auto w-full max-w-7xl px-5 py-5 md:px-8">{controls}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Illustration } from '@/lib/content'
import { useDialogKeys } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { CornerKnot, SectionHeading } from './ornaments'

const layout = [
  'md:col-span-8 md:row-span-2',
  'md:col-span-4 md:row-span-3',
  'md:col-span-4 md:row-span-2',
  'md:col-span-4 md:row-span-2 md:mt-16',
  'md:col-span-4 md:row-span-3 md:-mt-24',
]

function GalleryItem({ item, index, onOpen }: { item: Illustration; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [index % 2 === 0 ? 30 : 60, index % 2 === 0 ? -30 : -60])

  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, y: 80, scale: index === 0 ? 1.08 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 1.1, delay: (index % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={cn('group', layout[index % layout.length])}
    >
      <button type="button" onClick={onOpen} className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-red">
        <div className="relative overflow-hidden bg-exo-blue" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
          <motion.div layoutId={`ill-${item.id}`} className="absolute inset-0">
            <Image
              src={item.src}
              alt={item.title}
              fill
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.04]"
            />
          </motion.div>
          <span aria-hidden="true" className="absolute left-4 top-4 size-3 rotate-45 bg-exo-red opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>
        <motion.div style={{ y }} className="mt-5 flex items-baseline justify-between gap-4">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-red">{String(index + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 font-display text-xl font-semibold uppercase tracking-wide text-exo-cream md:text-2xl">{item.title}</h3>
          </div>
          <p className="shrink-0 text-sm text-exo-cream/50">{item.year}</p>
        </motion.div>
      </button>
    </motion.li>
  )
}

export function IllustrationsGallery({ items }: { items: Illustration[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const open = openIndex !== null
  const current = open ? items[openIndex] : null
  const step = (d: number) => setOpenIndex((i) => (i === null ? i : (i + d + items.length) % items.length))

  useDialogKeys(open, { onClose: () => setOpenIndex(null), onPrev: () => step(-1), onNext: () => step(1) })

  return (
    <section id="ilustraciones" aria-labelledby="ilustraciones-title" className="relative overflow-hidden bg-exo-deep py-24 md:py-36">
      <div aria-hidden="true" className="exo-dots absolute inset-0 opacity-40" />
      <motion.div
        aria-hidden="true"
        className="absolute -right-20 top-24 w-64 opacity-10"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
      >
        <CornerKnot />
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="ilustraciones-title">
          <SectionHeading
            eyebrow="Galería"
            title="Ilustraciones"
            description="Criaturas, héroes y paisajes del relato eslavo. Cada obra se presenta en su proporción original."
          />
        </div>

        <ul className="mt-16 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-20">
          {items.map((item, i) => (
            <GalleryItem key={item.id} item={item} index={i} onOpen={() => setOpenIndex(i)} />
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {current ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-exo-deep/97 backdrop-blur lg:flex-row"
          >
            <div className="relative flex flex-1 items-center justify-center p-4 pt-16 md:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="relative h-full max-h-[80vh] w-full"
                >
                  <Image src={current.src} alt={current.title} fill sizes="80vw" className="object-contain" priority />
                </motion.div>
              </AnimatePresence>
            </div>

            <aside className="flex w-full flex-col gap-6 border-t border-exo-cream/10 p-6 md:p-10 lg:w-[26rem] lg:border-l lg:border-t-0 lg:pt-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col gap-5"
                >
                  <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-red">
                    {String((openIndex ?? 0) + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </p>
                  <h3 className="font-display text-3xl font-semibold uppercase leading-tight text-exo-cream">{current.title}</h3>
                  <p className="text-pretty leading-relaxed text-exo-cream/75">{current.description}</p>
                  <dl className="grid grid-cols-2 gap-4 border-t border-exo-cream/10 pt-5 text-sm">
                    <div>
                      <dt className="font-display text-[0.65rem] uppercase tracking-[0.25em] text-exo-cream/45">Técnica</dt>
                      <dd className="mt-1 text-exo-cream">{current.technique}</dd>
                    </div>
                    <div>
                      <dt className="font-display text-[0.65rem] uppercase tracking-[0.25em] text-exo-cream/45">Año</dt>
                      <dd className="mt-1 text-exo-cream">{current.year}</dd>
                    </div>
                  </dl>
                </motion.div>
              </AnimatePresence>
              <div className="mt-auto flex gap-2">
                <button type="button" onClick={() => step(-1)} className="flex size-12 items-center justify-center border border-exo-cream/25 text-exo-cream hover:bg-exo-red">
                  <ChevronLeft className="size-5" aria-hidden="true" />
                  <span className="sr-only">Obra anterior</span>
                </button>
                <button type="button" onClick={() => step(1)} className="flex size-12 items-center justify-center border border-exo-cream/25 text-exo-cream hover:bg-exo-red">
                  <ChevronRight className="size-5" aria-hidden="true" />
                  <span className="sr-only">Obra siguiente</span>
                </button>
              </div>
            </aside>

            <button
              type="button"
              autoFocus
              onClick={() => setOpenIndex(null)}
              className="absolute right-4 top-4 flex size-11 items-center justify-center border border-exo-cream/25 text-exo-cream hover:bg-exo-red"
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Cerrar visor</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

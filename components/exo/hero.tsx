'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { currentIssue } from '@/lib/content'
import { CornerKnot, DiamondRule } from './ornaments'

const ease = [0.22, 1, 0.36, 1] as const

export function ExoLogo({ className }: { className?: string }) {
  // Logotype keyed out of the original cover so the hand-drawn letterforms are preserved.
  return (
    <div className={className}>
      <Image src="/exo/logo-exo.png" alt="EXO" width={526} height={181} priority className="h-auto w-full" />
    </div>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const coverY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section ref={ref} id="inicio" aria-label="Inicio" className="relative isolate min-h-svh overflow-hidden bg-exo-deep">
      <motion.div
        aria-hidden="true"
        className="exo-texture absolute inset-0 -z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6 }}
      />
      <div aria-hidden="true" className="exo-dots absolute inset-0 -z-10 opacity-60" />

      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 0.2, x: 0 }}
        transition={{ duration: 1.4, delay: 0.3, ease }}
        className="absolute -left-20 bottom-16 -z-10 w-36 md:w-52"
      >
        <CornerKnot />
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 0.25, x: 0 }}
        transition={{ duration: 1.4, delay: 0.4, ease }}
        className="absolute -right-16 bottom-10 -z-10 hidden w-56 md:block"
      >
        <CornerKnot />
      </motion.div>

      <div className="mx-auto grid min-h-svh max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-28 md:px-8 lg:grid-cols-12 lg:gap-6 lg:pb-10">
        <motion.div style={{ y: textY, opacity: fade }} className="flex flex-col gap-7 lg:col-span-6 xl:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5 }}
            className="flex items-center gap-4 font-display text-xs font-medium uppercase tracking-[0.35em] text-exo-cream/80"
          >
            <span>{currentIssue.number}</span>
            <span aria-hidden="true" className="h-px w-10 bg-exo-cream/40" />
            <span>{currentIssue.country}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.4, delay: 0.9, ease }}
          >
            <h1 className="sr-only">EXO — Donde habitan los relatos antiguos</h1>
            <motion.div
              className="w-full max-w-md -ml-4"
              initial={{ filter: 'brightness(1) saturate(1) drop-shadow(0 0 0px rgba(255,53,40,0))' }}
              animate={reducedMotion ? undefined : {
                filter: [
                  'brightness(1) saturate(1) drop-shadow(0 0 0px rgba(255,53,40,0))',
                  'brightness(1.13) saturate(1.17) drop-shadow(0 0 11px rgba(255,53,40,0.38))',
                  'brightness(1.24) saturate(1.3) drop-shadow(0 0 20px rgba(255,53,40,0.63))',
                  'brightness(1.08) saturate(1.08) drop-shadow(0 0 8px rgba(255,53,40,0.22))',
                  'brightness(1) saturate(1) drop-shadow(0 0 0px rgba(255,53,40,0))',
                ],
              }}
              transition={{
                delay: 2.35,
                duration: 2.5,
                times: [0, 0.23, 0.46, 0.74, 1],
                ease: 'easeInOut',
                repeat: 0,
              }}
            >
              <ExoLogo className="w-full" />
            </motion.div>
          </motion.div>

          <div className="max-w-md">
            <DiamondRule delay={0.4} />
          </div>

          <motion.p
            aria-hidden="true"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.7, ease }}
            className="text-balance font-display text-2xl font-medium uppercase leading-tight tracking-[0.12em] text-exo-cream md:text-3xl"
          >
            Donde habitan los relatos antiguos
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.9, ease }}
            className="max-w-md text-pretty text-lg leading-relaxed text-exo-cream/70"
          >
            Revista de cultura, arte y relatos tradicionales. Una edición dedicada a Rusia: el ornamento de Bilibin, la
            estructura de Propp y las marionetas de Trnka.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.3, ease }}
          >
            <a
              href="#revista"
              className="group inline-flex items-center gap-4 bg-exo-red px-7 py-4 font-display text-sm font-semibold uppercase tracking-[0.25em] text-exo-cream transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgba(255,53,40,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-cream"
            >
              Explorar la revista
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-1" aria-hidden="true" />
            </a>
            <a
              href="#descargar-app"
              className="mt-4 inline-flex items-center gap-2 border-b border-exo-cream/50 pb-1 font-display text-xs font-semibold uppercase tracking-[0.15em] text-exo-cream transition-colors hover:border-exo-red hover:text-exo-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-exo-cream"
            >
              Descargar EXO — Rusia AR
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: coverY }}
          className="relative flex justify-center lg:col-span-6 lg:col-start-7 xl:col-span-6 xl:col-start-7"
        >
          <motion.div
            initial={{ opacity: 0, y: 120, rotateX: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            transition={{ duration: 1.6, delay: 1.1, ease }}
            style={{ transformPerspective: 1400 }}
            className="relative w-full max-w-[30rem]"
          >
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rotate-3 border border-exo-cream/15"
            />
            <div aria-hidden="true" className="absolute -right-4 -top-4 -z-10 size-24 rotate-45 bg-exo-red/90 md:-right-8" />
            <Image
              src={currentIssue.pages[0].src}
              alt={currentIssue.pages[0].alt}
              width={currentIssue.pages[0].width}
              height={currentIssue.pages[0].height}
              priority
              sizes="(min-width: 1024px) 30rem, 90vw"
              className="h-auto w-full shadow-[0_50px_80px_-30px_rgba(0,0,0,0.75)]"
            />
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#revista"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.8 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-display text-[0.65rem] uppercase tracking-[0.35em] text-exo-cream/50 lg:flex"
      >
        Desplazar
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="block h-8 w-px bg-exo-cream/40"
        />
      </motion.a>
    </section>
  )
}

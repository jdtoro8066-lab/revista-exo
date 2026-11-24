'use client'

import { motion } from 'motion/react'
import { cn } from '@/lib/utils'

export function CornerKnot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className={cn('text-exo-cream', className)} fill="none">
      <g transform="rotate(45 80 80)" stroke="currentColor" strokeWidth="9">
        <rect x="56" y="56" width="48" height="48" />
        <rect x="32" y="32" width="96" height="96" />
        <path d="M80 8v40M80 112v40M8 80h40M112 80h40" />
        <path d="M32 56H8M128 104h24M56 128v24M104 32V8" />
      </g>
      <rect x="72" y="72" width="16" height="16" transform="rotate(45 80 80)" fill="currentColor" />
    </svg>
  )
}

export function DiamondRule({ className, delay = 0, animate = true }: { className?: string; delay?: number; animate?: boolean }) {
  const transition = { duration: 1.4, delay, ease: [0.65, 0, 0.35, 1] as const }
  return (
    <svg viewBox="0 0 400 16" aria-hidden="true" className={cn('h-4 w-full', className)} preserveAspectRatio="none">
      <motion.path
        d="M190 8H0"
        stroke="#F5E9C9"
        strokeWidth="2"
        initial={animate ? { pathLength: 0 } : false}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={transition}
      />
      <motion.path
        d="M210 8H400"
        stroke="#F5E9C9"
        strokeWidth="2"
        initial={animate ? { pathLength: 0 } : false}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={transition}
      />
      <motion.rect
        x="194"
        y="2"
        width="12"
        height="12"
        transform="rotate(45 200 8)"
        fill="#FF3528"
        initial={animate ? { scale: 0, opacity: 0 } : false}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: delay + 0.9 }}
        style={{ transformOrigin: '200px 8px' }}
      />
    </svg>
  )
}

export function StepBorder({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 24" aria-hidden="true" className={cn('h-6 text-exo-red', className)} fill="currentColor">
      {Array.from({ length: 10 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 24} 0)`}>
          <rect x="8" y="8" width="8" height="8" transform="rotate(45 12 12)" />
          <rect x="0" y="20" width="24" height="2" opacity="0.5" />
        </g>
      ))}
    </svg>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={cn('flex max-w-3xl flex-col gap-5', align === 'center' && 'mx-auto items-center text-center')}>
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7 }}
        className="flex items-center gap-3 font-display text-xs font-medium uppercase tracking-[0.35em] text-exo-red"
      >
        <span aria-hidden="true" className="inline-block size-2 rotate-45 bg-exo-red" />
        {eyebrow}
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="text-balance font-display text-4xl font-semibold uppercase leading-[0.95] tracking-tight text-exo-cream md:text-6xl"
      >
        {title}
      </motion.h2>
      {description ? (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="max-w-xl text-pretty text-lg leading-relaxed text-exo-cream/75"
        >
          {description}
        </motion.p>
      ) : null}
    </div>
  )
}

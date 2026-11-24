'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '@/lib/content'
import { SectionHeading } from './ornaments'

export function Projects({ items }: { items: Project[] }) {
  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="relative bg-exo-deep py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div id="proyectos-title">
          <SectionHeading eyebrow="Archivo" title="Proyectos" description="Ediciones, identidades y series que dan forma al universo EXO." />
        </div>

        <ul className="mt-16 flex flex-col border-t border-exo-cream/15">
          {items.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group grid grid-cols-1 items-center gap-6 border-b border-exo-cream/15 py-8 md:grid-cols-12 md:py-10"
            >
              <span className="font-display text-5xl font-semibold text-exo-cream/15 transition-colors duration-500 group-hover:text-exo-red md:col-span-1">
                {p.index}
              </span>
              <div className="md:col-span-5">
                <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-red">{p.discipline}</p>
                <h3 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight text-exo-cream md:text-4xl">{p.title}</h3>
              </div>
              <p className="leading-relaxed text-exo-cream/70 md:col-span-3">{p.description}</p>
              <div className="relative aspect-[4/3] overflow-hidden md:col-span-3">
                <Image
                  src={p.image}
                  alt={p.title}
                  fill
                  sizes="(min-width: 768px) 25vw, 100vw"
                  className="object-cover grayscale-[40%] transition-[transform,filter] duration-1000 group-hover:scale-105 group-hover:grayscale-0"
                />
                <span className="absolute right-3 top-3 flex size-9 items-center justify-center bg-exo-red text-exo-cream opacity-0 transition-opacity group-hover:opacity-100">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

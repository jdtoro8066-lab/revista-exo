'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Maximize2, Play } from 'lucide-react'
import type { VideoProject } from '@/lib/content'
import { toggleFullscreen } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SectionHeading } from './ornaments'

function Player({ video, playing, onPlay }: { video: VideoProject; playing: boolean; onPlay: () => void }) {
  if (!playing) {
    return (
      <button type="button" onClick={onPlay} className="group absolute inset-0 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-red">
        <Image src={video.thumbnail} alt="" fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-exo-deep via-exo-deep/30 to-transparent" />
        <span className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-exo-red text-exo-cream transition-transform duration-500 group-hover:scale-110 md:size-24">
          <span aria-hidden="true" className="absolute inset-0 rotate-45 border border-exo-cream/40 transition-transform duration-700 group-hover:rotate-[135deg]" />
          <Play className="size-8 fill-current" aria-hidden="true" />
          <span className="sr-only">Reproducir {video.title}</span>
        </span>
      </button>
    )
  }

  if (video.source.kind === 'youtube') {
    return (
      <iframe
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${video.source.id}?autoplay=1&rel=0`}
        title={video.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    )
  }
  if (video.source.kind === 'vimeo') {
    return (
      <iframe
        className="absolute inset-0 size-full"
        src={`https://player.vimeo.com/video/${video.source.id}?autoplay=1`}
        title={video.title}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    )
  }
  return (
    <video className="absolute inset-0 size-full bg-black object-contain" src={video.source.src} controls autoPlay playsInline poster={video.thumbnail}>
      <track kind="captions" />
    </video>
  )
}

export function Audiovisual({ items }: { items: VideoProject[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id)
  const [playing, setPlaying] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const active = items.find((v) => v.id === activeId) ?? items[0]

  return (
    <section id="audiovisual" aria-labelledby="audiovisual-title" className="relative overflow-hidden bg-exo-deep pb-24 pt-10 md:pb-36">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-exo-deep to-transparent" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="audiovisual-title">
          <SectionHeading
            eyebrow="Movimiento"
            title="Audiovisual"
            description="Cortometrajes, motion graphics y procesos creativos. Ningún video se reproduce con sonido sin tu permiso."
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <div ref={frameRef} className="relative aspect-video overflow-hidden bg-black">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id + String(playing)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0"
                >
                  <Player video={active} playing={playing} onPlay={() => setPlaying(true)} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-6 flex items-start justify-between gap-6">
              <AnimatePresence mode="wait">
                <motion.div key={active.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-red">{active.category}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold uppercase text-exo-cream md:text-3xl">{active.title}</h3>
                  <p className="mt-2 max-w-xl leading-relaxed text-exo-cream/70">{active.description}</p>
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                onClick={() => toggleFullscreen(frameRef.current)}
                className="inline-flex h-11 shrink-0 items-center gap-2 border border-exo-cream/25 px-4 font-display text-xs uppercase tracking-[0.2em] text-exo-cream hover:border-exo-cream"
              >
                <Maximize2 className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Pantalla completa</span>
                <span className="sr-only sm:hidden">Pantalla completa</span>
              </button>
            </div>
          </motion.div>

          <ol className="flex flex-col gap-3 lg:col-span-4" aria-label="Proyectos audiovisuales">
            {items.map((video, i) => {
              const isActive = video.id === active.id
              return (
                <motion.li
                  key={video.id}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.12 }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(video.id)
                      setPlaying(false)
                    }}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'group flex w-full items-center gap-4 border p-3 text-left transition-colors',
                      isActive ? 'border-exo-red bg-exo-blue/40' : 'border-exo-cream/10 hover:border-exo-cream/40',
                    )}
                  >
                    <span className="relative aspect-video w-28 shrink-0 overflow-hidden">
                      <Image src={video.thumbnail} alt="" fill sizes="112px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="font-display text-[0.65rem] uppercase tracking-[0.25em] text-exo-red">{video.category}</span>
                      <span className="truncate font-display text-sm font-semibold uppercase text-exo-cream">{video.title}</span>
                      <span className="text-xs text-exo-cream/50">{video.duration}</span>
                    </span>
                  </button>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useState, type PointerEvent } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { SectionHeading } from './ornaments'

const photos = [
  { src: '/videos/diorama-clips/diorama-zip-02.jpg', title: 'Diorama · Fotografía 01', label: 'Estudio de escena' },
  { src: '/videos/diorama-clips/diorama-zip-03.jpg', title: 'Diorama · Fotografía 02', label: 'Detalle y composición' },
  { src: '/videos/diorama-clips/diorama-zip-04.jpg', title: 'Diorama · Fotografía 03', label: 'Atmósfera y profundidad' },
  { src: '/videos/diorama-clips/diorama-zip-05.jpg', title: 'Diorama · Fotografía 04', label: 'Perspectiva de la escena' },
  { src: '/videos/diorama-clips/diorama-zip-06.jpg', title: 'Diorama · Fotografía 05', label: 'Exploración de volúmenes' },
  { src: '/videos/diorama-clips/diorama-zip-07.jpg', title: 'Diorama · Fotografía 06', label: 'Luces y sombras' },
  { src: '/videos/diorama-clips/diorama-zip-08.jpg', title: 'Diorama · Fotografía 07', label: 'Registro del proyecto' },
  { src: '/videos/diorama-clips/diorama-zip-09.jpg', title: 'Diorama · Fotografía 08', label: 'Otra mirada al diorama' },
  { src: '/videos/figuras-3d.jpg', title: 'Figuras tridimensionales', label: 'Registro visual de las figuras' },
]

export function PhotoGallery() {
  const reduced = useReducedMotion() ?? false
  const [selected, setSelected] = useState<number | null>(null)
  const [point, setPoint] = useState({ x: 0, y: 0 })
  const current = selected === null ? null : photos[selected]
  const navigate = (direction: number) => {
    setSelected(prev => prev === null ? null : (prev + direction + photos.length) % photos.length)
    setPoint({ x: 0, y: 0 })
  }

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || selected === null) return
    const rect = event.currentTarget.getBoundingClientRect()
    setPoint({
      x: Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2)),
      y: Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2)),
    })
  }

  return (
    <section id="fotografias" aria-labelledby="fotografias-title" className="relative overflow-hidden border-y border-[#EAC77C]/20 bg-[#081b31] py-20 text-[#F6ECD3] md:py-28">
      <div className="pointer-events-none absolute inset-0 opacity-[.08]" aria-hidden="true"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '170px 190px' }} />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="fotografias-title">
          <SectionHeading
            eyebrow="Archivo visual · EXO"
            title="Galería fotográfica"
            description="Una colección de fotografías del diorama y sus figuras tridimensionales. Explora diferentes encuadres, detalles y perspectivas antes de entrar a la galería de modelados 3D."
          />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-3 md:gap-5">
          {photos.map((photo, index) => (
            <motion.button
              key={photo.src}
              type="button"
              onClick={() => setSelected(index)}
              initial={reduced ? false : { opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: .12 }}
              transition={{ delay: reduced ? 0 : (index % 3) * .07, duration: .45 }}
              className="group relative aspect-[4/5] overflow-hidden border border-[#EAC77C]/35 bg-[#133d50] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CC7F] sm:aspect-[5/4]"
              aria-label={'Ampliar ' + photo.title}
            >
              <Image src={photo.src} alt={photo.title} fill sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.065]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05182c]/95 via-transparent to-transparent" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-[#f6d79a]/40" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-5">
                <div>
                  <p className="font-display text-[.56rem] uppercase tracking-[.2em] text-[#F1C77E] sm:text-[.65rem]">Fotografía {String(index + 1).padStart(2, '0')}</p>
                  <p className="mt-1 font-display text-xs font-semibold uppercase leading-tight sm:text-base">{photo.title}</p>
                </div>
                <Expand className="size-4 shrink-0 text-[#F3D087]" aria-hidden="true" />
              </div>
            </motion.button>
          ))}
        </div>
        <p className="mt-5 text-center font-display text-[.67rem] uppercase tracking-[.18em] text-[#F6ECD3]/65">
          <Camera className="mr-2 inline size-4" aria-hidden="true" />
          Fotografías originales del archivo de EXO
        </p>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            key="foto-ampliada"
            role="dialog"
            aria-modal="true"
            aria-label={'Fotografía ampliada: ' + current.title}
            className="fixed inset-0 z-[70] flex flex-col bg-[#051528]/98 px-4 pb-6 pt-20 backdrop-blur-md sm:px-9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-4 overflow-hidden">
              <div
                className="relative min-h-0 w-full flex-1 overflow-hidden border border-[#F1CB84]/45 bg-[#0B2C44]"
                onPointerMove={onMove}
                onPointerLeave={() => setPoint({ x: 0, y: 0 })}
                onPointerCancel={() => setPoint({ x: 0, y: 0 })}
                style={{ touchAction: 'pan-y', perspective: '1100px' }}
              >
                {/* Restrained image-depth study: the original photograph is unchanged;
                    the backdrop and foreground move independently rather than
                    covering the image with unrelated fantasy illustrations. */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[10%] scale-110 opacity-35 blur-[18px]"
                  animate={reduced ? undefined : { x: point.x * 13, y: point.y * 8 }}
                  transition={{ type: 'spring', stiffness: 85, damping: 24 }}
                >
                  <Image src={current.src} alt="" fill sizes="100vw" className="object-cover" />
                </motion.div>
                <motion.div
                  className="absolute inset-[3%]"
                  animate={reduced ? undefined : { x: -point.x * 9, y: -point.y * 6 }}
                  transition={{ type: 'spring', stiffness: 85, damping: 24 }}
                >
                  <Image src={current.src} alt={current.title} fill sizes="(min-width: 1024px) 80vw, 100vw" className="object-contain" priority />
                </motion.div>
                <div className="pointer-events-none absolute inset-[11px] border border-[#F0CB81]/40" aria-hidden="true" />
              </div>
              <div className="flex w-full flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-display uppercase tracking-[.16em] text-[#F1C77E]">{current.title}</span>
                <span className="text-[#F6ECD3]/70">{current.label} · {selected! + 1} / {photos.length}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button type="button" onClick={() => navigate(-1)}
                  aria-label="Fotografía anterior"
                  className="flex size-11 items-center justify-center border border-[#F2CB84]/50 hover:bg-[#F2CB84]/20">
                  <ChevronLeft className="size-5" />
                </button>
                <span className="font-display text-xs uppercase tracking-[.16em] text-[#F6ECD3]/70">Explorar fotografías</span>
                <button type="button" onClick={() => navigate(1)}
                  aria-label="Siguiente fotografía"
                  className="flex size-11 items-center justify-center border border-[#F2CB84]/50 hover:bg-[#F2CB84]/20">
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
            <button type="button"
              autoFocus
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 flex size-12 items-center justify-center border border-[#F6ECD3]/40 bg-[#061a30] hover:bg-[#B50755]"
              aria-label="Cerrar fotografía">
              <X className="size-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

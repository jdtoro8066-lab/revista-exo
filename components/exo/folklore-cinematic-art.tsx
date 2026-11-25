'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'
import { IvanCinematicArt } from './ivan-cinematic-art'

const PALETTE: Record<string, string> = {
  'baba-yaga': '#F6ECD3',
  'portada-exo': '#1770AC',
  vasilisa: '#B50755',
  'pajaro-de-fuego': '#FBB728',
  koschei: '#03738C',
  'lobo-gris': '#2D9EC8',
}

export function characterBackground(id: string) {
  return PALETTE[id] ?? '#1770AC'
}

export function FolkloreCinematicArt({
  id,
  src,
  alt = '',
  sizes,
  expanded = false,
}: {
  id: string
  src: string
  alt?: string
  sizes: string
  expanded?: boolean
}) {
  const reduced = useReducedMotion() ?? false
  if (id === 'portada-exo') {
    return <IvanCinematicArt src={src} alt={alt} sizes={sizes} expanded={expanded} />
  }

  // The solid color is applied by the parent card or enlarged viewer.
  // No orbiting icons, decorative circles, particles or additional images.
  return (
    <div className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      <motion.div
        className={expanded ? 'absolute inset-[1%]' : 'absolute -inset-[6%]'}
        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.87, filter: 'blur(4px)' }}
        animate={reduced ? { opacity: 1, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' } : {
          opacity: 1,
          y: [0, -8, 0],
          scale: [1, 1.035, 1],
          rotate: [-1.25, 1.25, -1.25],
          filter: 'blur(0px)',
        }}
        transition={reduced ? { duration: 0 } : {
          opacity: { duration: 1.1 },
          filter: { duration: 1.2 },
          y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" />
      </motion.div>
    </div>
  )
}

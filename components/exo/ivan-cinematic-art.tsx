'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'

type IvanCinematicArtProps = {
  src: string
  alt?: string
  sizes: string
  expanded?: boolean
}

// Only the original illustration moves. No orbiting swords, symbols or particles.
export function IvanCinematicArt({ src, alt = '', sizes, expanded = false }: IvanCinematicArtProps) {
  const reduced = useReducedMotion() ?? false

  return (
    <div className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      <motion.div
        className={expanded ? 'absolute inset-[1%]' : 'absolute -inset-[10%]'}
        initial={reduced ? false : { opacity: 0, scale: 0.86, y: 24, filter: 'brightness(1.6) blur(4px)' }}
        animate={reduced ? { opacity: 1, scale: 1, y: 0, rotate: 0, filter: 'brightness(1) blur(0px)' } : {
          opacity: 1,
          scale: [1, 1.045, 1],
          y: [0, -9, 0],
          rotate: [-1.4, 1.4, -1.4],
          filter: 'brightness(1) blur(0px)',
        }}
        transition={reduced ? { duration: 0 } : {
          opacity: { duration: 1.4 },
          filter: { duration: 1.4 },
          scale: { duration: 6.2, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 6.2, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 6.2, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" />
      </motion.div>
    </div>
  )
}

'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'

type IvanCinematicArtProps = {
  src: string
  alt?: string
  sizes: string
  expanded?: boolean
}

// Decorative gold swords are drawn to echo Iván's golden blade and crossguard.
// They are vector ornaments, not extra characters or alterations to the artwork.
function GoldenSword() {
  return (
    <svg viewBox="0 0 52 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full" aria-hidden="true">
      <path d="M26 5 33 35 29 105 26 116 23 105 19 35 26 5Z" fill="#F6ECD3" stroke="#FBB728" strokeWidth="2.3" strokeLinejoin="round" />
      <path d="M26 12 26 109" stroke="#F25D07" strokeWidth="1.7" opacity="0.75" />
      <path d="M8 116Q15 125 26 114Q37 125 44 116" stroke="#FBB728" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 117 26 148" stroke="#FBB728" strokeWidth="6" strokeLinecap="round" />
      <path d="M21 143 31 143M20 134 32 134" stroke="#F6ECD3" strokeWidth="2" strokeLinecap="round" />
      <circle cx="26" cy="116" r="6" fill="#B50755" stroke="#FBB728" strokeWidth="2.5" />
      <circle cx="26" cy="151" r="5" fill="#FBB728" stroke="#F6ECD3" strokeWidth="1.7" />
    </svg>
  )
}

const blades = [
  { className: 'left-1/2 top-0 -translate-x-1/2 -translate-y-[25%]', rotate: 0, delay: 0 },
  { className: 'right-0 top-1/2 -translate-y-1/2 translate-x-[22%]', rotate: 90, delay: 0.15 },
  { className: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-[25%]', rotate: 180, delay: 0.3 },
  { className: 'left-0 top-1/2 -translate-y-1/2 -translate-x-[22%]', rotate: 270, delay: 0.45 },
]

const sparks = [
  { left: '14%', top: '18%', delay: 0.2, travel: -12 },
  { left: '78%', top: '12%', delay: 0.9, travel: -19 },
  { left: '18%', top: '76%', delay: 1.4, travel: -11 },
  { left: '84%', top: '81%', delay: 2.0, travel: -15 },
  { left: '50%', top: '9%', delay: 2.6, travel: -13 },
  { left: '55%', top: '87%', delay: 3.1, travel: -20 },
]

export function IvanCinematicArt({ src, alt = '', sizes, expanded = false }: IvanCinematicArtProps) {
  const reduced = useReducedMotion() ?? false
  return (
    <div className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      <motion.div
        aria-hidden="true"
        className="absolute inset-[15%] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(251,183,40,0.29) 0%, rgba(251,183,40,0.11) 42%, transparent 72%)',
          filter: 'blur(14px)',
        }}
        initial={reduced ? false : { opacity: 0, scale: 0.65 }}
        animate={reduced ? { opacity: 0.65, scale: 1 } : { opacity: [0.5, 0.88, 0.5], scale: [0.95, 1.08, 0.95] }}
        transition={{ duration: 5.5, ease: 'easeInOut', repeat: reduced ? 0 : Infinity }}
      />

      <motion.div
        aria-hidden="true"
        className="absolute inset-[12%] rounded-full border border-[#FBB728]/45 shadow-[0_0_25px_rgba(251,183,40,0.15)]"
        initial={reduced ? false : { opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : 0.25 }}
      />

      <motion.div
        aria-hidden="true"
        className="absolute inset-[12%]"
        initial={reduced ? false : { opacity: 0, scale: 0.75, rotate: -25 }}
        animate={reduced ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 1, scale: 1, rotate: 360 }}
        transition={reduced ? { duration: 0 } : { opacity: { duration: 1 }, scale: { duration: 1.2 }, rotate: { duration: 48, repeat: Infinity, ease: 'linear' } }}
      >
        {blades.map((blade, index) => (
          <motion.div
            key={index}
            className={'absolute h-[22%] w-[11%] min-w-5 ' + blade.className}
            initial={reduced ? false : { opacity: 0, scale: 0.65 }}
            animate={reduced ? { opacity: 0.8, scale: 1 } : { opacity: [0.65, 1, 0.8], scale: [0.94, 1.06, 0.94] }}
            transition={{ duration: reduced ? 0 : 4.2, delay: blade.delay, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ rotate: blade.rotate, filter: 'drop-shadow(0 0 7px rgba(251,183,40,0.65))' }}
          >
            <GoldenSword />
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className={expanded ? 'absolute inset-[1%] z-10' : 'absolute -inset-[10%] z-10'}
        initial={reduced ? false : { opacity: 0, scale: 0.86, y: 24, filter: 'brightness(1.6) blur(4px)' }}
        animate={reduced ? { opacity: 1, scale: 1, y: 0 } : {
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

      {!reduced && sparks.map((spark, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute z-20 size-1.5 rotate-45 bg-[#FBB728] shadow-[0_0_15px_4px_rgba(251,183,40,0.55)]"
          style={{ left: spark.left, top: spark.top }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1.4, 0], y: [0, spark.travel] }}
          transition={{ duration: 2.7, delay: spark.delay, repeat: Infinity, repeatDelay: 1.2, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

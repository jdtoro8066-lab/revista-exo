'use client'

import Image from 'next/image'
import { useState, type PointerEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Move } from 'lucide-react'

/**
 * Koschéi-only restrained 2.5D illustration study.
 * A softly layered background sits BEHIND the original, undistorted PNG.
 * The rider and horse remain a single original illustration; separating
 * them properly would require individually prepared transparent cutouts.
 */
export function KoscheiIllustrationPortal({ src, alt }: { src: string; alt: string }) {
  const reduced = useReducedMotion() ?? false
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const shift = (amount: number) => reduced ? { x: 0, y: 0 } : {
    x: position.x * amount,
    y: position.y * amount * .65,
  }

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === 'touch' && event.buttons === 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    setPosition({
      x: Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - .5) * 2)),
      y: Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - .5) * 2)),
    })
  }

  const spring = { type: 'spring' as const, stiffness: 95, damping: 26, mass: .7 }

  return (
    <div
      className="relative isolate h-full w-full overflow-hidden bg-[#03738C]"
      onPointerMove={move}
      onPointerLeave={() => setPosition({ x: 0, y: 0 })}
      onPointerCancel={() => setPosition({ x: 0, y: 0 })}
      style={{ touchAction: 'pan-y' }}
      role="group"
      aria-label={'Portal ilustrado de Koschéi: ' + alt}
    >
      {/* Backdrop is constructed behind the original painting, not placed
          over its face, clothing, horse or sword. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[6%] bg-[radial-gradient(ellipse_at_50%_30%,#298a9a_0%,#07516a_48%,#062b48_100%)]"
        animate={shift(6)}
        transition={spring}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[5%] opacity-[.13]"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '180px 202px' }}
        animate={shift(12)}
        transition={spring}
      />

      {/* Soft silhouettes suggest forest depth, without covering the artwork. */}
      <motion.svg
        viewBox="0 0 1000 1100"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        animate={shift(14)}
        transition={spring}
      >
        <path d="M0 1100V310l60 135 32-218 52 190 35-125 60 255 28-83 68 636Z" fill="#06364b" />
        <path d="M1000 1100V290l-60 155-27-215-54 203-37-125-62 262-45-95-85 625Z" fill="#06364b" />
        <path d="M0 1100V670l44 94 31-155 39 128 37-78 74 220 46-81 79 302Z" fill="#062c40" />
        <path d="M1000 1100V685l-45 85-32-150-49 148-31-86-82 190-50-75-84 303Z" fill="#062c40" />
      </motion.svg>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        animate={shift(8)}
        transition={spring}
        style={{
          background: 'radial-gradient(ellipse at 30% 78%, rgba(134,219,213,.35), transparent 44%), radial-gradient(ellipse at 81% 76%, rgba(197,115,177,.22), transparent 44%)',
        }}
      />

      {/* Original Koschéi painting: whole image, original proportions and
          materials; a tiny independent parallax gives it foreground depth. */}
      <motion.div
        className="pointer-events-none absolute inset-[3%] z-10"
        animate={shift(-7)}
        transition={spring}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="object-contain"
          priority
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 border-[5px] border-[#081f38]/60 shadow-[inset_0_0_44px_rgba(3,20,42,.42)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[10px] z-20 border border-[#edca86]/45" />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex justify-center">
        <span className="inline-flex items-center gap-2 bg-[#061e36]/80 px-4 py-2 font-display text-[.64rem] uppercase tracking-[.14em] text-[#f4d493]">
          <Move className="size-3.5" aria-hidden="true" />
          {reduced ? 'Ilustración original en reposo' : 'Mueve el cursor o desliza el dedo para explorar'}
        </span>
      </div>
    </div>
  )
}

'use client'

import { useState, type PointerEvent } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'
import { Compass, Sparkles } from 'lucide-react'

const motes = Array.from({ length: 24 }, (_, i) => ({
  x: 8 + ((i * 37 + 13) % 84),
  y: 9 + ((i * 23 + 17) % 82),
  delay: (i % 8) * .28,
  duration: 2.8 + (i % 5) * .7,
}))

/**
 * Experimental diorama portal for Koschéi alone.
 * The user's original illustration is kept intact and fully visible.
 * Ornamental corridors, forest silhouettes and mist are separate
 * layers that shift at different depths on pointer/touch movement.
 */
export function KoscheiIllustrationPortal({ src, alt }: { src: string; alt: string }) {
  const reduced = useReducedMotion() ?? false
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - .5) * 2
    const y = ((event.clientY - rect.top) / rect.height - .5) * 2
    setTilt({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) })
  }
  const shift = (distance: number) => ({
    x: reduced ? 0 : tilt.x * distance,
    y: reduced ? 0 : tilt.y * distance * .65,
  })
  return (
    <div
      className="relative isolate h-full w-full overflow-hidden border border-[#DDB66A]/55 bg-[#071c35] shadow-[inset_0_0_85px_#040d20,0_0_55px_rgba(231,176,93,.17)]"
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{ touchAction: 'pan-y', perspective: '1100px' }}
      role="img"
      aria-label={alt + '. Efecto experimental de profundidad con un corredor de bosque mágico.'}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#246c7b_0%,#0d3d57_38%,#06162e_83%)]" />
      <motion.div className="pointer-events-none absolute -inset-[12%] opacity-35"
        animate={shift(17)} transition={{ type: 'spring', stiffness: 60, damping: 19 }}
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '170px 192px' }} />

      {/* Staggered arches are distinct planes, making the chamber feel deeper. */}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          animate={shift((3 - i) * 10 + 5)}
          transition={{ type: 'spring', stiffness: 60, damping: 18 }}
          style={{ zIndex: i + 1 }}
        >
          <div
            className="relative h-[96%] w-[88%] rounded-t-[48%] border-2 border-[#F2CB79]/45"
            style={{
              transform: `scale(${.53 + i * .16}) translateZ(${(3 - i) * -48}px)`,
              boxShadow: 'inset 0 0 27px #e8b36c18,0 0 20px #f6cf7b1b',
            }}
          >
            <div className="absolute left-1/2 top-[1%] size-2 -translate-x-1/2 rotate-45 bg-[#F5D18D] shadow-[0_0_14px_4px_#f4ba77]" />
            <div className="absolute inset-[7px] rounded-t-[48%] border border-[#f7d994]/20" />
          </div>
        </motion.div>
      ))}

      {/* Mist: deep layers move slower than the original figure. */}
      <motion.div
        aria-hidden="true" className="pointer-events-none absolute -inset-[8%] z-[6] opacity-60"
        animate={reduced ? undefined : { ...shift(-12), opacity: [.36, .66, .36] }}
        transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 20% 70%,#4db0b666,transparent 45%),radial-gradient(ellipse at 86% 75%,#b759ba55,transparent 36%)' }}
      />

      {/* The original artwork stays complete: no crop and no destructive edits. */}
      <motion.div
        className="pointer-events-none absolute inset-[4%] z-10"
        animate={{ ...shift(-23), scale: reduced ? 1 : 1.025 }}
        transition={{ type: 'spring', stiffness: 62, damping: 19 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <Image src={src} alt="" fill sizes="(min-width:1024px) 65vw, 95vw"
          className="object-contain drop-shadow-[0_22px_26px_rgba(0,0,0,.46)]" priority />
      </motion.div>

      {/* Embroidered dark trees sit in front of the artwork as a separate plane. */}
      <motion.svg
        viewBox="0 0 1000 750"
        className="pointer-events-none absolute -inset-x-[5%] bottom-0 z-[13] h-[65%] w-[110%]"
        preserveAspectRatio="none"
        animate={shift(30)}
        transition={{ type: 'spring', stiffness: 65, damping: 18 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="exo-koschei-tree" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#164453" stopOpacity=".4"/>
            <stop offset="1" stopColor="#051323" stopOpacity=".95"/>
          </linearGradient>
        </defs>
        <path d="M0 750 V90 l60 120 25-170 39 145 30-85 52 170 25-70 33 140 22-60 45 470 Z" fill="url(#exo-koschei-tree)"/>
        <path d="M1000 750 V95 l-54 170-38-192-43 158-33-85-54 180-30-65-38 162-30-53-60 380 Z" fill="url(#exo-koschei-tree)"/>
        <path d="M0 748 Q110 670 222 725 Q480 674 705 716 Q880 670 1000 730 V750 Z" fill="#061727" fillOpacity=".74"/>
        <path d="M25 700 L95 550 L160 700 M825 710 L901 554 L972 700" fill="none" stroke="#dbb574" strokeWidth="2" strokeOpacity=".56"/>
      </motion.svg>

      {!reduced && motes.map((m, i) => (
        <motion.span key={i} aria-hidden="true"
          className="pointer-events-none absolute z-[14] size-1 rounded-full bg-[#F9D992] shadow-[0_0_8px_2px_#e7bd7a]"
          style={{ left: m.x + '%', top: m.y + '%' }}
          animate={{ opacity: [0, .8, 0], y: [13, -25, -55], x: [0, i % 2 ? 8 : -8, 0], scale: [.6, 1.2, .4] }}
          transition={{ duration: m.duration, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <div className="pointer-events-none absolute inset-0 z-[16] border-[9px] border-[#071b32]/65 shadow-[inset_0_0_35px_15px_#06192b]" />
      <div className="pointer-events-none absolute inset-[11px] z-[17] border border-[#dfb76f]/55" />
      <div className="pointer-events-none absolute left-1/2 top-[14px] z-[19] -translate-x-1/2 bg-[#081d35]/85 px-3 py-1 font-display text-[.6rem] uppercase tracking-[.22em] text-[#f5cf8a]">
        <Sparkles className="mr-1 inline size-3" /> El portal de Koschéi
      </div>
      <div className="pointer-events-none absolute inset-x-5 bottom-5 z-[19] flex items-center justify-center gap-2 bg-[#071b32]/85 px-3 py-2 text-center font-display text-[.64rem] uppercase tracking-[.12em] text-[#f5d28d]">
        <Compass className="size-3.5 shrink-0" />
        {reduced ? 'Diorama en reposo' : 'Mueve el cursor o el dedo para descubrir la profundidad'}
      </div>
    </div>
  )
}

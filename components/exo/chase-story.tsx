'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { KoscheiIvanChase } from './audiovisual'
import { SectionHeading } from './ornaments'

/**
 * A distinct, foreground story scene between audiovisual works and the 3D
 * exhibition. The chase no longer sits behind any videos or gallery cards.
 */
export function ChaseStory() {
  const reducedMotion = useReducedMotion() ?? false
  const [spellCount, setSpellCount] = useState(0)

  return (
    <section id="persecucion" aria-labelledby="persecucion-title"
      className="relative isolate overflow-hidden bg-[#09293f] py-16 sm:py-24 md:py-28">
      <div aria-hidden="true" className="exo-texture pointer-events-none absolute inset-0 opacity-45" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div id="persecucion-title">
          <SectionHeading
            eyebrow="Relato interactivo · Folclore ruso"
            title="La persecución de Koschéi"
            description="Iván intenta escapar de Koschéi el Inmortal. Sigue la persecución y mueve el cursor para influir en la huida."
          />
        </div>
      </div>

      <div
        className="relative isolate mx-auto mt-10 h-[430px] w-full max-w-7xl overflow-hidden border-y border-[#e8c678]/25 bg-[#0b3146] sm:mt-14 sm:h-[540px] sm:border-x lg:h-[590px]"
        role="group"
        aria-label="Escena interactiva: Koschéi persigue a Iván"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_92%,rgba(7,126,145,0.34),transparent_55%),linear-gradient(180deg,#071e37_0%,#11364b_57%,#183a3d_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] opacity-25"
          style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 80px, rgba(238,203,117,0.16) 81px 82px, transparent 83px 160px)' }} />
        <motion.div aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(circle_at_55%_74%,rgba(238,106,218,0.3),transparent_46%)]"
          key={spellCount}
          initial={false}
          animate={reducedMotion ? { opacity: 0.2 } : { opacity: spellCount % 2 ? 0.85 : 0.28 }}
          transition={{ duration: 0.6 }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-20 bg-gradient-to-t from-[#061827]/80 to-transparent" />

        <div className="pointer-events-none absolute left-4 top-4 z-40 inline-flex items-center gap-2 border border-[#f0c56e]/50 bg-[#071e37]/80 px-3 py-2 font-display text-[0.65rem] uppercase tracking-[0.16em] text-[#f6ecd3] sm:left-6 sm:top-6">
          <Sparkles className="size-4 text-[#f0c56e]" aria-hidden="true" /> La huida de Iván
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-4 z-40 mx-auto max-w-xl bg-[#071e37]/80 px-4 py-3 text-center text-xs leading-relaxed text-[#f6ecd3] sm:bottom-6 sm:text-sm">
          En computador, mueve el cursor sobre esta escena: Iván esquiva el peligro y Koschéi continúa su persecución.
          <span className="mt-1 block text-[#f0c56e]">En móvil, la historia se anima automáticamente.</span>
        </div>

        {/* Above every scenic layer; no video frames or cards can cover them. */}
        <KoscheiIvanChase
          playing={false}
          reducedMotion={reducedMotion}
          onMagic={() => setSpellCount((value) => value + 1)}
        />
      </div>
    </section>
  )
}

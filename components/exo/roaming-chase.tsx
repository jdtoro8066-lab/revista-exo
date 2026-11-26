'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Koschéi persigue a Iván por toda EXO.
 * Fixed viewport layer: it follows the visitor between sections rather than
 * getting clipped by a section or rendered behind gallery cards.
 * Pointer-transparent artwork never prevents reading or using buttons.
 */
export function RoamingChase() {
  const ivanRef = useRef<HTMLDivElement>(null)
  const koscheiRef = useRef<HTMLDivElement>(null)
  const sparkRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReducedMotion(mq.matches)
    change()
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const ivan = ivanRef.current
    const koschei = koscheiRef.current
    const spark = sparkRef.current
    if (!enabled || !ivan || !koschei) return

    const desktop = window.innerWidth > 700
    const width = window.innerWidth
    const height = window.innerHeight
    const initialY = Math.max(145, height * 0.72)
    ivan.style.transform = 'translate3d(' + Math.round(width * 0.72) + 'px,' + Math.round(initialY) + 'px,0)'
    koschei.style.transform = 'translate3d(' + Math.round(width * 0.26) + 'px,' + Math.round(initialY + 8) + 'px,0)'

    if (reducedMotion) return

    let raf = 0
    let lastFrame = 0
    let x = width * 0.26
    let y = initialY
    let priorIvanX = width * 0.72
    let lastSpark = 0
    let pointerX = width * 0.5
    let pointerT = -10000
    let running = true
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        pointerX = event.clientX
        pointerT = performance.now()
      }
    }
    const tick = (time: number) => {
      raf = 0
      if (!running || document.hidden) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      const compact = vw < 700
      // Follow across scroll positions, but avoid covering the fixed navigation.
      const t = time / 1000
      const travel = compact ? Math.min(58, vw * 0.18) : Math.min(230, vw * 0.22)
      const steering = time - pointerT < 1800
        ? (pointerX < vw * 0.5 ? 1 : -1) * (compact ? 22 : 58)
        : 0
      const center = vw * (compact ? 0.57 : 0.56)
      const ivanX = Math.max(compact ? 50 : 90, Math.min(vw - (compact ? 50 : 90),
        center + Math.sin(t * 0.72) * travel +
        Math.sin(t * 1.31) * travel * 0.32 + steering))
      const ivanY = Math.max(135, Math.min(vh - (compact ? 110 : 130),
        vh * (compact ? 0.70 : 0.71) + Math.sin(t * 0.88 + window.scrollY * 0.002) * (compact ? 22 : 54)))
      const facing = ivanX >= priorIvanX ? 1 : -1
      priorIvanX = ivanX
      const chaseDistance = compact ? 65 : 130
      const goalX = ivanX - facing * chaseDistance
      const goalY = ivanY + (compact ? 7 : 16)
      const dt = lastFrame ? Math.min(48, time - lastFrame) : 16
      lastFrame = time
      const follow = 1 - Math.exp(-dt / 540)
      x += (goalX - x) * follow
      y += (goalY - y) * follow

      ivan.style.transform = 'translate3d(' + Math.round(ivanX) + 'px,' +
        Math.round(ivanY) + 'px,0) scaleX(' + facing + ')'
      koschei.style.transform = 'translate3d(' + Math.round(x) + 'px,' +
        Math.round(y) + 'px,0) scaleX(' + facing + ')'

      if (spark && Math.abs(x - ivanX) < (compact ? 75 : 155) && time - lastSpark > 7000) {
        lastSpark = time
        spark.style.left = (ivanX + x) / 2 + 'px'
        spark.style.top = (ivanY + y) / 2 + 'px'
        spark.getAnimations().forEach(animation => animation.cancel())
        spark.animate(
          [{ transform: 'translate(-50%,-50%) scale(0.15)', opacity: 0.8 },
           { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }],
          { duration: 850, easing: 'ease-out' },
        )
      }
      raf = window.requestAnimationFrame(tick)
    }
    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf)
        raf = 0
        lastFrame = 0
      } else if (!raf && running) raf = window.requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    raf = window.requestAnimationFrame(tick)
    return () => {
      running = false
      window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [enabled, reducedMotion])

  return (
    <>
      {enabled && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
          <div ref={koscheiRef} className="absolute left-0 top-0 will-change-transform"
            style={{ transform: 'translate3d(26vw,70vh,0)' }}>
            <div className="relative h-[104px] w-[88px] -translate-x-1/2 -translate-y-1/2 sm:h-[166px] sm:w-[142px] lg:h-[195px] lg:w-[165px]">
              <div className="absolute inset-2 rounded-full bg-fuchsia-500/15 blur-xl" />
              <Image src="/illustrations/goshei el inmortal.png" alt="" fill
                sizes="(min-width: 1024px) 165px, (min-width: 640px) 142px, 88px"
                className="object-contain drop-shadow-[0_0_15px_rgba(190,70,205,.8)]"
                style={{ maskImage: 'radial-gradient(ellipse at center, black 70%, transparent 100%)' }} />
            </div>
          </div>
          <div ref={ivanRef} className="absolute left-0 top-0 will-change-transform"
            style={{ transform: 'translate3d(72vw,70vh,0)' }}>
            <div className="relative h-[98px] w-[82px] -translate-x-1/2 -translate-y-1/2 sm:h-[155px] sm:w-[132px] lg:h-[182px] lg:w-[155px]">
              <div className="absolute inset-2 rounded-full bg-amber-300/10 blur-xl" />
              <Image src="/illustrations/portada exOOo.png" alt="" fill
                sizes="(min-width: 1024px) 155px, (min-width: 640px) 132px, 82px"
                className="object-contain drop-shadow-[0_0_14px_rgba(251,186,48,.8)]"
                style={{ maskImage: 'radial-gradient(ellipse at center, black 70%, transparent 100%)' }} />
            </div>
          </div>
          <div ref={sparkRef}
            className="absolute left-1/2 top-2/3 size-14 rounded-full border-2 border-amber-300/80 bg-fuchsia-500/25 opacity-0 shadow-[0_0_25px_8px_rgba(244,169,51,0.4)]" />
        </div>
      )}
      <button type="button"
        onClick={() => setEnabled(value => !value)}
        aria-label={enabled ? 'Ocultar persecución de Iván y Koschéi' : 'Mostrar persecución de Iván y Koschéi'}
        aria-pressed={enabled}
        className="fixed bottom-3 left-3 z-[70] inline-flex min-h-9 items-center gap-2 rounded-full border border-[#f7e7c2]/35 bg-[#09293f]/90 px-3 py-2 font-display text-[10px] uppercase tracking-wider text-[#f7e7c2] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#144964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3ca65] sm:bottom-5 sm:left-5">
        {enabled ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
        {enabled ? 'Ocultar personajes' : 'Mostrar personajes'}
      </button>
    </>
  )
}

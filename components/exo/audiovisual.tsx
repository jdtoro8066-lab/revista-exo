'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ChevronLeft, ChevronRight, Maximize2, Play } from 'lucide-react'
import type { VideoProject } from '@/lib/content'
import { toggleFullscreen } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SectionHeading } from './ornaments'

function VideoCover({ video, sizes, className }: { video: VideoProject; sizes: string; className?: string }) {
  return <Image src={video.thumbnail} alt="" fill sizes={sizes} className={className} />
}

function MagicReveal({ id }: { id: string }) {
  return (
    <motion.div
      key={'magic-' + id}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: 1.45, times: [0, 0.56, 1] }}
    >
      <motion.div className="absolute inset-0 bg-[#092D49]" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 1.35 }} />
      <motion.div className="absolute size-[min(55vw,260px)] border-2 border-[#FBB728] shadow-[0_0_65px_#FBB72855,inset_0_0_60px_#03738C55]" initial={{ rotate: 0, scale: 0.15, opacity: 0 }} animate={{ rotate: 135, scale: [0.15, 1, 1.8], opacity: [0, 1, 0] }} transition={{ duration: 1.35, ease: 'easeOut' }} />
      <motion.div className="absolute size-[min(38vw,175px)] border border-[#F6ECD3]" initial={{ rotate: 45, scale: 0.3 }} animate={{ rotate: -90, scale: 1.8, opacity: 0 }} transition={{ duration: 1.35 }} />
      <motion.div className="absolute size-24 rotate-45 border-4 border-[#03738C] bg-[#FBB728]/25" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.3, 2], opacity: [0, 1, 0] }} transition={{ duration: 1.25 }} />
      <motion.div className="absolute size-[min(70vw,310px)] rounded-full border border-dashed border-[#FBB728]/80" initial={{ scale: 0.1, rotate: 0, opacity: 0 }} animate={{ scale: [0.1, 0.85, 1.8], rotate: 180, opacity: [0, 1, 0] }} transition={{ duration: 1.35 }} />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI * 2) / 12
        return (
          <motion.span key={i} className="absolute size-2 rotate-45 bg-[#FBB728] shadow-[0_0_12px_#FBB728]" initial={{ x: 0, y: 0, opacity: 0, scale: 0 }} animate={{ x: Math.cos(angle) * 190, y: Math.sin(angle) * 150, opacity: [0, 1, 0], scale: [0, 1.5, 0] }} transition={{ duration: 1.3, delay: i * 0.025 }} />
        )
      })}
    </motion.div>
  )
}

function BabaYagaFollower({ reducedMotion, onSpell, playing }: { reducedMotion: boolean; onSpell: () => void; playing: boolean }) {
  const xTarget = useMotionValue(-180)
  const yTarget = useMotionValue(20)
  const x = useSpring(xTarget, { stiffness: 23, damping: 19, mass: 1.6 })
  const y = useSpring(yTarget, { stiffness: 23, damping: 19, mass: 1.6 })
  const [facing, setFacing] = useState(1)
  const [casting, setCasting] = useState(false)
  const [defending, setDefending] = useState(false)
  const [attack, setAttack] = useState(0)
  const [hit, setHit] = useState(false)
  const [projectile, setProjectile] = useState<{ id: number; startX: number; startY: number; dx: number; dy: number; success: boolean } | null>(null)
  const [ghostCursor, setGhostCursor] = useState({ x: 0, y: 0 })
  const defenseUntil = useRef(0)
  const playingRef = useRef(playing)
  playingRef.current = playing
  const areaRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<{ x: number; y: number; time: number } | null>(null)
  const lastX = useRef(-180)
  const onSpellRef = useRef(onSpell)
  onSpellRef.current = onSpell

  useEffect(() => {
    if (reducedMotion) return
    let tick = 0
    const moveTo = (nextX: number, nextY: number) => {
      const section = areaRef.current?.closest('section')
      const width = section?.clientWidth ?? 800
      const limit = Math.max(65, width / 2 - (width < 640 ? 125 : 195))
      const nx = Math.max(-limit, Math.min(limit, nextX))
      if (Math.abs(nx - lastX.current) > 18) setFacing(nx > lastX.current ? 1 : -1)
      lastX.current = nx
      xTarget.set(nx)
      yTarget.set(Math.max(-95, Math.min(125, nextY)))
    }
    const roam = () => {
      tick += 1
      const section = areaRef.current?.closest('section')
      if (!section) return
      const width = section.clientWidth
      if (Date.now() < defenseUntil.current) return
      if (playingRef.current) { moveTo(width < 640 ? -width * 0.3 : -width * 0.4, -75); return }
      const follow = cursorRef.current && Date.now() - cursorRef.current.time < 5000 && tick % 4 === 1
      if (follow && cursorRef.current) {
        // Keep a generous distance from the pointer instead of covering it.
        const offset = cursorRef.current.x > 0 ? -190 : 190
        moveTo(cursorRef.current.x + offset, cursorRef.current.y + 65)
      } else {
        const radius = Math.min(width * 0.25, 240)
        moveTo(Math.sin(tick * 1.12) * radius, Math.cos(tick * 0.83) * 70)
      }
      if (tick % 3 === 0) {
        setCasting(true)
        onSpellRef.current()
        window.setTimeout(() => setCasting(false), 1700)
      }
    }
    const onMove = (event: PointerEvent) => {
      if (Date.now() < defenseUntil.current) return
      if (event.pointerType === 'touch') return
      const rect = areaRef.current?.closest('section')?.getBoundingClientRect()
      if (!rect || event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return
      cursorRef.current = { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height * 0.46, time: Date.now() }
    }
    const onAttack = (event: PointerEvent) => {
      if (reducedMotion || playingRef.current || event.pointerType === 'touch' || Date.now() < defenseUntil.current) return
      const section = areaRef.current?.closest('section')
      if (!section || !section.contains(event.target as Node)) return
      const target = event.target as HTMLElement
      if (target.closest('button, a, video, iframe, input, select, textarea, [role="button"]')) return
      const rect = section.getBoundingClientRect()
      const characterX = rect.left + rect.width / 2 + x.get()
      const characterY = rect.top + rect.height * 0.46 + y.get()
      const distance = Math.hypot(event.clientX - characterX, event.clientY - characterY)
      const success = distance < 195
      event.preventDefault()
      setProjectile({ id: Date.now(), startX: event.clientX - rect.left, startY: event.clientY - rect.top, dx: characterX - event.clientX, dy: characterY - event.clientY, success })
      window.setTimeout(() => setProjectile(null), 950)
      if (!success) return
      window.setTimeout(() => setHit(true), 450)
      window.setTimeout(() => setHit(false), 2800)
      setAttack(v => v + 1)
      setDefending(true)
      setCasting(true)
      setGhostCursor({ x: event.clientX - rect.left, y: event.clientY - rect.top })
      defenseUntil.current = Date.now() + 3000
      moveTo((event.clientX - rect.left - rect.width / 2) * -0.55, -60)
      onSpellRef.current()
      window.setTimeout(() => { setDefending(false); setCasting(false) }, 3000)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const sectionForAttack = areaRef.current?.closest('section')
    sectionForAttack?.addEventListener('pointerdown', onAttack)
    const interval = window.setInterval(roam, 2700)
    roam()
    return () => { window.removeEventListener('pointermove', onMove); sectionForAttack?.removeEventListener('pointerdown', onAttack); window.clearInterval(interval) }
  }, [reducedMotion, xTarget, yTarget])

  return (
    <div ref={areaRef} className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[46%] h-[260px] w-[180px] sm:h-[350px] sm:w-[245px] lg:h-[440px] lg:w-[305px]"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        animate={{ scale: playing ? 0.6 : 1, opacity: playing ? 0.55 : 1 }}
        transition={{ duration: 1.1 }}
      >
        <motion.div
          className="relative size-full"
          animate={reducedMotion ? { scaleX: 1 } : { scaleX: facing, rotate: casting ? -9 : [0, 2, -2, 0], y: [0, -12, 0] }}
          transition={{ scaleX: { duration: 0.6 }, rotate: { duration: casting ? 0.4 : 5, repeat: casting ? 0 : Infinity }, y: { duration: 3.8, repeat: Infinity } }}
        >
          <Image src="/illustrations/babayagaa.png" alt="" fill sizes="(min-width: 1024px) 305px, 245px"
            className="object-contain drop-shadow-[0_0_25px_rgba(242,190,80,0.75)]"
            style={{ filter: hit ? 'hue-rotate(155deg) saturate(2.3) brightness(1.35) drop-shadow(0 0 35px #E64CBB)' : undefined, transition: 'filter 0.45s ease-in-out' }} />
        </motion.div>
        {!reducedMotion && (
          <motion.div className="absolute left-1/2 top-1/3 size-24 -translate-x-1/2 rounded-full border-2 border-[#FBB728] shadow-[0_0_38px_#FBB728]"
            animate={casting ? { opacity: [0, 1, 0], scale: [0.1, 2.6, 4], rotate: 180 } : { opacity: 0, scale: 0 }}
            transition={{ duration: 1.7 }} />
        )}
        {!reducedMotion && Array.from({ length: 9 }, (_, index) => (
          <motion.span key={index} className="absolute left-1/2 top-1/3 size-1.5 rotate-45 bg-[#FBB728] shadow-[0_0_14px_#FBB728]"
            animate={{ x: [0, (index - 4) * (casting ? 37 : 13)], y: [0, -65 - index * 9], opacity: [0, 1, 0], scale: [0.2, casting ? 2 : 1, 0] }}
            transition={{ duration: casting ? 1.3 : 2.8, repeat: Infinity, delay: index * 0.19 }} />
        ))}
      </motion.div>
      {projectile && !playing && (
        <motion.div key={projectile.id} aria-hidden="true" className="pointer-events-none absolute z-[60] size-7 rounded-full border-2 border-[#FBB728] bg-[#E64CBB] shadow-[0_0_18px_8px_#E64CBB88,0_0_38px_#FBB728]"
          style={{ left: projectile.startX - 14, top: projectile.startY - 14 }}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
          animate={{ x: projectile.dx, y: projectile.dy, scale: [0.3, 1.25, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.65, ease: 'easeIn' }} />
      )}
      {defending && !playing && (
        <motion.div key={attack} aria-hidden="true" className="pointer-events-none absolute z-50"
          style={{ left: ghostCursor.x, top: ghostCursor.y }}
          initial={{ opacity: 1, scale: 1 }}
          animate={{ x: [0, -65, 55, -40, 0], y: [0, -95, -125, -65, 0], rotate: [0, -35, 40, -20, 0], opacity: [1, 1, 1, 1, 0] }}
          transition={{ duration: 3, ease: 'easeInOut' }}>
          <span className="block text-3xl drop-shadow-[0_0_16px_#FBB728]">✦</span>
          <span className="absolute left-6 top-0 whitespace-nowrap text-xs font-bold text-[#FBB728]">¡Baba Yagá se defiende!</span>
        </motion.div>
      )}
    </div>
  )
}


/**
 * Interactive storybook chase for a dedicated narrative scene:
 * Iván flees the cursor, Koschéi follows with inertia, and their proximity
 * creates a short magical burst. All animation is DOM-transform based; it
 * never loads the heavyweight 3D GLBs or interferes with the video player.
 */
export function KoscheiIvanChase({
  playing,
  reducedMotion,
  onMagic,
}: {
  playing: boolean
  reducedMotion: boolean
  onMagic: () => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const ivanRef = useRef<HTMLDivElement>(null)
  const koscheiRef = useRef<HTMLDivElement>(null)
  const magicRef = useRef<HTMLDivElement>(null)
  const onMagicRef = useRef(onMagic)
  onMagicRef.current = onMagic

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !ivanRef.current || !koscheiRef.current) return
    if (reducedMotion) {
      ivanRef.current.style.transform = `translate3d(${Math.round(stage.clientWidth * 0.65)}px, ${Math.round(stage.clientHeight * 0.53)}px, 0)`
      koscheiRef.current.style.transform = `translate3d(${Math.round(stage.clientWidth * 0.28)}px, ${Math.round(stage.clientHeight * 0.58)}px, 0)`
      return
    }

    let raf = 0
    let visible = false
    let previous = 0
    let chaseX = 0
    let chaseY = 0
    let lastIvanX = 0
    let lastMagic = 0
    const cursor = { x: 0, y: 0, time: -100000, touch: false, active: false }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
      if (visible && !raf && !document.hidden) raf = requestAnimationFrame(tick)
    }, { rootMargin: '100px 0px' })
    observer.observe(stage)

    const trackPointer = (event: globalThis.PointerEvent) => {
      if (event.pointerType === 'touch' && !cursor.active) return
      const rect = stage.getBoundingClientRect()
      if (event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom) {
        cursor.x = event.clientX - rect.left
        cursor.y = event.clientY - rect.top
        cursor.touch = event.pointerType === 'touch'
        cursor.time = performance.now()
      }
    }
    const touchStart = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'touch') return
      cursor.active = true
      trackPointer(event)
      const element = event.currentTarget as HTMLElement
      element.setPointerCapture?.(event.pointerId)
    }
    const touchEnd = (event: globalThis.PointerEvent) => {
      if (event.pointerType === 'touch') cursor.active = false
    }

    function tick(time: number) {
      raf = 0
      if (!visible || document.hidden || !stageRef.current ||
          !ivanRef.current || !koscheiRef.current) return
      const dt = previous ? Math.min(time - previous, 45) : 16
      previous = time
      const width = stage.clientWidth
      const height = stage.clientHeight
      const compact = width < 640
      const travel = Math.min(width * (compact ? 0.18 : 0.27), compact ? 66 : 270)
      const t = time / 1000
      // The characters run across the foreground of their dedicated scene.
      const center = playing ? width * (compact ? 0.63 : 0.77) : width * 0.58
      const touchControl = cursor.touch && (cursor.active || time - cursor.time < 1400)
      const steer = time - cursor.time < 1800 && !playing && !cursor.touch
        ? (cursor.x < width * 0.5 ? 1 : -1) * Math.min(48, width * 0.10)
        : 0
      const autoX = center + Math.sin(t * 0.95) * travel + Math.sin(t * 1.83) * travel * 0.26 + steer
      const autoY = height * (compact ? 0.45 : 0.49) + Math.sin(t * 2.1) * (compact ? 9 : 17)
      // On touch screens the finger directly guides Iván's escape, while
      // Koschéi keeps chasing him. The scene resumes on its own after release.
      const ivanX = Math.max(compact ? 46 : 72, Math.min(width - (compact ? 46 : 72),
        touchControl ? cursor.x : autoX))
      const ivanY = Math.max(compact ? 105 : 125, Math.min(height - (compact ? 92 : 110),
        touchControl ? cursor.y : autoY))
      const direction = ivanX >= lastIvanX ? 1 : -1
      lastIvanX = ivanX
      const lead = compact ? 78 : 148
      const targetX = ivanX - direction * lead
      const targetY = ivanY + (compact ? 8 : 17)
      if (!chaseX) { chaseX = targetX; chaseY = targetY }
      const follow = 1 - Math.exp(-dt / 480)
      chaseX += (targetX - chaseX) * follow
      chaseY += (targetY - chaseY) * follow

      ivanRef.current.style.transform =
        'translate3d(' + Math.round(ivanX) + 'px,' + Math.round(ivanY) +
        'px,0) scaleX(' + (direction > 0 ? 1 : -1) + ')'
      koscheiRef.current.style.transform =
        'translate3d(' + Math.round(chaseX) + 'px,' + Math.round(chaseY) +
        'px,0) scaleX(' + (direction > 0 ? 1 : -1) + ')'

      // A very brief glow suggests a spell when Koschéi nearly catches Iván.
      const gap = Math.hypot(ivanX - chaseX, ivanY - chaseY)
      if (!playing && gap < (compact ? 102 : 164) && time - lastMagic > 5800) {
        lastMagic = time
        onMagicRef.current()
        const spark = magicRef.current
        if (spark) {
          spark.style.left = Math.round((ivanX + chaseX) / 2) + 'px'
          spark.style.top = Math.round((ivanY + chaseY) / 2) + 'px'
          spark.getAnimations().forEach((animation) => animation.cancel())
          spark.animate(
            [{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.9 },
             { transform: 'translate(-50%,-50%) scale(2)', opacity: 0 }],
            { duration: 850, easing: 'ease-out' },
          )
        }
      }
      raf = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      previous = 0
      if (!document.hidden && visible && !raf) raf = requestAnimationFrame(tick)
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0 }
    }
    // The overlay is pointer-transparent; pointer tracking belongs to its stage.
    const pointerSurface = stage.parentElement ?? stage
    pointerSurface.addEventListener('pointermove', trackPointer, { passive: true })
    pointerSurface.addEventListener('pointerdown', touchStart)
    pointerSurface.addEventListener('pointerup', touchEnd)
    pointerSurface.addEventListener('pointercancel', touchEnd)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      pointerSurface.removeEventListener('pointermove', trackPointer)
      pointerSurface.removeEventListener('pointerdown', touchStart)
      pointerSurface.removeEventListener('pointerup', touchEnd)
      pointerSurface.removeEventListener('pointercancel', touchEnd)
      document.removeEventListener('visibilitychange', onVisibility)
      cancelAnimationFrame(raf)
    }
  }, [playing, reducedMotion])

  return (
    <div ref={stageRef} aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <div ref={koscheiRef}
        className="absolute left-0 top-0 will-change-transform"
        style={{ transform: 'translate3d(28vw, 230px, 0)', opacity: playing ? 0.58 : 1 }}
        >
        <div className="relative h-[125px] w-[98px] -translate-x-1/2 -translate-y-1/2 sm:h-[190px] sm:w-[147px] lg:h-[260px] lg:w-[200px]">
          <div className="absolute inset-[12%] rounded-full bg-fuchsia-600/25 blur-2xl" />
          <Image src="/illustrations/goshei el inmortal.png" alt="" fill
            sizes="(min-width: 1024px) 200px, (min-width: 640px) 147px, 98px"
            className="object-contain drop-shadow-[0_0_18px_rgba(182,54,198,0.65)]"
            style={{ maskImage: 'radial-gradient(ellipse 70% 72% at center, black 60%, transparent 100%)' }} />
        </div>
      </div>
      <div ref={ivanRef}
        className="absolute left-0 top-0 will-change-transform"
        style={{ transform: 'translate3d(58vw, 200px, 0)', opacity: playing ? 0.58 : 1 }}
        >
        <div className="relative h-[120px] w-[94px] -translate-x-1/2 -translate-y-1/2 sm:h-[185px] sm:w-[143px] lg:h-[250px] lg:w-[193px]">
          <div className="absolute inset-[12%] rounded-full bg-amber-400/20 blur-2xl" />
          <Image src="/illustrations/portada exOOo.png" alt="" fill
            sizes="(min-width: 1024px) 193px, (min-width: 640px) 143px, 94px"
            className="object-contain drop-shadow-[0_0_18px_rgba(249,185,51,0.5)]"
            style={{ maskImage: 'radial-gradient(ellipse 70% 72% at center, black 60%, transparent 100%)' }} />
        </div>
      </div>
      <div ref={magicRef}
        className="absolute left-1/2 top-2/3 size-20 rounded-full border-2 border-amber-300/75 bg-fuchsia-500/20 opacity-0 shadow-[0_0_28px_8px_rgba(244,169,51,0.4)]" />
    </div>
  )
}

function Player({ video, playing, onPlay }: { video: VideoProject; playing: boolean; onPlay: () => void }) {
  if (!playing) {
    return (
      <button type="button" onClick={onPlay} className="group absolute inset-0 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-red">
        <VideoCover video={video} sizes="(min-width: 1024px) 66vw, 100vw" className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]" />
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
  const [magicSelection, setMagicSelection] = useState(0)
  const [spellCount, setSpellCount] = useState(0)
  const reducedMotion = useReducedMotion() ?? false
  const frameRef = useRef<HTMLDivElement>(null)
  const swipeStart = useRef<number | null>(null)
  const active = items.find((v) => v.id === activeId) ?? items[0]
  const activeIndex = Math.max(0, items.findIndex((v) => v.id === active.id))
  const selectVideo = (id: string) => {
    if (activeId === id) return
    setActiveId(id)
    setPlaying(false)
    setMagicSelection((value) => value + 1)
  }
  const stepVideo = (direction: number) => {
    if (!items.length) return
    selectVideo(items[(activeIndex + direction + items.length) % items.length].id)
  }
  const orbitPositions = [
    { x: 0, y: -124, rotate: -4, scale: 1.04, opacity: 1, zIndex: 5 },
    { x: 125, y: -39, rotate: 9, scale: 0.82, opacity: 0.82, zIndex: 4 },
    { x: 79, y: 101, rotate: 4, scale: 0.82, opacity: 0.7, zIndex: 3 },
    { x: -79, y: 101, rotate: -4, scale: 0.82, opacity: 0.7, zIndex: 2 },
    { x: -125, y: -39, rotate: -9, scale: 0.82, opacity: 0.82, zIndex: 1 },
  ]
  // The five positions are a rotating window, not a limit of five projects.
  // Extra Diorama clips stay accessible with the arrows or by swiping.
  const orbitOffsets = items.length === 1 ? [0]
    : items.length === 2 ? [0, 1]
    : items.length === 3 ? [0, 1, -1]
    : items.length === 4 ? [0, 1, 2, -1]
    : [0, 1, 2, -2, -1]
  const visibleOrbit = orbitOffsets.map((offset, slot) => ({
    video: items[(activeIndex + offset + items.length) % items.length],
    position: orbitPositions[slot],
  }))


  return (
    <section id="audiovisual" aria-labelledby="audiovisual-title" className="relative overflow-hidden bg-exo-deep pb-24 pt-10 md:pb-36">
      <style>{`
        @keyframes exo-orbit-spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes exo-orbit-counter { from { transform: rotate(0deg) } to { transform: rotate(-360deg) } }
        .exo-orbit-ring { animation: exo-orbit-spin 42s linear infinite; }
        .exo-orbit-upright { animation: exo-orbit-counter 42s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .exo-orbit-ring, .exo-orbit-upright { animation: none; }
        }
      `}</style>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-exo-deep to-transparent" />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]"
        animate={{ backgroundColor: spellCount % 2 ? 'rgba(104,25,62,0.48)' : 'rgba(6,86,96,0.35)' }}
        transition={{ duration: reducedMotion ? 0 : 2.4 }} />
      <AnimatePresence>
        {spellCount > 0 && !reducedMotion && (
          <motion.div key={spellCount} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(circle_at_50%_48%,rgba(251,183,40,0.3),transparent_62%)]"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} exit={{ opacity: 0 }} transition={{ duration: 2.3 }} />
        )}
      </AnimatePresence>
      <BabaYagaFollower reducedMotion={reducedMotion} playing={playing} onSpell={() => setSpellCount(value => value + 1)} />
      <div className="relative z-[2] mx-auto max-w-7xl px-5 md:px-8">
        <div id="audiovisual-title">
          <SectionHeading
            eyebrow="Movimiento"
            title="Audiovisual"
            description="Una órbita de relatos en movimiento. Elige una pieza del showreel y explora sus procesos, cortometrajes y animaciones."
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 40, rotateY: -5, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: reducedMotion ? 0 : 1.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1300 }}
            className="lg:col-span-8"
          >
            <div ref={frameRef} className="relative aspect-video overflow-hidden border border-exo-cream/15 bg-black shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 border-[10px] border-exo-deep/20" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id + String(playing)}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.93, rotateZ: -1.5, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, scale: 1, rotateZ: 0, filter: 'blur(0px)' }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
                  transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Player video={active} playing={playing} onPlay={() => setPlaying(true)} />
                </motion.div>
              </AnimatePresence>
              {!reducedMotion && <MagicReveal id={active.id + '-' + magicSelection} />}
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

          <div className="relative flex flex-col items-center justify-center gap-4 lg:col-span-4" aria-label="Showreel orbital de proyectos audiovisuales">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.8, rotate: -12 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: reducedMotion ? 0 : 1.05, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-[370px] w-full max-w-[370px] touch-pan-y sm:h-[400px]"
              onTouchStart={(event) => { swipeStart.current = event.touches[0]?.clientX ?? null }}
              onTouchEnd={(event) => {
                if (swipeStart.current === null) return
                const dx = event.changedTouches[0]?.clientX - swipeStart.current
                swipeStart.current = null
                if (dx !== undefined && Math.abs(dx) > 55) stepVideo(dx < 0 ? 1 : -1)
              }}
            >
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[13%] rounded-full border border-dashed border-exo-cream/25"
                animate={reducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 65, ease: 'linear', repeat: Infinity }}
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[23%] rounded-full border border-exo-red/20" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-[48%] top-[22%] bottom-[22%] w-px rotate-45 bg-gradient-to-b from-transparent via-exo-cream/10 to-transparent" />
              <motion.div
                aria-hidden="true"
                animate={reducedMotion ? undefined : { scale: [1, 1.07, 1], opacity: [0.55, 0.9, 0.55] }}
                transition={{ duration: 3.4, ease: 'easeInOut', repeat: Infinity }}
                className="pointer-events-none absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center border border-exo-red/60 bg-exo-deep shadow-[0_0_65px_rgba(255,53,40,0.12)]"
              >
                <span className="-rotate-45 font-display text-[0.63rem] font-semibold uppercase tracking-[0.27em] text-exo-cream">EXO</span>
              </motion.div>
              <ol className="exo-orbit-ring absolute inset-0" aria-label="Seleccionar video de la órbita">
                {visibleOrbit.map(({ video, position }) => {
                  const isActive = video.id === active.id
                  return (
                    <motion.li
                      key={video.id}
                      className="absolute left-1/2 top-1/2"
                      initial={false}
                      animate={{ x: position.x, y: position.y, scale: position.scale, opacity: position.opacity }}
                      transition={{ duration: reducedMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
                      style={{ zIndex: position.zIndex, marginLeft: -79, marginTop: -52 }}
                    >
                      <div className="exo-orbit-upright">
                      <motion.button
                        type="button"
                        aria-label={`Seleccionar ${video.title}`}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => selectVideo(video.id)}
                        initial={false}
                        whileHover={reducedMotion ? undefined : { scale: 1.07 }}
                        className={cn(
                          'group relative block h-[104px] w-[158px] overflow-hidden border bg-exo-deep shadow-[0_15px_30px_rgba(0,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-cream',
                          isActive ? 'border-exo-red' : 'border-exo-cream/30 hover:border-exo-cream',
                        )}
                      >
                        <VideoCover video={video} sizes="158px" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-exo-deep via-exo-deep/20 to-transparent" />
                        <span className="absolute inset-x-2 bottom-2 line-clamp-2 font-display text-[0.65rem] font-semibold uppercase leading-tight tracking-[0.08em] text-exo-cream">{video.title}</span>
                        {isActive ? <span aria-hidden="true" className="absolute right-2 top-2 size-2 rotate-45 bg-exo-red" /> : null}
                      </motion.button>
                      </div>
                    </motion.li>
                  )
                })}
              </ol>
            </motion.div>
            <div className="flex w-full max-w-[370px] items-center justify-between gap-3 border-t border-exo-cream/15 pt-4">
              <button
                type="button"
                onClick={() => stepVideo(-1)}
                aria-label="Video anterior"
                className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 text-exo-cream transition-colors hover:border-exo-red hover:bg-exo-red focus-visible:outline-2 focus-visible:outline-exo-cream"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="min-w-0 text-center">
                <p className="font-display text-[0.6rem] uppercase tracking-[0.3em] text-exo-red">Órbita audiovisual</p>
                <p className="mt-1 font-display text-sm uppercase tracking-wide text-exo-cream">{String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</p>
              </div>
              <button
                type="button"
                onClick={() => stepVideo(1)}
                aria-label="Siguiente video"
                className="flex size-11 shrink-0 items-center justify-center border border-exo-cream/30 text-exo-cream transition-colors hover:border-exo-red hover:bg-exo-red focus-visible:outline-2 focus-visible:outline-exo-cream"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
            <p className="max-w-[370px] text-center text-xs leading-relaxed text-exo-cream/45">
              Selecciona una miniatura o usa las flechas. En móvil, desliza horizontalmente para recorrer la órbita.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

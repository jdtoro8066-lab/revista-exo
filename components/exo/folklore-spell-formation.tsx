'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Sparkles, RefreshCw } from 'lucide-react'
import type { Illustration } from '@/lib/content'

type Point = [number, number]
type Pattern = {
  name: string
  story: string
  color: string
  positions: Point[]
  sources: Point[]
  outlines: string[]
  glyphs: { x: number; y: number; rotate?: number }[]
}

/** A folk-art interpretation, not an assertion that these shapes are historical spells. */
const patterns: Pattern[] = [
  {
    name: 'Rombo protector',
    story: 'Seis personajes unen su energía en un rombo inspirado en los bordados geométricos rusos.',
    color: '#F7C55D',
    positions: [[125,135],[500,80],[875,135],[140,460],[500,525],[860,460]],
    sources: [[390,205],[500,133],[610,205],[390,390],[500,460],[610,390]],
    outlines: [
      'M500 116 L647 300 L500 484 L353 300 Z',
      'M500 158 L615 300 L500 442 L385 300 Z',
      'M500 116 V484 M353 300 H647',
      'M500 199 L563 300 L500 401 L437 300 Z',
      'M500 240 L540 300 L500 360 L460 300 Z',
      'M353 300 L318 265 L353 230 L388 265 M647 300 L682 265 L647 230 L612 265',
    ],
    glyphs: [{x:500,y:300},{x:500,y:188},{x:500,y:412}],
  },
  {
    name: 'Estrella de ocho puntas',
    story: 'El círculo de energía revela una estrella ornamental de ocho puntas.',
    color: '#5FE4DD',
    positions: [[120,310],[325,70],[675,70],[880,310],[675,520],[325,520]],
    sources: [[325,300],[405,165],[595,165],[675,300],[595,435],[405,435]],
    outlines: [
      'M500 95 L552 221 L675 169 L623 295 L754 347 L623 371 L675 499 L552 445 L500 570 L448 445 L325 499 L377 371 L246 347 L377 295 L325 169 L448 221 Z',
      'M500 154 L545 257 L648 212 L603 315 L706 360 L603 383 L648 468 L545 424 L500 518 L455 424 L352 468 L397 383 L294 360 L397 315 L352 212 L455 257 Z',
      'M500 154 V518 M294 360 H706 M352 212 L648 468 M648 212 L352 468',
      'M500 243 L558 301 L500 359 L442 301 Z',
    ],
    glyphs: [{x:500,y:301},{x:500,y:185},{x:500,y:480}],
  },
  {
    name: 'Arco de cuento',
    story: 'La formación dibuja un arco y flores estilizadas, como los marcos ilustrados de los cuentos rusos.',
    color: '#EE91D5',
    positions: [[135,145],[355,95],[645,95],[865,145],[250,500],[750,500]],
    sources: [[275,272],[400,170],[600,170],[725,272],[400,450],[600,450]],
    outlines: [
      'M280 473 V295 Q280 105 500 105 Q720 105 720 295 V473',
      'M320 450 V300 Q320 145 500 145 Q680 145 680 300 V450',
      'M360 435 V304 Q360 187 500 187 Q640 187 640 304 V435',
      'M280 473 L238 473 L238 513 L762 513 L762 473 L720 473',
      'M500 105 V178 M375 155 L340 113 M625 155 L660 113',
      'M500 252 C455 211 435 275 500 313 C565 275 545 211 500 252 Z',
      'M500 313 V400 M500 353 Q435 325 429 375 M500 365 Q565 332 572 389',
    ],
    glyphs: [{x:500,y:300},{x:500,y:135},{x:500,y:443}],
  },
]

function MagicStamp({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 70 70" width="32" height="32" aria-hidden="true">
      <path d="M35 3 L46 24 L67 35 L46 46 L35 67 L24 46 L3 35 L24 24 Z"
        fill="none" stroke={color} strokeWidth="2.8" />
      <path d="M35 17 L53 35 L35 53 L17 35 Z M35 23 V47 M23 35 H47"
        fill="none" stroke={color} strokeWidth="2" />
    </svg>
  )
}

/**
 * Six original EXO illustrations circle an illuminated Russian-folklore
 * ornament. Each character projects a permanent light beam toward its
 * formation's anchor point; the motif remains drawn throughout the ritual.
 */
export function FolkloreSpellFormation({ characters }: { characters: Illustration[] }) {
  const reduced = useReducedMotion() ?? false
  const [pattern, setPattern] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [inView, setInView] = useState(false)
  const sceneRef = useRef<HTMLDivElement>(null)
  const selection = patterns[pattern]

  useEffect(() => {
    const element = sceneRef.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || !playing || reduced) return
    const timer = window.setInterval(() => setPattern(value => (value + 1) % patterns.length), 11000)
    return () => window.clearInterval(timer)
  }, [inView, playing, reduced])

  const changePattern = (index: number) => {
    setPattern(index)
    setPlaying(false)
  }

  return (
    <div ref={sceneRef} className="relative overflow-hidden bg-[#071e37] text-[#F6ECD3]">
      <div className="relative z-40 flex flex-wrap items-center justify-between gap-3 border-b border-[#F7C55D]/30 bg-[#071e37] px-3 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="size-5 text-[#F7C55D]" />
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] sm:text-sm">El hechizo de los seis</p>
            <p className="text-[10px] text-[#F6ECD3]/65 sm:text-xs">Un ritual de ornamentos rusos</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Elegir formación mágica">
          {patterns.map((item, index) => (
            <button key={item.name} type="button" onClick={() => changePattern(index)}
              aria-pressed={pattern === index}
              className="min-h-9 border px-2 py-2 font-display text-[10px] uppercase tracking-wider transition-colors sm:px-3"
              style={{ borderColor: pattern === index ? item.color : '#F6ECD34A', backgroundColor: pattern === index ? '#F6ECD31C' : 'transparent', color: pattern === index ? item.color : '#F6ECD3' }}>
              {index === 0 ? 'Rombo' : index === 1 ? 'Estrella' : 'Arco'}
            </button>
          ))}
          <button type="button" onClick={() => setPlaying(value => !value)}
            aria-label={playing ? 'Detener cambio automático de formaciones' : 'Reanudar cambio automático de formaciones'}
            aria-pressed={playing}
            title={playing ? 'Detener cambios automáticos' : 'Reanudar cambios automáticos'}
            className="inline-flex size-9 items-center justify-center border border-[#F6ECD3]/35 text-[#F6ECD3]">
            <RefreshCw className={'size-4 ' + (playing && !reduced ? 'animate-spin [animation-duration:7s]' : '')} />
          </button>
        </div>
      </div>

      <div className="relative h-[390px] w-full overflow-hidden sm:h-[510px] lg:h-[570px]"
        role="img" aria-label="Seis personajes de EXO forman un ritual: sus rayos de luz dibujan un ornamento ruso">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(29,107,143,0.7),transparent_55%),linear-gradient(180deg,#071e37_0%,#134355_65%,#071e37_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-15"
          style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundRepeat: 'repeat', backgroundSize: '165px 185px' }} />

        <svg aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full">
          <defs>
            <filter id="exo-ritual-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <radialGradient id="exo-ritual-core">
              <stop offset="0%" stopColor={selection.color} stopOpacity="0.28" />
              <stop offset="65%" stopColor={selection.color} stopOpacity="0.08" />
              <stop offset="100%" stopColor={selection.color} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="500" cy="300" r="250" fill="url(#exo-ritual-core)" />
          {characters.slice(0, 6).map((character, i) => (
            <g key={character.id}>
              <motion.line
                animate={{ x1: selection.positions[i][0], y1: selection.positions[i][1],
                  x2: selection.sources[i][0], y2: selection.sources[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                stroke={selection.color} strokeWidth="16" strokeOpacity="0.55"
                filter="url(#exo-ritual-glow)" />
              <motion.line
                animate={{ x1: selection.positions[i][0], y1: selection.positions[i][1],
                  x2: selection.sources[i][0], y2: selection.sources[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                stroke={selection.color} strokeWidth="3.5" strokeOpacity="0.95" strokeLinecap="round"
                strokeDasharray="7 11" >
                {!reduced && <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.2s" repeatCount="indefinite" />}
              </motion.line>
              <motion.circle
                animate={{ cx: selection.sources[i][0], cy: selection.sources[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                r="6" fill="#FFFFFF" stroke={selection.color} strokeWidth="4" />
            </g>
          ))}
        </svg>

        <AnimatePresence mode="sync">
          <motion.svg key={pattern} aria-hidden="true" viewBox="0 0 1000 600"
            preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 1.09 }}
            transition={{ duration: reduced ? 0 : 1.35 }}>
            <defs>
              <filter id={'exo-motif-blur-' + pattern} x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>
            {selection.outlines.map((d, index) => (
              <g key={index}>
                <path d={d} fill="none" stroke={selection.color} strokeWidth="16"
                  strokeLinejoin="round" opacity="0.58" filter={'url(#exo-motif-blur-' + pattern + ')'} />
                <motion.path d={d} fill="none" stroke={selection.color} strokeWidth={index === 0 ? 5 : 3}
                  strokeLinejoin="round" strokeLinecap="round"
                  initial={{ pathLength: reduced ? 1 : 0, opacity: 0.6 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 2.6, delay: reduced ? 0 : index * 0.14, ease: 'easeInOut' }} />
              </g>
            ))}
            {selection.glyphs.map(({ x, y }, i) => (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <path d="M0 -17 L12 0 L0 17 L-12 0 Z" fill="none"
                  stroke={selection.color} strokeWidth="2.5" />
                <circle r="4" fill="#fff5d5" />
              </g>
            ))}
          </motion.svg>
        </AnimatePresence>

        {characters.slice(0, 6).map((character, i) => {
          const [x, y] = selection.positions[i]
          return (
            <motion.div key={character.id}
              className="pointer-events-none absolute left-0 top-0 z-30 flex w-[58px] -translate-x-1/2 -translate-y-1/2 flex-col items-center sm:w-[94px] lg:w-[113px]"
              animate={{ left: x / 10 + '%', top: y / 6 + '%' }}
              transition={{ duration: reduced ? 0 : 1.7, ease: [0.22, 1, 0.36, 1] }}>
              <div className="relative size-[55px] sm:size-[90px] lg:size-[108px]">
                <span className="absolute inset-[10%] rounded-full blur-2xl" style={{ backgroundColor: selection.color + '66' }} />
                <Image src={character.src} alt="" fill sizes="(min-width:1024px) 108px, (min-width:640px) 90px, 55px"
                  className="object-contain drop-shadow-[0_5px_9px_rgba(0,0,0,0.8)]"
                  style={{ maskImage: 'radial-gradient(ellipse at center, black 73%, transparent 100%)' }} />
              </div>
              <span className="mt-1 max-w-[80px] truncate rounded-sm bg-[#071e37]/85 px-1.5 py-0.5 text-center font-display text-[8px] leading-tight text-[#F6ECD3] sm:max-w-[120px] sm:text-[10px]">
                {character.id === 'portada-exo' ? 'Iván' : character.id === 'pajaro-de-fuego' ? 'Pájaro de Fuego' : character.title}
              </span>
            </motion.div>
          )
        })}
      </div>
      <div className="flex items-center justify-center gap-3 border-t border-[#F7C55D]/25 bg-[#071e37] px-4 py-3 text-center">
        <MagicStamp color={selection.color} />
        <p aria-live="polite" className="max-w-2xl text-xs leading-relaxed text-[#F6ECD3]/90 sm:text-sm">
          <strong style={{ color: selection.color }}>{selection.name}.</strong> {selection.story}
          <span className="mt-1 block text-[#F6ECD3]/60">Elige otra formación para transformar el hechizo. Las luces permanecen encendidas durante el ritual.</span>
        </p>
      </div>
    </div>
  )
}

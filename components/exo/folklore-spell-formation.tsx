'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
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

/** Three luminous variations of the same spell: the EXO name itself. */
const exoOutlines = [
  // E: three horizontal bars and a vertical stem.
  'M370 204 H255 V397 H370 M255 300 H352',
  // X: crossed diagonal beams.
  'M435 204 L565 397 M565 204 L435 397',
  // O: a rounded closed glyph.
  'M730 300 C730 240 712 204 675 204 C638 204 620 240 620 300 C620 360 638 397 675 397 C712 397 730 360 730 300 Z',
  // Fine folklore-inspired embroidery radiating from the word.
  'M214 260 L190 300 L214 340 M786 260 L810 300 L786 340',
  'M500 176 L523 153 L500 130 L477 153 Z M500 425 L523 448 L500 471 L477 448 Z',
  'M324 171 L337 155 L350 171 L337 187 Z M650 425 L663 441 L676 425 L663 409 Z',
]
// A bounded particle field: no randomness or per-frame React state updates.
const magicParticles = Array.from({ length: 24 }, (_, i) => {
  const angle = i * Math.PI * 2 / 24
  const radius = 105 + (i % 4) * 34
  return { x: 500 + Math.cos(angle) * radius, y: 300 + Math.sin(angle) * radius * 0.72,
    dx: Math.cos(angle) * (28 + (i % 3) * 16),
    dy: Math.sin(angle) * (30 + (i % 4) * 12),
    delay: (i % 8) * 0.19, radius: i % 5 === 0 ? 4 : 2.2 }
})
const exoGlyphs = [{x:200,y:300},{x:800,y:300},{x:500,y:153},{x:500,y:448}]
const patterns: Pattern[] = [
  {
    name: 'EXO dorado',
    story: 'Los seis personajes unen sus poderes para escribir EXO con rayos de luz dorada.',
    color: '#F7C55D',
    positions: [[115,105],[490,85],[885,105],[115,505],[490,525],[885,505]],
    sources: [[300,205],[500,205],[675,205],[300,397],[500,397],[675,397]],
    outlines: exoOutlines,
    glyphs: exoGlyphs,
  },
  {
    name: 'EXO turquesa',
    story: 'La magia transforma las letras EXO en un símbolo luminoso turquesa.',
    color: '#5FE4DD',
    positions: [[125,120],[465,80],[875,120],[125,495],[540,525],[875,495]],
    sources: [[300,205],[500,205],[675,205],[300,397],[500,397],[675,397]],
    outlines: exoOutlines,
    glyphs: exoGlyphs,
  },
  {
    name: 'EXO magenta',
    story: 'Una última formación tiñe de magenta el nombre EXO, rodeado de motivos eslavos.',
    color: '#EE91D5',
    positions: [[105,115],[515,90],[895,115],[105,515],[515,525],[895,515]],
    sources: [[300,205],[500,205],[675,205],[300,397],[500,397],[675,397]],
    outlines: exoOutlines,
    glyphs: exoGlyphs,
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
 * Six original EXO illustrations form the glowing letters EXO with beams.
 * The small surrounding motifs echo Russian-folklore ornamentation. Each character projects a permanent light beam toward its
 * formation's anchor point; the motif remains drawn throughout the ritual.
 */
export function FolkloreSpellFormation({ characters }: { characters: Illustration[] }) {
  const reduced = useReducedMotion() ?? false
  const [pattern, setPattern] = useState(0)
  const [draftName, setDraftName] = useState('')
  const [spellName, setSpellName] = useState('EXO')
  const [castCount, setCastCount] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [inView, setInView] = useState(false)
  const sceneRef = useRef<HTMLDivElement>(null)
  const selection = patterns[pattern]
  const personalized = spellName !== 'EXO'
  const beamTargets: Point[] = personalized
    ? [[322,255],[500,226],[678,255],[322,368],[500,388],[678,368]]
    : selection.sources
  const renderedFontSize = spellName.length <= 4 ? 178 : spellName.length <= 8 ? 135 : 100

  const castName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = Array.from(draftName.trim().replace(/\s+/g, ' ')).slice(0, 16).join('').toLocaleUpperCase('es')
    if (!name) return
    setSpellName(name)
    setCastCount(count => count + 1)
    setPattern(0)
    setPlaying(false)
  }

  const resetSpell = () => {
    setSpellName('EXO')
    setCastCount(count => count + 1)
    setDraftName('')
    setPattern(0)
    setPlaying(true)
  }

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
    if (!inView || !playing || reduced || personalized) return
    const timer = window.setInterval(() => setPattern(value => (value + 1) % patterns.length), 11000)
    return () => window.clearInterval(timer)
  }, [inView, playing, reduced, personalized])

  const changePattern = (index: number) => {
    setPattern(index)
    setCastCount(count => count + 1)
    setPlaying(false)
  }

  return (
    <div ref={sceneRef} className="relative overflow-hidden bg-[#071e37] text-[#F6ECD3]">
      <div className="relative z-40 flex flex-wrap items-center justify-between gap-3 border-b border-[#F7C55D]/30 bg-[#071e37] px-3 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="size-5 text-[#F7C55D]" />
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] sm:text-sm">El hechizo de los seis</p>
            <p className="text-[10px] text-[#F6ECD3]/65 sm:text-xs">Los personajes forman EXO o tu nombre con rayos mágicos</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Elegir formación mágica">
          {patterns.map((item, index) => (
            <button key={item.name} type="button" onClick={() => changePattern(index)}
              aria-pressed={pattern === index}
              className="min-h-9 border px-2 py-2 font-display text-[10px] uppercase tracking-wider transition-colors sm:px-3"
              style={{ borderColor: pattern === index ? item.color : '#F6ECD34A', backgroundColor: pattern === index ? '#F6ECD31C' : 'transparent', color: pattern === index ? item.color : '#F6ECD3' }}>
              {index === 0 ? 'Dorado' : index === 1 ? 'Turquesa' : 'Magenta'}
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

      <form onSubmit={castName} className="relative z-40 flex flex-wrap items-end gap-3 border-b border-[#F7C55D]/30 bg-[#0B2B43] px-3 py-4 sm:px-6">
        <label htmlFor="exo-magic-name" className="flex min-w-[170px] flex-1 flex-col gap-1.5">
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7C55D]">Escribe tu nombre para invocar el hechizo</span>
          <input id="exo-magic-name" type="text" autoComplete="off" maxLength={16}
            placeholder="Tu nombre" value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            aria-describedby="exo-magic-name-help"
            className="h-11 w-full min-w-0 border border-[#F6ECD3]/50 bg-[#071e37] px-3 text-sm text-[#F6ECD3] outline-none placeholder:text-[#F6ECD3]/45 focus:border-[#F7C55D] focus-visible:ring-2 focus-visible:ring-[#F7C55D]/30" />
        </label>
        <button type="submit" disabled={!draftName.trim()} className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#F7C55D] bg-[#F7C55D] px-4 font-display text-[11px] font-semibold uppercase tracking-wider text-[#071e37] transition-colors hover:bg-[#F6ECD3] disabled:cursor-not-allowed disabled:opacity-40">
          <Sparkles className="size-4" aria-hidden="true" /> Lanzar hechizo
        </button>
        {personalized && (
          <button type="button" onClick={resetSpell}
            className="min-h-11 border border-[#F6ECD3]/40 px-3 font-display text-[11px] uppercase tracking-wider text-[#F6ECD3] transition-colors hover:bg-white/10">
            Volver a EXO
          </button>
        )}
        <p id="exo-magic-name-help" className="w-full text-[11px] text-[#F6ECD3]/65">
          Hasta 16 caracteres. Tu nombre solo se usa para dibujar este hechizo en tu pantalla.
        </p>
      </form>

      <div className="relative h-[390px] w-full overflow-hidden sm:h-[510px] lg:h-[570px]"
        role="img" aria-label={"Seis personajes forman " + spellName + " con rayos mágicos y ornamentos rusos"}>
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
                  x2: beamTargets[i][0], y2: beamTargets[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                stroke={selection.color} strokeWidth="16" strokeOpacity="0.55"
                filter="url(#exo-ritual-glow)" />
              <motion.line
                animate={{ x1: selection.positions[i][0], y1: selection.positions[i][1],
                  x2: beamTargets[i][0], y2: beamTargets[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                stroke={selection.color} strokeWidth="3.5" strokeOpacity="0.95" strokeLinecap="round"
                strokeDasharray="7 11" >
                {!reduced && <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="1.2s" repeatCount="indefinite" />}
              </motion.line>
              <motion.line
                animate={{ x1: selection.positions[i][0], y1: selection.positions[i][1],
                  x2: beamTargets[i][0], y2: beamTargets[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                stroke="#fff8db" strokeWidth="1.4" strokeOpacity="0.95"
                strokeLinecap="round" />
              {inView && !reduced && (
                <motion.circle r="6" fill="#fff9df" stroke={selection.color} strokeWidth="2"
                  animate={{ cx: [selection.positions[i][0], beamTargets[i][0]],
                    cy: [selection.positions[i][1], beamTargets[i][1]],
                    opacity: [0, 1, 0] }}
                  transition={{ duration: 1.5, delay: i * 0.13, repeat: Infinity, ease: 'easeInOut' }} />
              )}
              <motion.circle
                animate={{ cx: beamTargets[i][0], cy: beamTargets[i][1] }}
                transition={{ duration: reduced ? 0 : 1.7, ease: 'easeInOut' }}
                r="6" fill="#FFFFFF" stroke={selection.color} strokeWidth="4" />
            </g>
          ))}
        </svg>

        {/* Two luminous concentric rings, magical sigils and a restrained
            particle halo reinforce the spell without WebGL or new packages. */}
        <svg aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-[15] h-full w-full">
          <g transform="translate(500 300)" stroke={selection.color} fill="none">
            <motion.g
              animate={reduced || !inView ? { rotate: 0 } : { rotate: 360 }}
              transition={{ duration: 32, ease: 'linear', repeat: reduced || !inView ? 0 : Infinity }}>
              <circle r="245" strokeWidth="2.5" strokeDasharray="4 19" opacity=".72" />
              <circle r="262" strokeWidth="1.5" strokeDasharray="32 26 3 26" opacity=".58" />
              {[0,45,90,135,180,225,270,315].map(deg => (
                <g key={deg} transform={'rotate(' + deg + ') translate(0 -245)'}>
                  <path d="M0 -16 L11 0 L0 16 L-11 0 Z" strokeWidth="2.6" fill="#071e37" />
                  <circle r="3.5" fill={selection.color} stroke="none" />
                </g>
              ))}
            </motion.g>
            <motion.g
              animate={reduced || !inView ? { rotate: 0 } : { rotate: -360 }}
              transition={{ duration: 25, ease: 'linear', repeat: reduced || !inView ? 0 : Infinity }}>
              <circle r="195" strokeWidth="2" strokeDasharray="60 15 2 15" opacity=".35" />
              {[0,90,180,270].map(deg => (
                <path key={deg} d="M0 -211 L12 -195 L0 -179 L-12 -195 Z"
                  transform={'rotate(' + deg + ')'} strokeWidth="2.2" />
              ))}
            </motion.g>
          </g>
          {magicParticles.map((particle, i) => (
            <motion.g key={i}
              animate={reduced || !inView
                ? { opacity: 0.55, x: 0, y: 0, scale: 1 }
                : { opacity: [0, 0.9, 0], x: [0, particle.dx, particle.dx * 1.6],
                    y: [0, particle.dy, particle.dy * 1.6], scale: [0.2, 1.35, 0.3] }}
              transition={{ duration: 2.3 + (i % 3) * 0.55, delay: particle.delay,
                repeat: reduced || !inView ? 0 : Infinity, ease: 'easeOut' }}>
              <circle cx={particle.x} cy={particle.y} r={particle.radius}
                fill={i % 4 === 0 ? '#fff9d9' : selection.color} />
              {i % 5 === 0 && <path d={'M' + (particle.x - 9) + ' ' + particle.y +
                ' H' + (particle.x + 9) + ' M' + particle.x + ' ' + (particle.y - 9) +
                ' V' + (particle.y + 9)}
                stroke={selection.color} strokeWidth="1.5" />}
            </motion.g>
          ))}
        </svg>
        <AnimatePresence mode="sync">
          <motion.svg key={pattern + '-' + spellName} aria-hidden="true" viewBox="0 0 1000 600"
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
            {!personalized && selection.outlines.map((d, index) => (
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
            {personalized && (
              <g>
                <text x="500" y="352" textAnchor="middle" dominantBaseline="middle"
                  fontFamily="Georgia, serif" fontWeight="900" fontSize={renderedFontSize}
                  textLength={spellName.length > 5 ? 590 : undefined}
                  lengthAdjust="spacingAndGlyphs" fill="none" stroke={selection.color}
                  strokeWidth="17" opacity="0.75" filter={'url(#exo-motif-blur-' + pattern + ')'}>
                  {spellName}
                </text>
                <motion.text x="500" y="352" textAnchor="middle" dominantBaseline="middle"
                  fontFamily="Georgia, serif" fontWeight="900" fontSize={renderedFontSize}
                  textLength={spellName.length > 5 ? 590 : undefined}
                  lengthAdjust="spacingAndGlyphs"
                  fill="#FFF6DD" fillOpacity="0.09" stroke={selection.color} strokeWidth="3.5"
                  paintOrder="stroke"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 1.8 }}>
                  {spellName}
                </motion.text>
              </g>
            )}
            {selection.glyphs.map(({ x, y }, i) => (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <path d="M0 -17 L12 0 L0 17 L-12 0 Z" fill="none"
                  stroke={selection.color} strokeWidth="2.5" />
                <circle r="4" fill="#fff5d5" />
              </g>
            ))}
          </motion.svg>
        </AnimatePresence>

        {/* A single bright invocation shockwave on submit or color change. */}
        <AnimatePresence mode="wait">
          {castCount > 0 && inView && !reduced && (
            <motion.div key={castCount} aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-[25] aspect-square w-[72%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px]"
              style={{ borderColor: selection.color, boxShadow: '0 0 45px ' + selection.color + ', inset 0 0 45px ' + selection.color }}
              initial={{ opacity: 0.95, scale: 0.12 }}
              animate={{ opacity: 0, scale: 1.7 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.35, ease: 'easeOut' }} />
          )}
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
          <strong style={{ color: selection.color }}>{personalized ? 'Hechizo de ' + spellName : selection.name}.</strong> {personalized ? 'Los seis personajes proyectan sus rayos para escribir tu nombre con magia.' : selection.story}
          <span className="mt-1 block text-[#F6ECD3]/60">Elige otro color del hechizo. Los rayos permanecen encendidos mientras las letras brillan.</span>
        </p>
      </div>
    </div>
  )
}

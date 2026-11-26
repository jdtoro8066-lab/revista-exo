'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RotateCcw, Sparkles, Star, Telescope } from 'lucide-react'

type Point = readonly [number, number]
type Constellation = {
  title: string
  subtitle: string
  hue: string
  art: string
  coords: readonly Point[]
  story: string
  message: string
}
const skies: readonly Constellation[] = [
  {
    title: 'El Pájaro de Fuego',
    subtitle: 'La luz que nunca se apaga',
    hue: '#F6C36B',
    art: '/illustrations/pajaro de fuego.png',
    coords: [[18,65],[32,38],[48,52],[55,24],[69,44],[84,26],[77,75]],
    story: 'Una pluma cayó del cielo y nadie pudo apagarla. Quienes siguieron su rastro encontraron un jardín que florecía de noche. El Pájaro de Fuego no regaló una respuesta: les enseñó a buscar luz incluso cuando el camino estaba oscuro.',
    message: 'Tu constelación recuerda que la curiosidad también es una forma de valentía.',
  },
  {
    title: 'El Lobo Gris',
    subtitle: 'El guardián de los caminos',
    hue: '#6ED5DC',
    art: '/illustrations/lobobon.png',
    coords: [[16,30],[34,25],[44,46],[59,35],[72,55],[85,46],[66,78]],
    story: 'En la noche más fría, un viajero encontró huellas que aparecían antes que el propio lobo. Las siguió sin saber a dónde iban. Al amanecer comprendió que no todos los guardianes llevan corona: algunos simplemente caminan a nuestro lado.',
    message: 'Tu constelación habla de confianza, compañía y caminos inesperados.',
  },
  {
    title: 'La casa de Baba Yagá',
    subtitle: 'La puerta entre dos mundos',
    hue: '#ED98D8',
    art: '/illustrations/babayagaa.png',
    coords: [[20,54],[35,29],[50,16],[65,29],[80,54],[72,79],[36,79]],
    story: 'En un bosque donde los árboles se movían de sitio, una casa se detuvo ante una persona que no huyó. Baba Yagá abrió la puerta y preguntó qué traía consigo. La respuesta fue sencilla: una pregunta. Y eso bastó para iniciar otra historia.',
    message: 'Tu constelación invita a mirar lo desconocido sin dejar de hacer preguntas.',
  },
]
const stars = Array.from({ length: 72 }, (_, i) => ({
  x: (i * 47 + 17) % 97 + 1,
  y: (i * 31 + Math.floor(i / 4) * 19 + 7) % 93 + 3,
  radius: i % 9 === 0 ? 1.4 : 0.6,
  opacity: 0.15 + (i % 5) * 0.12,
}))
const pointKey = (p: Point) => p[0] + ',' + p[1]

export function StoryObservatory() {
  const reduced = useReducedMotion() ?? false
  const [chosen, setChosen] = useState(0)
  const [lit, setLit] = useState<number[]>([])
  const [discovered, setDiscovered] = useState(false)
  const sky = skies[chosen]
  const complete = lit.length === sky.coords.length
  const next = lit.length
  const startOver = (index = chosen) => {
    setChosen(index)
    setLit([])
    setDiscovered(false)
  }
  const illuminate = (i: number) => {
    if (i !== lit.length || complete) return
    setLit(current => [...current, i])
    if (i === sky.coords.length - 1) setDiscovered(true)
  }

  return (
    <section id="observatorio" aria-labelledby="observatorio-title"
      className="relative isolate overflow-hidden border-y border-[#D8B26F]/25 bg-[#06182E] py-20 text-[#F6ECD3] sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.12]"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '160px 180px' }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[.3em] text-[#F6C36B]">
            <Telescope className="size-4" aria-hidden="true" /> Una experiencia para EXO
          </div>
          <h2 id="observatorio-title" className="font-display text-4xl font-semibold uppercase leading-tight tracking-[.04em] sm:text-6xl">
            El observatorio de los relatos perdidos
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#F6ECD3]/75 sm:text-lg">
            Hay cuentos que no se escribieron en papel. Se escondieron entre las estrellas.
            Enciéndelas una a una para revelar una leyenda.
          </p>
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-2" role="group" aria-label="Elegir constelación">
          {skies.map((item, i) => (
            <button key={item.title} type="button" onClick={() => startOver(i)} aria-pressed={chosen === i}
              className="min-h-11 border px-3 py-2 font-display text-[11px] uppercase tracking-[.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6C36B] sm:px-5"
              style={{ borderColor: chosen === i ? item.hue : '#F6ECD355', color: chosen === i ? item.hue : '#F6ECD3',
                backgroundColor: chosen === i ? item.hue + '18' : '#092D49' }}>
              {item.title}
            </button>
          ))}
        </div>

        <div className="mt-7 overflow-hidden border border-[#E8C78B]/35 bg-[#061E37] shadow-[0_25px_90px_rgba(0,0,0,.3)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8C78B]/20 bg-[#092D49]/85 px-4 py-3 sm:px-6">
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-[.17em]" style={{ color: sky.hue }}>{sky.title}</p>
              <p className="mt-1 text-xs text-[#F6ECD3]/65">{sky.subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-display text-xs tracking-[.15em] text-[#F6ECD3]/80" aria-live="polite">
                {lit.length} / {sky.coords.length} estrellas
              </span>
              <button type="button" onClick={() => startOver()}
                className="inline-flex min-h-10 items-center gap-2 border border-[#F6ECD3]/30 px-3 font-display text-[10px] uppercase tracking-wider text-[#F6ECD3] hover:bg-[#F6ECD3]/10">
                <RotateCcw className="size-3.5" aria-hidden="true" /> Reiniciar
              </button>
            </div>
          </div>

          <div className="relative mx-auto aspect-[1.15/1] max-h-[620px] min-h-[310px] w-full touch-manipulation overflow-hidden sm:aspect-[1.75/1]"
            style={{ background: 'radial-gradient(ellipse at center, #17405b 0%, #091d37 58%, #050f24 100%)' }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full">
              <defs>
                <filter id="observatorio-glow"><feGaussianBlur stdDeviation="1.3" /></filter>
              </defs>
              {stars.map((star, i) => (
                <circle key={i} cx={star.x} cy={star.y} r={star.radius * .15}
                  fill="#fff6e0" opacity={star.opacity} />
              ))}
              <circle cx="50" cy="50" r="38" fill="none" stroke="#E8C78B" strokeWidth=".12"
                opacity=".32" strokeDasharray=".8 1.8" />
              <path d="M50 7 V14 M50 86 V93 M7 50 H14 M86 50 H93 M50 4 L52 8 L50 12 L48 8 Z M50 88 L52 92 L50 96 L48 92 Z"
                stroke="#E8C78B" strokeWidth=".35" opacity=".48" fill="none"/>
              {sky.coords.slice(1, lit.length).map((point, i) => {
                const prev = sky.coords[i]
                return (
                  <g key={pointKey(point)}>
                    <line x1={prev[0]} y1={prev[1]} x2={point[0]} y2={point[1]}
                      stroke={sky.hue} strokeWidth="1.1" opacity=".65" filter="url(#observatorio-glow)" />
                    <motion.line x1={prev[0]} y1={prev[1]} x2={point[0]} y2={point[1]}
                      stroke={sky.hue} strokeWidth=".27" strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: reduced ? 0 : .55 }} />
                  </g>
                )
              })}
              {complete && <motion.path d={'M' + sky.coords.map(p => p.join(' ')).join(' L') + ' Z'}
                fill={sky.hue} fillOpacity=".07" stroke={sky.hue}
                strokeOpacity=".4" strokeWidth=".17" strokeDasharray=".8 1.2"
                initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ duration: .8 }} />}
              {sky.coords.map((p, i) => (
                <g key={i}>
                  {lit.includes(i) && <circle cx={p[0]} cy={p[1]} r="2.3" fill={sky.hue}
                    opacity=".7" filter="url(#observatorio-glow)"/>}
                  <circle cx={p[0]} cy={p[1]} r=".65"
                    fill={lit.includes(i) ? '#fff8e4' : sky.hue} opacity={lit.includes(i) ? 1 : .38} />
                </g>
              ))}
            </svg>

            {sky.coords.map((p, i) => {
              const active = i === next && !complete
              const done = lit.includes(i)
              return (
                <button key={i} type="button" onClick={() => illuminate(i)}
                  disabled={!active}
                  aria-label={done ? 'Estrella ' + (i + 1) + ' encendida' : active ? 'Encender estrella ' + (i + 1) : 'Estrella ' + (i + 1) + ': sigue el orden'}
                  className="absolute z-20 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF4D5] sm:size-12"
                  style={{ left: p[0] + '%', top: p[1] + '%', cursor: active ? 'pointer' : 'default' }}>
                  {active && <motion.span className="absolute inset-1 rounded-full border"
                    style={{ borderColor: sky.hue, boxShadow: '0 0 25px ' + sky.hue + '55' }}
                    animate={reduced ? undefined : { scale: [1, 1.45, 1], opacity: [1, .3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }} />}
                  <span className="relative block rounded-full" style={{
                    width: done ? 15 : active ? 11 : 5, height: done ? 15 : active ? 11 : 5,
                    backgroundColor: done ? '#FFF7DA' : sky.hue,
                    boxShadow: done || active ? '0 0 10px 3px ' + sky.hue : 'none',
                    opacity: done || active ? 1 : .55,
                  }}/>
                  {active && <span className="absolute top-10 whitespace-nowrap rounded bg-[#071e37]/80 px-1.5 py-0.5 font-display text-[10px] text-[#FFF1CB]">Toca aquí</span>}
                </button>
              )
            })}
            <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 text-center">
              <p className="inline-block bg-[#06182E]/75 px-4 py-2 text-xs text-[#F6ECD3]/85 sm:text-sm" aria-live="polite">
                {complete ? 'Constelación descubierta. Tu relato ha despertado.' : 'Toca la estrella que brilla para continuar el dibujo.'}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {discovered && (
              <motion.div key={chosen} initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: .65 }}
                className="grid items-center gap-5 border-t border-[#E8C78B]/30 bg-[#092D49] p-5 sm:grid-cols-[150px_1fr] sm:p-8">
                <div className="relative mx-auto size-32 sm:size-36">
                  <div className="absolute inset-2 rounded-full blur-xl" style={{ backgroundColor: sky.hue + '36' }} />
                  <Image src={sky.art} alt="" fill className="object-contain"
                    sizes="144px" style={{ maskImage: 'radial-gradient(ellipse at center, black 60%, transparent 100%)' }} />
                </div>
                <div aria-live="polite">
                  <div className="mb-2 flex items-center gap-2 font-display text-xs uppercase tracking-[.18em]" style={{ color: sky.hue }}>
                    <Sparkles className="size-4" aria-hidden="true" /> Relato revelado
                  </div>
                  <h3 className="font-display text-2xl uppercase">{sky.title}</h3>
                  <p className="mt-3 font-serif text-base leading-7 text-[#F6ECD3]/90 sm:text-lg">{sky.story}</p>
                  <p className="mt-3 text-sm italic" style={{ color: sky.hue }}>{sky.message}</p>
                  <button type="button" onClick={() => startOver((chosen + 1) % skies.length)}
                    className="mt-5 inline-flex min-h-10 items-center gap-2 border px-4 font-display text-[11px] uppercase tracking-wider hover:bg-white/10"
                    style={{ borderColor: sky.hue, color: sky.hue }}>
                    <Star className="size-4" /> Descubrir otra leyenda
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="mx-auto mt-5 max-w-2xl text-center text-xs text-[#F6ECD3]/60">
          Un pequeño cielo inspirado en los cuentos y personajes de EXO. Sus constelaciones son una interpretación artística, no mapas astronómicos.
        </p>
      </div>
    </section>
  )
}

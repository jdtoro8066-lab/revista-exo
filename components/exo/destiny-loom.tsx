'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react'
import { SectionHeading } from './ornaments'

type Choice = {
  name: string
  sign: string
  color: string
  phrase: string
  gift: string
}
type Step = { label: string; question: string; options: Choice[] }

const steps: Step[] = [
  {
    label: 'I · EL ORIGEN',
    question: '¿Dónde comienza tu leyenda?',
    options: [
      { name: 'Bosque', sign: '✺', color: '#63D3C4', phrase: 'entre los árboles que guardan secretos', gift: 'escuchar lo que nadie se atreve a decir' },
      { name: 'Nieve', sign: '❄', color: '#A8DDE8', phrase: 'bajo una nevada que no deja huellas', gift: 'encontrar caminos donde otros solo ven silencio' },
      { name: 'Fuego', sign: '✦', color: '#F5B950', phrase: 'en el resplandor de una pluma encendida', gift: 'encender esperanza en las noches más largas' },
    ],
  },
  {
    label: 'II · EL GUARDIÁN',
    question: '¿Quién te acompaña?',
    options: [
      { name: 'Lobo gris', sign: '◇', color: '#65AEDD', phrase: 'un lobo de ojos de cielo', gift: 'la lealtad que cruza cualquier frontera' },
      { name: 'Vasilisa', sign: '❖', color: '#EE91D5', phrase: 'una viajera con una luz entre las manos', gift: 'la valentía de confiar en tu propia voz' },
      { name: 'Pájaro de fuego', sign: '✷', color: '#FFD16D', phrase: 'un pájaro que deja estrellas a su paso', gift: 'la imaginación que transforma lo imposible' },
    ],
  },
  {
    label: 'III · EL DESTINO',
    question: '¿Qué buscas al final?',
    options: [
      { name: 'Sabiduría', sign: '✧', color: '#C8E9DD', phrase: 'la respuesta a una pregunta olvidada', gift: 'entender que algunas respuestas nacen del viaje' },
      { name: 'Libertad', sign: '❂', color: '#F1A2D1', phrase: 'una puerta que ninguna llave conoce', gift: 'elegir tu propio camino sin miedo' },
      { name: 'Maravilla', sign: '✴', color: '#F7CB6A', phrase: 'un jardín donde florecen las estrellas', gift: 'mirar el mundo como si fuese la primera vez' },
    ],
  },
]

const ornamentalLines = Array.from({ length: 13 }, (_, i) => i)
const dots = Array.from({ length: 24 }, (_, i) => {
  const a = i * Math.PI / 12
  return { x: 250 + Math.cos(a) * 203, y: 250 + Math.sin(a) * 203 }
})

function WeaveArtwork({ chosen, complete }: { chosen: (number | null)[]; complete: boolean }) {
  const reduced = useReducedMotion() ?? false
  const active = chosen.filter((x): x is number => x !== null).length
  const colors = chosen.map((value, index) => value === null ? '#F6ECD355' : steps[index].options[value].color)
  const strands = useMemo(() => chosen.map((value, index) => {
    if (value === null) return null
    const tilt = (value - 1) * 25
    const wave = 18 + value * 13 + index * 7
    const center = 250 + (index - 1) * 42
    return 'M' + (50 + index * 16) + ' 250 ' +
      'C' + (110 + tilt) + ' ' + (110 + wave) + ' ' + (180 + tilt) + ' ' + (90 + wave) + ' 250 ' + (center - 44) + ' ' +
      'S' + (390 - tilt) + ' ' + (365 - wave) + ' ' + (450 - index * 16) + ' 250'
  }), [chosen])
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[510px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-[12%] rounded-full blur-[48px]"
        style={{ background: 'radial-gradient(circle, ' + (colors[active ? Math.max(0, chosen.findIndex(x => x !== null)) : 0] || '#F7C55D') + '44, transparent 70%)' }} />
      <svg viewBox="0 0 500 500" className="relative z-10 w-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id="telar-brillo" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g fill="none" stroke="#EFD3A1" strokeOpacity=".36">
          <circle cx="250" cy="250" r="203" strokeWidth="1.4" />
          <circle cx="250" cy="250" r="190" strokeDasharray="2 9" />
          <circle cx="250" cy="250" r="167" strokeWidth="1" />
          <rect x="116" y="116" width="268" height="268" transform="rotate(45 250 250)" strokeWidth="1.6" />
          <rect x="147" y="147" width="206" height="206" transform="rotate(45 250 250)" strokeWidth="1" />
          {ornamentalLines.map(i => (
            <g key={i} opacity=".38">
              <path d={'M' + (82 + i * 28) + ' 250 L250 ' + (82 + i * 28)} strokeWidth=".6" />
            </g>
          ))}
        </g>
        {dots.map((dot, i) => (
          <g key={i} transform={'translate(' + dot.x + ' ' + dot.y + ') rotate(45)'}>
            <rect width={i % 3 === 0 ? 7 : 4} height={i % 3 === 0 ? 7 : 4}
              x={i % 3 === 0 ? -3.5 : -2} y={i % 3 === 0 ? -3.5 : -2}
              fill={i % 3 === 0 ? '#F7CB6A' : '#F6ECD3'} opacity={i % 3 === 0 ? .8 : .42} />
          </g>
        ))}
        {strands.map((d, i) => d && (
          <g key={i}>
            <motion.path key={'glow-' + d} d={d} fill="none" stroke={colors[i]} strokeWidth="15"
              opacity=".7" filter="url(#telar-brillo)"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: .75 }}
              transition={{ duration: reduced ? 0 : 1.5 }} />
            <motion.path key={'line-' + d} d={d} fill="none" stroke={colors[i]} strokeWidth="3.4"
              strokeLinecap="round" strokeDasharray={i === 1 ? '8 10' : undefined}
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduced ? 0 : 1.8, ease: 'easeInOut' }} />
          </g>
        ))}
        <motion.g animate={reduced || !complete ? { rotate: 0 } : { rotate: 360 }}
          transition={{ duration: 28, repeat: complete && !reduced ? Infinity : 0, ease: 'linear' }}
          style={{ transformOrigin: '250px 250px' }}>
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={'rotate(' + i * 45 + ' 250 250)'}>
              <path d="M250 112 L262 137 L250 162 L238 137 Z" fill="#071E37"
                stroke={complete ? '#F7CB6A' : '#F6ECD388'} strokeWidth="2" />
            </g>
          ))}
        </motion.g>
        <motion.g animate={{ scale: complete && !reduced ? [1, 1.08, 1] : 1 }}
          transition={{ duration: 3, repeat: complete && !reduced ? Infinity : 0 }}
          style={{ transformOrigin: '250px 250px' }}>
          <path d="M250 186 L314 250 L250 314 L186 250 Z" fill="#071E37" stroke="#EFD3A1" strokeWidth="2.5" />
          <path d="M250 199 L301 250 L250 301 L199 250 Z" fill="none"
            stroke={complete ? '#FFD16D' : '#F6ECD399'} strokeWidth="1.6" />
          <text x="250" y="261" textAnchor="middle" fontSize="30"
            fontFamily="Georgia, serif" fontWeight="bold" fill="#F6ECD3" letterSpacing="1">{complete ? 'EXO' : active + '/3'}</text>
        </motion.g>
        {complete && !reduced && <motion.circle cx="250" cy="250" r="92" fill="none" stroke="#F6ECD3" strokeWidth="2"
          initial={{ r: 55, opacity: 1 }} animate={{ r: 202, opacity: 0 }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1.5 }} />}
      </svg>
    </div>
  )
}

export function DestinyLoom() {
  const [chosen, setChosen] = useState<(number | null)[]>([null, null, null])
  const [revealed, setRevealed] = useState(false)
  const active = chosen.filter(value => value !== null).length
  const finished = active === 3
  const [origin, guardian, destination] = finished
    ? chosen.map((value, i) => steps[i].options[value ?? 0])
    : [null, null, null]
  const choose = (step: number, choice: number) => {
    setChosen(current => current.map((value, index) => index === step ? choice : value))
    setRevealed(false)
  }
  const reset = () => { setChosen([null, null, null]); setRevealed(false) }
  const story = origin && guardian && destination
    ? 'Tu historia comienza ' + origin.phrase + '. Allí aparece ' + guardian.phrase +
      ', que te acompaña hacia ' + destination.phrase +
      '. Al cruzar el último umbral descubres que tu verdadero don es ' +
      origin.gift + '; tu fuerza es ' + guardian.gift +
      ', y tu destino consiste en ' + destination.gift + '.'
    : ''

  return (
    <section id="telar" aria-labelledby="telar-title"
      className="relative isolate overflow-hidden border-y border-[#D1AB62]/20 bg-[#071e37] py-20 text-[#F6ECD3] sm:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.13]"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '160px 180px' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(15,91,116,0.35),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div id="telar-title" className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-5 font-display text-xs uppercase tracking-[.35em] text-[#F7CB6A]">Un rincón creado para EXO</p>
          <h2 className="font-display text-4xl font-semibold uppercase leading-tight tracking-[.04em] sm:text-6xl">El telar de los destinos</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#F6ECD3]/75 sm:text-lg">
            Tres decisiones. Tres hilos encantados. Teje tu propia leyenda inspirada en los cuentos rusos y descubre qué historia guarda para ti el telar.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <div className="relative order-2 space-y-5 lg:order-1">
            {steps.map((step, stepIndex) => (
              <div key={step.label} className="border border-[#F6ECD3]/20 bg-[#092D49]/75 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-[10px] uppercase tracking-[.22em] text-[#F7CB6A]">{step.label}</p>
                    <h3 className="mt-1 font-display text-base font-semibold sm:text-lg">{step.question}</h3>
                  </div>
                  {chosen[stepIndex] !== null && <span className="text-xl text-[#F7CB6A]" aria-label="Elegido">✧</span>}
                </div>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label={step.question}>
                  {step.options.map((choice, i) => {
                    const selected = chosen[stepIndex] === i
                    return (
                      <button key={choice.name} type="button" onClick={() => choose(stepIndex, i)}
                        aria-pressed={selected}
                        className="group flex min-h-[85px] flex-col items-center justify-center gap-2 border px-1 py-3 text-center font-display transition-[background-color,border-color,transform] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CB6A]"
                        style={{ backgroundColor: selected ? choice.color + '2C' : '#061C30',
                          borderColor: selected ? choice.color : '#F6ECD342' }}>
                        <span aria-hidden="true" className="text-2xl" style={{ color: choice.color }}>{choice.sign}</span>
                        <span className="text-[10px] font-medium uppercase tracking-[.08em] text-[#F6ECD3] sm:text-xs">{choice.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!finished} onClick={() => setRevealed(true)}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-[#F7CB6A] px-5 font-display text-xs font-semibold uppercase tracking-[.16em] text-[#071e37] transition-colors hover:bg-[#FFF1C2] disabled:cursor-not-allowed disabled:opacity-45">
                <Sparkles className="size-4" /> Revelar mi leyenda <ArrowRight className="size-4" />
              </button>
              <button type="button" onClick={reset} aria-label="Comenzar otra leyenda"
                className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#F6ECD3]/35 px-4 font-display text-xs uppercase text-[#F6ECD3] hover:bg-[#F6ECD3]/10">
                <RotateCcw className="size-4" aria-hidden="true" /> Reiniciar
              </button>
            </div>
          </div>
          <div className="order-1 mx-auto w-full max-w-xl lg:order-2">
            <WeaveArtwork chosen={chosen} complete={finished && revealed} />
            <p className="text-center font-display text-[10px] uppercase tracking-[.24em] text-[#F7CB6A]/90">
              {finished ? 'El tejido está completo' : 'El telar espera tus ' + (3 - active) + ' ' + (3 - active === 1 ? 'hilo' : 'hilos')}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {revealed && finished && origin && guardian && destination && (
            <motion.div key={chosen.join('-')} aria-live="polite"
              initial={{ opacity: 0, y: 30, scale: .96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: .7 }}
              className="relative mx-auto mt-12 max-w-4xl border border-[#F7CB6A]/60 bg-[#092D49]/90 px-5 py-8 text-center shadow-[0_0_50px_rgba(247,203,106,.09)] sm:px-10 sm:py-12">
              <div className="pointer-events-none absolute inset-2 border border-[#F7CB6A]/25" />
              <p className="font-display text-[10px] uppercase tracking-[.3em] text-[#F7CB6A]">Tu leyenda ha sido tejida</p>
              <h3 className="mt-4 font-display text-2xl uppercase leading-snug text-[#F6ECD3] sm:text-4xl">
                El secreto de {origin.name.toLowerCase()} y {destination.name.toLowerCase()}
              </h3>
              <p className="relative mx-auto mt-6 max-w-2xl font-serif text-base leading-8 text-[#F6ECD3]/90 sm:text-xl sm:leading-9">{story}</p>
              <p className="mt-7 font-display text-[10px] uppercase tracking-[.19em] text-[#F7CB6A]">Un relato único creado con tus decisiones · EXO</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, Crown, Eye, RotateCcw, Sparkles } from 'lucide-react'

type Guardian = {
  id: string
  name: string
  image: string
  color: string
  symbol: string
  clue: string
  ending: string
}

const guardians: Guardian[] = [
  {
    id: 'ivan', name: 'Iván', image: '/illustrations/portada exOOo.png',
    color: '#F7C56C', symbol: '✦',
    clue: 'Hay puertas que se abren solo con valentía.',
    ending: 'Iván levantó su espada, pero esta vez no encontró un enemigo. En el reflejo vio los caminos que había elegido, y comprendió que ningún héroe nace con una historia terminada.',
  },
  {
    id: 'baba', name: 'Baba Yagá', image: '/illustrations/babayagaa.png',
    color: '#EAA2D6', symbol: '❖',
    clue: 'El bosque pone a prueba a quien lo atraviesa.',
    ending: 'Baba Yagá golpeó tres veces la ventana de su cabaña. Los espejos temblaron y mostraron un bosque imposible: en él, cada pregunta era una llave y cada respuesta, un nuevo misterio.',
  },
  {
    id: 'vasilisa', name: 'Vasilisa', image: '/illustrations/vasilisa.png',
    color: '#67D4CB', symbol: '◇',
    clue: 'Una pequeña luz puede derrotar una noche inmensa.',
    ending: 'Vasilisa acercó su calavera encendida al último espejo. En vez de un monstruo apareció una niña que sostenía otra luz. Comprendió que incluso los dones más pequeños se multiplican al compartirlos.',
  },
  {
    id: 'firebird', name: 'Pájaro de Fuego', image: '/illustrations/pajaro de fuego.png',
    color: '#F5AA52', symbol: '✺',
    clue: 'Una pluma ardiente señala el camino.',
    ending: 'El Pájaro de Fuego extendió las alas y una sola pluma cruzó los seis espejos. Donde cayó, nacieron flores doradas. Nunca se supo quién las plantó: acaso la propia imaginación.',
  },
  {
    id: 'koschei', name: 'Koschéi', image: '/illustrations/goshei el inmortal.png',
    color: '#B8B1F6', symbol: '✧',
    clue: 'Hasta lo eterno teme ser descubierto.',
    ending: 'Koschéi encontró una caja que no podía abrir con fuerza ni con magia. Cuando miró su reflejo, comprendió el acertijo: el verdadero secreto estaba en aquello que nunca había querido recordar.',
  },
  {
    id: 'wolf', name: 'Lobo Gris', image: '/illustrations/lobobon.png',
    color: '#76B9E9', symbol: '❂',
    clue: 'El compañero inesperado conoce el sendero.',
    ending: 'El Lobo Gris atravesó el cristal sin hacer ruido. Detrás había un sendero azul bajo la nieve. Nadie sabía adónde conducía, pero por primera vez el viajero no tuvo miedo de perderse.',
  },
]

type Card = { id: string; pair: number }
const arrangement = (seed: number): Card[] => {
  const result = guardians.flatMap((_, pair) => [{ id: pair + '-a', pair }, { id: pair + '-b', pair }])
  let state = (seed * 1664525 + 1013904223) >>> 0
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0
    const j = state % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const dust = Array.from({ length: 32 }, (_, i) => ({
  x: (i * 43 + 11) % 98,
  y: (i * 29 + Math.floor(i / 5) * 17 + 9) % 91,
  duration: 2.4 + (i % 4) * 0.65,
  delay: (i % 7) * 0.37,
}))

export function EnchantedMirrorCabinet() {
  const reduced = useReducedMotion() ?? false
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const sceneY = useTransform(scrollYProgress, [0, 1], [-42, 42])
  const haloScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.12, 0.9])

  const [seed, setSeed] = useState(7)
  const [opened, setOpened] = useState<string[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [firstGuardian, setFirstGuardian] = useState<number | null>(null)
  const [turns, setTurns] = useState(0)
  const [showInstructions, setShowInstructions] = useState(true)
  const cards = useMemo(() => arrangement(seed), [seed])
  const lock = opened.length === 2
  const won = matched.length === guardians.length
  const newestMatch = matched.length ? matched[matched.length - 1] : null

  useEffect(() => {
    if (opened.length !== 2) return
    const first = cards.find(card => card.id === opened[0])
    const second = cards.find(card => card.id === opened[1])
    if (!first || !second) return
    const same = first.pair === second.pair
    const timer = window.setTimeout(() => {
      if (same) {
        setMatched(previous => previous.includes(first.pair) ? previous : [...previous, first.pair])
        setFirstGuardian(previous => previous ?? first.pair)
      }
      setOpened([])
    }, same ? 650 : 1050)
    return () => window.clearTimeout(timer)
  }, [opened, cards])

  const selectCard = (card: Card) => {
    if (lock || opened.includes(card.id) || matched.includes(card.pair)) return
    setShowInstructions(false)
    setOpened(previous => [...previous, card.id])
    if (opened.length === 1) setTurns(previous => previous + 1)
  }
  const restart = () => {
    setSeed(previous => previous + 1)
    setOpened([])
    setMatched([])
    setFirstGuardian(null)
    setTurns(0)
    setShowInstructions(true)
  }
  const first = firstGuardian === null ? guardians[0] : guardians[firstGuardian]

  return (
    <section ref={sectionRef} id="espejos" aria-labelledby="espejos-title"
      className="relative isolate overflow-hidden border-y border-[#E7C477]/25 bg-[#061A32] py-20 text-[#F6ECD3] sm:py-28">
      <div className="pointer-events-none absolute inset-0 opacity-[.11]" aria-hidden="true"
        style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '160px 180px' }} />
      <motion.div style={reduced ? undefined : { y: sceneY, scale: haloScale }}
        className="pointer-events-none absolute inset-x-0 top-20 mx-auto aspect-square w-[min(85vw,850px)] rounded-full bg-[radial-gradient(circle,rgba(23,125,144,.3),rgba(13,54,89,.14)_47%,transparent_75%)] blur-2xl"
        aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[.3em] text-[#F6C56B]">
            <Eye className="size-4" aria-hidden="true" /> Experiencia interactiva de EXO
          </div>
          <h2 id="espejos-title" className="font-display text-4xl font-semibold uppercase leading-tight tracking-wide sm:text-6xl">
            El gabinete de los espejos
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#F6ECD3]/75 sm:text-lg">
            En un palacio olvidado, seis seres del folclore ruso quedaron atrapados en espejos encantados.
            Encuentra las parejas para romper el hechizo y despertar el relato oculto.
          </p>
        </div>

        <div className="relative mx-auto mt-10 max-w-5xl overflow-hidden border border-[#F0CD79]/45 bg-[#092C48]/65 p-3 shadow-[0_30px_80px_rgba(0,0,0,.38)] sm:p-7">
          <div className="pointer-events-none absolute inset-2 border border-[#F0CD79]/20" aria-hidden="true" />
          <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#F0CD79]/25 pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-[#F6C56B]" aria-hidden="true" />
              <p className="font-display text-xs uppercase tracking-wider text-[#F6ECD3]">
                {won ? 'El hechizo se ha roto' : 'Encuentra seis parejas'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-display text-xs tabular-nums text-[#F6ECD3]/75" aria-live="polite">
                {matched.length}/6 espejos · {turns} intentos
              </span>
              <button type="button" onClick={restart}
                className="inline-flex min-h-10 items-center gap-2 border border-[#F6ECD3]/35 px-3 font-display text-xs uppercase tracking-wider transition-colors hover:bg-[#F6ECD3]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6C56B]">
                <RotateCcw className="size-4" aria-hidden="true" /> Reiniciar
              </button>
            </div>
          </div>

          <div className="relative">
            {dust.map((p, i) => (
              <motion.span key={i} className="pointer-events-none absolute z-0 size-[3px] rounded-full bg-[#F6C56B]"
                style={{ left: p.x + '%', top: p.y + '%', boxShadow: '0 0 9px 2px #F6C56B70' }}
                animate={reduced ? { opacity: .25 } : { opacity: [0, .75, 0], y: [-5, -24] }}
                transition={{ duration: p.duration, delay: p.delay, repeat: reduced ? 0 : Infinity, ease: 'easeOut' }}
                aria-hidden="true" />
            ))}

            <div className="relative z-10 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-4" role="group"
              aria-label="Doce espejos: encuentra dos personajes iguales">
              {cards.map((card, index) => {
                const guardian = guardians[card.pair]
                const visible = opened.includes(card.id) || matched.includes(card.pair)
                const found = matched.includes(card.pair)
                return (
                  <motion.button key={card.id} type="button"
                    disabled={found || opened.includes(card.id) || lock}
                    onClick={() => selectCard(card)}
                    aria-label={found ? guardian.name + ' encontrado' : visible ? guardian.name + ', espejo revelado' : 'Espejo oculto ' + (index + 1)}
                    aria-pressed={visible}
                    whileHover={!reduced && !visible ? { y: -4, scale: 1.02 } : undefined}
                    whileTap={!reduced && !visible ? { scale: .97 } : undefined}
                    className="group relative aspect-[.78] min-w-0 cursor-pointer [perspective:950px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6C56B] disabled:cursor-default sm:aspect-[.86]">
                    <motion.div className="relative h-full w-full"
                      animate={{ rotateY: visible ? 180 : 0 }}
                      transition={{ duration: reduced ? 0 : .65, ease: [0.22, 1, .36, 1] }}
                      style={{ transformStyle: 'preserve-3d' }}>
                      <div className="absolute inset-0 flex items-center justify-center overflow-hidden border border-[#EEC57A]/70 bg-[#071C36]"
                        style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
                        <div className="pointer-events-none absolute inset-1.5 border border-[#EEC57A]/30 sm:inset-2.5" />
                        <div className="pointer-events-none absolute inset-0 opacity-20"
                          style={{ backgroundImage: 'url(/textures/exo-folklore.png)', backgroundSize: '140px 150px' }} />
                        <svg viewBox="0 0 120 150" className="absolute inset-0 h-full w-full" aria-hidden="true">
                          <path d="M60 12 L105 75 L60 138 L15 75 Z M60 29 L91 75 L60 121 L29 75 Z"
                            fill="none" stroke="#F6C56B" strokeOpacity=".67" strokeWidth="1.5" />
                          <path d="M60 35 V115 M25 75 H95" stroke="#F6C56B" opacity=".35"/>
                          <path d="M60 48 L79 75 L60 102 L41 75 Z" fill="#123E55" stroke="#F6C56B" strokeWidth="2"/>
                        </svg>
                        <span className="relative font-display text-2xl font-semibold text-[#F6ECD3]/90 sm:text-4xl">?</span>
                        <span className="absolute bottom-2 text-[9px] tracking-widest text-[#F6ECD3]/65">EXO</span>
                      </div>
                      <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden border p-2"
                        style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                          borderColor: found ? guardian.color : '#F6ECD3A0',
                          background: 'radial-gradient(circle at 50% 45%, ' + guardian.color + '36, #071B33 72%)',
                          boxShadow: found ? 'inset 0 0 25px ' + guardian.color + '33, 0 0 18px ' + guardian.color + '77' : 'none' }}>
                        <div className="relative aspect-[3/4] w-full max-w-[155px] flex-1">
                          <Image src={guardian.image} alt="" fill sizes="(min-width:640px) 155px, 30vw"
                            className="object-contain drop-shadow-[0_0_9px_rgba(255,241,196,.38)]"
                            style={{ maskImage: 'radial-gradient(ellipse 72% 73% at 50% 50%,black 58%, transparent 100%)' }} />
                        </div>
                        <span className="mb-1 block max-w-full truncate text-center font-display text-[9px] font-medium uppercase leading-tight text-[#F6ECD3] sm:text-xs">
                          {guardian.name}
                        </span>
                        <span className="text-xs" style={{ color: guardian.color }} aria-hidden="true">{guardian.symbol}</span>
                      </div>
                    </motion.div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {showInstructions && !won && (
              <motion.p key="instructions" className="relative mt-5 text-center text-xs leading-relaxed text-[#F6ECD3]/70"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Toca dos espejos para descubrirlos. Si contienen el mismo personaje, quedarán iluminados.
              </motion.p>
            )}
            {newestMatch !== null && !won && (
              <motion.div key={newestMatch} className="relative mt-5 flex items-center justify-center gap-2 text-center"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}>
                <span className="text-xl" style={{ color: guardians[newestMatch].color }}>{guardians[newestMatch].symbol}</span>
                <p className="font-serif text-sm italic text-[#F6ECD3]/85">{guardians[newestMatch].clue}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {won && (
            <motion.div key={'ending-' + seed} className="relative mx-auto mt-9 max-w-5xl overflow-hidden border border-[#F6C56B]/70 bg-[#092D49] px-5 py-9 text-center sm:px-10 sm:py-12"
              initial={{ opacity: 0, y: 35, scale: .95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: .8 }}>
              <div className="pointer-events-none absolute inset-2 border border-[#F6C56B]/30" aria-hidden="true" />
              <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(246,197,108,.2),transparent_60%)]"
                animate={reduced ? undefined : { opacity: [.2, .75, .2] }}
                transition={{ duration: 3.5, repeat: Infinity }} />
              <Crown className="relative mx-auto size-8 text-[#F6C56B]" aria-hidden="true" />
              <p className="relative mt-3 font-display text-xs uppercase tracking-[.2em] text-[#F6C56B]">Los seis espejos han despertado</p>
              <h3 className="relative mt-4 font-display text-2xl font-semibold uppercase sm:text-4xl">La última historia del espejo</h3>
              <p className="relative mx-auto mt-6 max-w-2xl font-serif text-base leading-8 text-[#F6ECD3]/90 sm:text-xl sm:leading-9">{first.ending}</p>
              <p className="relative mx-auto mt-4 max-w-xl text-sm italic" style={{ color: first.color }}>
                El primer ser que liberaste fue {first.name}. Su reflejo eligió esta historia.
              </p>
              <button type="button" onClick={restart}
                className="relative mt-7 inline-flex min-h-11 items-center gap-2 border border-[#F6C56B] px-5 font-display text-xs font-semibold uppercase tracking-wider text-[#F6C56B] transition-colors hover:bg-[#F6C56B]/15">
                Volver a entrar al gabinete <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Eye, Puzzle, RotateCcw, Sparkles, X } from 'lucide-react'
import type { Illustration } from '@/lib/content'

const GRID = 3
const COUNT = GRID * GRID

const motivation: Record<string, string> = {
  'baba-yaga': 'El bosque recompensa a quien se atreve a aprender de sus pruebas.',
  'portada-exo': 'Ningún destino se conquista sin dar primero un paso valiente.',
  vasilisa: 'Confía en tu luz interior: incluso en la oscuridad puedes encontrar el camino.',
  'pajaro-de-fuego': 'Atrévete a brillar, aunque el mundo parezca inmenso.',
  koschei: 'El verdadero poder está en superar tus propios miedos.',
  'lobo-gris': 'Avanza con lealtad y valentía: nunca sabes quién encontrará fuerza en ti.',
}

const characterName: Record<string, string> = {
  'portada-exo': 'Iván Príncipe',
  'baba-yaga': 'Baba Yagá',
  vasilisa: 'Vasilisa',
  'pajaro-de-fuego': 'Pájaro de Fuego',
  koschei: 'Koschéi el Inmortal',
  'lobo-gris': 'Lobo Gris',
}

function shuffledPieces(): number[] {
  const values = Array.from({ length: COUNT }, (_, i) => i)
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  if (values.every((piece, index) => piece === index)) {
    ;[values[0], values[1]] = [values[1], values[0]]
  }
  return values
}

function PuzzleBoard({
  illustration,
  onView,
}: {
  illustration: Illustration
  onView: () => void
}) {
  const reduced = useReducedMotion() ?? false
  const [pieces, setPieces] = useState(shuffledPieces)
  const [selected, setSelected] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const [solved, setSolved] = useState(false)
  const ratio = illustration.width / illustration.height
  const title = characterName[illustration.id] ?? illustration.title

  const exchange = (from: number, to: number) => {
    if (solved || from === to) {
      setSelected(null)
      return
    }
    const next = [...pieces]
    ;[next[from], next[to]] = [next[to], next[from]]
    setPieces(next)
    setMoves((value) => value + 1)
    setSelected(null)
    if (next.every((piece, index) => piece === index)) setSolved(true)
  }

  const choose = (index: number) => {
    if (solved) return
    if (selected === null) setSelected(index)
    else if (selected === index) setSelected(null)
    else exchange(selected, index)
  }

  const restart = () => {
    setPieces(shuffledPieces())
    setSelected(null)
    setMoves(0)
    setSolved(false)
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-lg flex-wrap items-center justify-between gap-2 text-[#F6ECD3]">
        <p className="font-display text-[0.67rem] uppercase tracking-[0.16em]">
          Rompecabezas · 9 piezas · {moves} movimientos
        </p>
        <button type="button" onClick={restart} className="inline-flex items-center gap-2 border border-[#F6ECD3]/40 px-3 py-2 text-xs hover:bg-[#F6ECD3]/10 focus-visible:outline-2 focus-visible:outline-[#FBB728]">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reiniciar
        </button>
      </div>
      <p className="max-w-lg text-center text-xs text-[#F6ECD3]/75">
        Toca dos piezas para intercambiarlas. Con mouse también puedes arrastrarlas. Ordena toda la ilustración para descubrir un mensaje.
      </p>
      <div
        className="relative w-full max-w-lg"
        style={{
          aspectRatio: String(ratio),
          maxHeight: 'min(60vh, 690px)',
          width: 'min(100%, ' + Math.round(58 * ratio) + 'vh)',
        }}
      >
        <div
          role="group"
          aria-label={'Rompecabezas de ' + title + ', nueve piezas'}
          className="grid h-full w-full grid-cols-3 grid-rows-3 overflow-hidden border-[3px] border-[#FBB728]/85 bg-[#062D4B] shadow-[0_0_45px_rgba(251,183,40,0.17)]"
        >
          {pieces.map((piece, position) => {
            const x = piece % GRID
            const y = Math.floor(piece / GRID)
            return (
              <button
                key={position}
                type="button"
                draggable={!solved}
                onClick={() => choose(position)}
                onDragStart={(event) => {
                  if (solved) return event.preventDefault()
                  event.dataTransfer.setData('text/plain', String(position))
                  event.dataTransfer.effectAllowed = 'move'
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const from = Number(event.dataTransfer.getData('text/plain'))
                  if (Number.isInteger(from) && from >= 0 && from < COUNT) exchange(from, position)
                }}
                aria-label={'Pieza en la posición ' + (position + 1) + (selected === position ? ', seleccionada' : '')}
                aria-pressed={selected === position}
                disabled={solved}
                className={'relative cursor-pointer overflow-hidden border border-[#F6ECD3]/40 transition-[box-shadow,border-color] duration-150 focus-visible:z-10 focus-visible:outline-4 focus-visible:outline-[#FBB728] ' +
                  (selected === position ? 'z-10 border-[#FBB728] shadow-[inset_0_0_0_4px_#FBB728,0_0_14px_#FBB728]' : 'hover:z-10 hover:border-[#FBB728]')}
                style={{
                  backgroundImage: 'url("' + illustration.src + '")',
                  backgroundSize: '300% 300%',
                  backgroundPosition: (x * 50) + '% ' + (y * 50) + '%',
                  backgroundRepeat: 'no-repeat',
                  backgroundColor: '#062D4B',
                  touchAction: 'manipulation',
                }}
              >
                <span className="sr-only">Mover esta pieza</span>
              </button>
            )
          })}
        </div>

        <AnimatePresence>
          {solved && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={reduced ? false : { opacity: 0, scale: 0.78, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-[#062D4B]/95 px-5 py-6 text-center text-[#F6ECD3] backdrop-blur-md"
            >
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: reduced ? 0 : 0.85, type: 'spring' }}
                className="relative size-28 shrink-0 rounded-full border-2 border-[#FBB728] bg-[#1770AC] shadow-[0_0_48px_rgba(251,183,40,0.5)] sm:size-36"
              >
                <Image src={illustration.src} alt="" fill sizes="144px" className="rounded-full object-contain p-1" />
              </motion.div>
              {!reduced && Array.from({ length: 12 }, (_, i) => (
                <motion.span
                  key={i}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 size-1.5 rotate-45 bg-[#FBB728] shadow-[0_0_12px_#FBB728]"
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], x: Math.cos(i * Math.PI / 6) * 160, y: Math.sin(i * Math.PI / 6) * 160, scale: [0, 1.7, 0] }}
                  transition={{ duration: 1.5, delay: 0.1 + i * 0.045 }}
                />
              ))}
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.45 }}
                className="relative z-10"
              >
                <Sparkles className="mx-auto mb-2 size-6 text-[#FBB728]" aria-hidden="true" />
                <p className="font-display text-[0.65rem] uppercase tracking-[0.24em] text-[#FBB728]">¡Has descubierto la magia!</p>
                <h3 className="mt-1 font-display text-xl font-semibold uppercase sm:text-2xl">{title}</h3>
                <blockquote className="mx-auto mt-3 max-w-sm text-sm italic leading-relaxed sm:text-base">
                  “{motivation[illustration.id] ?? 'Cada reto completado demuestra lo lejos que puedes llegar.'}”
                </blockquote>
                <p className="mt-2 text-[0.65rem] text-[#F6ECD3]/65">Mensaje de motivación inspirado en el personaje</p>
              </motion.div>
              <div className="relative z-10 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={restart} className="border border-[#FBB728] px-3 py-2 text-xs font-semibold uppercase hover:bg-[#FBB728]/20">Jugar otra vez</button>
                <button type="button" onClick={onView} className="border border-[#F6ECD3]/60 px-3 py-2 text-xs font-semibold uppercase hover:bg-[#F6ECD3]/15">Ver ilustración</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function IllustrationExperience({
  illustration,
  onClose,
  onPrevious,
  onNext,
}: {
  illustration: Illustration
  onClose: () => void
  onPrevious: () => void
  onNext: () => void
}) {
  const reduced = useReducedMotion() ?? false
  const [mode, setMode] = useState<'view' | 'puzzle'>('view')
  const title = characterName[illustration.id] ?? illustration.title
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={'Ilustración y rompecabezas de ' + title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-[#062D4B]/98 text-[#F6ECD3] backdrop-blur lg:flex-row"
    >
      <div className="relative flex min-h-[55vh] flex-1 flex-col items-center justify-center px-4 pb-6 pt-20 sm:px-8 lg:min-h-0 lg:py-12">
        {mode === 'view' ? (
          <motion.div
            key="full-art"
            initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.6 }}
            className="relative h-[55vh] w-full max-w-4xl sm:h-[65vh] lg:h-[80vh]"
          >
            <Image
              src={illustration.src}
              alt={'Ilustración completa de ' + title}
              fill
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-contain"
              priority
            />
          </motion.div>
        ) : (
          <PuzzleBoard key={illustration.id} illustration={illustration} onView={() => setMode('view')} />
        )}
      </div>
      <aside className="flex w-full shrink-0 flex-col gap-5 border-t border-[#F6ECD3]/15 p-6 lg:w-[23rem] lg:justify-center lg:border-l lg:border-t-0 lg:p-9">
        <p className="font-display text-xs uppercase tracking-[0.24em] text-[#FBB728]">EXO · Galería encantada</p>
        <h2 className="font-display text-3xl font-semibold uppercase">{title}</h2>
        <p className="text-sm leading-relaxed text-[#F6ECD3]/75">
          {mode === 'view' ? 'Observa cada detalle de la ilustración original o conviértela en un rompecabezas mágico.' : 'Reconstruye la imagen intercambiando las nueve piezas. Al completarla, descubrirás un mensaje especial de este personaje.'}
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'view' ? 'puzzle' : 'view')}
            className="flex items-center justify-center gap-2 bg-[#FBB728] px-4 py-3 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#062D4B] transition-colors hover:bg-[#F6ECD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBB728]"
          >
            {mode === 'view' ? <Puzzle className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            {mode === 'view' ? 'Jugar rompecabezas' : 'Ver ilustración completa'}
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-[#F6ECD3]/15 pt-5">
          <button type="button" onClick={onPrevious} className="flex size-12 items-center justify-center border border-[#F6ECD3]/30 hover:bg-[#B50755]" aria-label="Ilustración anterior">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={onNext} className="flex size-12 items-center justify-center border border-[#F6ECD3]/30 hover:bg-[#B50755]" aria-label="Ilustración siguiente">
            <ChevronRight className="size-5" />
          </button>
          <span className="ml-2 text-xs text-[#F6ECD3]/60">Selecciona otra carta</span>
        </div>
      </aside>
      <button
        type="button"
        autoFocus
        onClick={onClose}
        className="absolute right-4 top-4 z-30 flex size-12 items-center justify-center border border-[#F6ECD3]/40 bg-[#062D4B]/80 hover:bg-[#B50755]"
        aria-label="Cerrar visor y rompecabezas"
      >
        <X className="size-5" />
      </button>
    </motion.div>
  )
}

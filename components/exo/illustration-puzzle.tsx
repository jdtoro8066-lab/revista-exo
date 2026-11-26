'use client'

import Image from 'next/image'
import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Eye, Puzzle, RotateCcw, Sparkles, X } from 'lucide-react'
import type { Illustration } from '@/lib/content'
import { FolkloreCinematicArt, characterBackground } from './folklore-cinematic-art'
import { KoscheiIllustrationPortal } from './koschei-illustration-portal'

const GRID = 3
const COUNT = GRID * GRID
const TEXTURE = '/textures/exo-folklore.png'
const MOSAIC_COLORS = ['#B50755', '#F25D07', '#FBB728', '#F6ECD3', '#2D9EC8', '#1770AC', '#03738C']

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
  const boardRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<{ from: number; x: number; y: number; dragging: boolean } | null>(null)
  const suppressClick = useRef(false)
  const [drag, setDrag] = useState<{ piece: number; x: number; y: number; over: number | null } | null>(null)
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

  // Pointer events work on both touch screens and computers. We capture the
  // pointer so dragging remains reliable even after leaving the first tile.
  const positionAt = (clientX: number, clientY: number): number | null => {
    const rect = boardRef.current?.getBoundingClientRect()
    if (!rect || clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return null
    const col = Math.min(GRID - 1, Math.floor(((clientX - rect.left) / rect.width) * GRID))
    const row = Math.min(GRID - 1, Math.floor(((clientY - rect.top) / rect.height) * GRID))
    return row * GRID + col
  }

  const onPieceDown = (event: PointerEvent<HTMLButtonElement>, position: number) => {
    if (solved || (event.pointerType === 'mouse' && event.button !== 0)) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointerRef.current = { from: position, x: event.clientX, y: event.clientY, dragging: false }
    suppressClick.current = false
  }

  const onPieceMove = (event: PointerEvent<HTMLButtonElement>) => {
    const start = pointerRef.current
    if (!start || solved) return
    if (!start.dragging && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) return
    start.dragging = true
    const bounds = boardRef.current?.getBoundingClientRect()
    if (!bounds) return
    setDrag({
      piece: pieces[start.from],
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      over: positionAt(event.clientX, event.clientY),
    })
  }

  const onPieceUp = (event: PointerEvent<HTMLButtonElement>) => {
    const start = pointerRef.current
    if (!start) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    pointerRef.current = null
    if (start.dragging) {
      const destination = positionAt(event.clientX, event.clientY)
      suppressClick.current = true
      if (destination !== null) exchange(start.from, destination)
    }
    setDrag(null)
  }

  const onPieceCancel = () => {
    pointerRef.current = null
    setDrag(null)
  }

  const restart = () => {
    setPieces(shuffledPieces())
    setSelected(null)
    setMoves(0)
    setSolved(false)
    setDrag(null)
    pointerRef.current = null
  }

  const correct = pieces.map((piece, index) => piece === index)

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[#F6ECD3]">
        <p className="font-display text-[0.7rem] uppercase tracking-[0.15em]">
          Rompecabezas · 9 piezas · {moves} movimientos
        </p>
        <button type="button" onClick={restart} className="inline-flex items-center gap-2 border border-[#F6ECD3]/40 px-3 py-2 text-xs hover:bg-[#F6ECD3]/10 focus-visible:outline-2 focus-visible:outline-[#FBB728]">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Mezclar de nuevo
        </button>
      </div>
      <p className="text-xs leading-relaxed text-[#F6ECD3]/75">
        <strong className="text-[#FBB728]">Celular:</strong> arrastra una pieza con el dedo o toca dos piezas para intercambiarlas.
        {' '}<strong className="text-[#FBB728]">PC:</strong> mantén clic izquierdo y arrastra, o haz dos clics.
      </p>
      <div className="flex w-full flex-col items-center gap-6 xl:flex-row xl:items-center xl:justify-center xl:gap-6">
        <div className="w-full min-w-0 flex-1">
          <p className="mb-2 text-center font-display text-[0.66rem] uppercase tracking-[0.22em] text-[#FBB728]">01 / Mueve las piezas</p>
          <div
            className="relative mx-auto w-full max-w-[420px] select-none"
            style={{ aspectRatio: String(ratio), touchAction: 'none' }}
          >
            <div
              ref={boardRef}
              role="group"
              aria-label={'Rompecabezas de ' + title + ', nueve piezas movibles'}
              className="relative grid h-full w-full grid-cols-3 grid-rows-3 overflow-hidden border-[3px] border-[#FBB728]/85 bg-[#062D4B] shadow-[0_0_45px_rgba(251,183,40,0.17)]"
              style={{ touchAction: 'none' }}
            >
              {pieces.map((piece, position) => {
                const x = piece % GRID
                const y = Math.floor(piece / GRID)
                return (
                  <button
                    key={position}
                    type="button"
                    onPointerDown={(event) => onPieceDown(event, position)}
                    onPointerMove={onPieceMove}
                    onPointerUp={onPieceUp}
                    onPointerCancel={onPieceCancel}
                    onClick={() => {
                      if (suppressClick.current) {
                        suppressClick.current = false
                        return
                      }
                      choose(position)
                    }}
                    aria-label={'Pieza ' + (piece + 1) + ', casilla ' + (position + 1) + (selected === position ? ', seleccionada' : '')}
                    aria-pressed={selected === position}
                    disabled={solved}
                    className={'relative cursor-grab overflow-hidden border border-[#F6ECD3]/45 transition-[box-shadow,border-color] duration-150 active:cursor-grabbing focus-visible:z-10 focus-visible:outline-4 focus-visible:outline-[#FBB728] ' +
                      (selected === position ? 'z-10 border-[#FBB728] shadow-[inset_0_0_0_4px_#FBB728,0_0_14px_#FBB728]' : 'hover:z-10 hover:border-[#FBB728]') +
                      (drag && drag.over === position ? ' ring-4 ring-inset ring-[#FBB728]' : '')}
                    style={{
                      backgroundImage: 'url("' + illustration.src + '"), linear-gradient(#1770AC55, #062D4B55), url("' + TEXTURE + '")',
                      backgroundSize: '300% 300%, 100% 100%, 135px 152px',
                      backgroundPosition: (x * 50) + '% ' + (y * 50) + '%, center, center',
                      backgroundRepeat: 'no-repeat, no-repeat, repeat',
                      backgroundColor: '#1770AC',
                      touchAction: 'none',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                    }}
                  >
                    <span className="sr-only">Toca o arrastra esta pieza</span>
                  </button>
                )
              })}
              {drag && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30 border-2 border-[#FBB728] opacity-90 shadow-[0_0_24px_rgba(251,183,40,0.6)]"
                  style={{
                    width: '33.333%',
                    height: '33.333%',
                    left: drag.x,
                    top: drag.y,
                    transform: 'translate(-50%, -50%) scale(0.95)',
                    backgroundImage: 'url("' + illustration.src + '"), url("' + TEXTURE + '")',
                    backgroundSize: '300% 300%, 125px 140px',
                    backgroundPosition: ((drag.piece % GRID) * 50) + '% ' + (Math.floor(drag.piece / GRID) * 50) + '%, center',
                    backgroundColor: '#1770AC',
                  }}
                />
              )}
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
                  className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-[#062D4B]/95 px-5 py-6 text-center text-[#F6ECD3] backdrop-blur-md"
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
        <div className="w-full min-w-0 flex-1">
          <p className="mb-2 text-center font-display text-[0.66rem] uppercase tracking-[0.22em] text-[#FBB728]">02 / La imagen que construyes</p>
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden border-[3px] border-[#F6ECD3]/50 bg-[#03738C] shadow-[0_0_35px_rgba(45,158,200,0.18)]" style={{ aspectRatio: String(ratio) }}>
            <div aria-hidden="true" className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("' + TEXTURE + '")', backgroundSize: '170px 190px' }} />
            <Image src={illustration.src} alt={'Referencia completa de ' + title} fill sizes="(min-width: 1280px) 34vw, 75vw" className="object-contain opacity-35" />
            {/* Each correct tile is revealed in a color-block mosaic inspired by the supplied video. */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
              {correct.map((isCorrect, position) => {
                const x = position % GRID
                const y = Math.floor(position / GRID)
                return (
                  <div key={position} className="relative overflow-hidden border border-[#F6ECD3]/30">
                    <motion.div
                      className="absolute inset-0"
                      animate={{ scaleY: isCorrect ? 0 : 1 }}
                      initial={false}
                      transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : position * 0.025, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: MOSAIC_COLORS[(position + 2) % MOSAIC_COLORS.length], transformOrigin: position % 2 ? 'bottom' : 'top' }}
                    >
                      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'url("' + TEXTURE + '")', backgroundSize: '135px 152px' }} />
                    </motion.div>
                    {isCorrect && (
                      <motion.div
                        className="pointer-events-none absolute inset-0"
                        initial={reduced ? false : { opacity: 0, scale: 0.87 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: reduced ? 0 : 0.55 }}
                        style={{
                          backgroundImage: 'url("' + illustration.src + '")',
                          backgroundSize: '300% 300%',
                          backgroundPosition: (x * 50) + '% ' + (y * 50) + '%',
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="mx-auto mt-3 flex max-w-[420px] items-center justify-between gap-3 text-xs text-[#F6ECD3]/80">
            <span>Referencia visual + mosaico que se revela</span>
            <span className="shrink-0 font-display text-[#FBB728]">{correct.filter(Boolean).length} / 9</span>
          </div>
        </div>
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
  const [mode, setMode] = useState<'view' | 'puzzle' | 'portal'>(illustration.id === 'koschei' ? 'portal' : 'view')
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
        {mode === 'view' || mode === 'portal' ? (
          <motion.div
            key="full-art"
            initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.6 }}
            className="relative h-[55vh] w-full max-w-4xl sm:h-[65vh] lg:h-[80vh]"
          >
            {mode === 'portal' && illustration.id === 'koschei' ? (
              <KoscheiIllustrationPortal src={illustration.src} alt={'Ilustración completa de ' + title} />
            ) : (
              <>
                <div className="absolute inset-0" style={{ backgroundColor: characterBackground(illustration.id) }} />
                <FolkloreCinematicArt
                  id={illustration.id}
                  src={illustration.src}
                  alt={'Ilustración completa de ' + title}
                  sizes="(min-width: 1024px) 70vw, 100vw"
                  expanded
                />
              </>
            )}
          </motion.div>
        ) : (
          <PuzzleBoard key={illustration.id} illustration={illustration} onView={() => setMode('view')} />
        )}
      </div>
      <aside className="flex w-full shrink-0 flex-col gap-5 border-t border-[#F6ECD3]/15 p-6 lg:w-[23rem] lg:justify-center lg:border-l lg:border-t-0 lg:p-9">
        <p className="font-display text-xs uppercase tracking-[0.24em] text-[#FBB728]">EXO · Galería encantada</p>
        <h2 className="font-display text-3xl font-semibold uppercase">{title}</h2>
        <p className="text-sm leading-relaxed text-[#F6ECD3]/75">
          {mode === 'portal' ? 'Experimento exclusivo: la ilustración original de Koschéi flota entre arcos, niebla y árboles en distintas capas. Mueve el cursor o el dedo para observar la profundidad.' : mode === 'view' ? 'Observa cada detalle de la ilustración original o conviértela en un rompecabezas mágico.' : 'Reconstruye la imagen intercambiando las nueve piezas. Al completarla, descubrirás un mensaje especial de este personaje.'}
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'puzzle' ? (illustration.id === 'koschei' ? 'portal' : 'view') : 'puzzle')}
            className="flex items-center justify-center gap-2 bg-[#FBB728] px-4 py-3 font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#062D4B] transition-colors hover:bg-[#F6ECD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBB728]"
          >
            {mode !== 'puzzle' ? <Puzzle className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            {mode !== 'puzzle' ? 'Jugar rompecabezas' : illustration.id === 'koschei' ? 'Volver al portal' : 'Ver ilustración completa'}
          </button>
        </div>
        {illustration.id === 'koschei' && mode !== 'puzzle' && (
          <button type="button"
            onClick={() => setMode(mode === 'portal' ? 'view' : 'portal')}
            className="flex min-h-11 items-center justify-center gap-2 border border-[#FBB728]/60 px-4 py-3 font-display text-xs uppercase tracking-wider text-[#FBB728] transition-colors hover:bg-[#FBB728]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBB728]">
            <Sparkles className="size-4" aria-hidden="true" />
            {mode === 'portal' ? 'Ver ilustración original sin efecto' : 'Entrar al portal de Koschéi'}
          </button>
        )}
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

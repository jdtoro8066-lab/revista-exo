'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, MoveHorizontal, MousePointer2, Smartphone, Sparkles } from 'lucide-react'

// A visual EXO-specific storyboard for testing horizontal mouse scrubbing.
// The tutorial uses a purpose-made animated video. No such video exists in
// the EXO repository yet; this prototype makes the interaction testable without
// presenting unrelated placeholder footage as if it were the final animation.
const SCENES = [
  { id: 'vasilisa', image: '/illustrations/vasilisa.png', label: 'Vasilisa', title: 'La luz del bosque', color: '#B50755' },
  { id: 'pajaro', image: '/illustrations/pajaro-de-fuego.png', label: 'Pájaro de Fuego', title: 'El despertar del fuego', color: '#D48D23' },
  { id: 'koschei', image: '/illustrations/koschei.png', label: 'Koschéi', title: 'El reino inmortal', color: '#03738C' },
] as const

function sceneOpacity(progress: number, index: number) {
  const point = index / (SCENES.length - 1)
  return Math.max(0, 1 - Math.abs(progress - point) * (SCENES.length - 1))
}

export default function MouseScrubPreview() {
  const stageRef = useRef<HTMLDivElement>(null)
  const target = useRef(0)
  const position = useRef(0)
  const [progress, setProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const updateTarget = useCallback((next: number) => {
    target.current = Math.max(0, Math.min(1, next))
  }, [])

  useEffect(() => {
    let frame = 0
    const animate = () => {
      const next = position.current + (target.current - position.current) * 0.16
      position.current = Math.abs(next - target.current) < 0.0003 ? target.current : next
      setProgress(previous => Math.abs(previous - position.current) >= 0.0004 ? position.current : previous)
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' && !dragging) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (rect?.width) updateTarget((event.clientX - rect.left) / rect.width)
  }
  const currentIndex = Math.min(SCENES.length - 1, Math.round(progress * (SCENES.length - 1)))
  const active = SCENES[currentIndex]

  return (
    <main className="min-h-svh bg-[#041928] text-[#F6ECD3]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 md:px-8">
        <a href="/" className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-[#F6ECD3]/80 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden="true" /> Volver a EXO
        </a>
        <span className="border border-[#FBB728]/50 px-3 py-1.5 font-display text-[0.65rem] uppercase tracking-[0.2em] text-[#FBB728]">
          Solo prueba · No publicado en EXO
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerMove={move}
        onPointerDown={event => {
          if (event.pointerType === 'touch') {
            setDragging(true)
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          move(event)
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative isolate mx-auto h-[min(78svh,850px)] min-h-[500px] w-full max-w-[1600px] cursor-ew-resize select-none overflow-hidden border-y border-[#FBB728]/35 bg-[#091C31]"
        style={{ touchAction: 'pan-y' }}
        aria-label="Escena de prueba: mueve el cursor horizontalmente para cambiar de momento del relato"
      >
        {/* Scenes blend as if the pointer were scrubbing a three-part film. */}
        {SCENES.map((scene, index) => {
          const opacity = sceneOpacity(progress, index)
          const pan = (progress - index / (SCENES.length - 1)) * -65
          return (
            <div key={scene.id} className="pointer-events-none absolute inset-0" style={{ opacity }}>
              <div className="absolute inset-0" style={{ transform: `translate3d(${pan}px,0,0) scale(1.12)`, willChange: 'transform' }}>
                <Image
                  src={scene.image}
                  alt=""
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  className="object-cover object-center"
                />
              </div>
              <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, #041928e8 0%, #041928aa 35%, transparent 85%), linear-gradient(0deg, #041928dc, transparent 45%), linear-gradient(180deg, #04192844, transparent 30%)` }} />
            </div>
          )
        })}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-25" style={{ backgroundImage: "url('/textures/exo-folklore.png')", backgroundSize: '230px 260px' }} />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/3 size-[330px] rotate-45 border border-[#FBB728]/25 md:size-[500px]" style={{ transform: `translateX(${(progress - 0.5) * -70}px) rotate(45deg)` }} />

        <div className="pointer-events-none absolute left-6 right-6 top-10 md:left-16 md:top-16">
          <p className="inline-flex items-center gap-2 border border-[#FBB728]/70 bg-[#041928]/65 px-3 py-2 font-display text-xs uppercase tracking-[0.2em] text-[#FBB728]">
            <Sparkles className="size-4" aria-hidden="true" /> EXO — Rusia
          </p>
          <h1 className="mt-7 max-w-xl font-display text-4xl font-semibold uppercase leading-tight drop-shadow-[0_2px_15px_rgba(0,0,0,0.65)] md:text-6xl">
            Tu movimiento <span className="text-[#FBB728]">cuenta la historia</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F6ECD3]/90 md:text-lg">
            Desliza de izquierda a derecha para descubrir cómo cambia el relato.
          </p>
        </div>

        <div className="pointer-events-none absolute bottom-24 left-6 right-6 flex items-center justify-between gap-3 md:bottom-28 md:left-16 md:right-16">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xs font-medium uppercase tracking-[0.25em] text-[#FBB728]">Momento {String(currentIndex + 1).padStart(2, '0')} / 03</span>
            <span className="font-display text-lg font-semibold uppercase tracking-[0.08em] text-[#F6ECD3] md:text-2xl">{active.title}</span>
            <span className="text-sm text-[#F6ECD3]/70">{active.label}</span>
          </div>
          <div className="hidden items-center gap-2 border border-[#F6ECD3]/40 bg-[#041928]/60 px-4 py-2 text-xs uppercase tracking-[0.12em] md:inline-flex">
            <MoveHorizontal className="size-4" aria-hidden="true" /> Mueve el mouse
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-12 left-6 right-6 h-[2px] bg-[#F6ECD3]/40 md:bottom-14 md:left-16 md:right-16">
          <div className="h-full bg-[#FBB728]" style={{ width: `${progress * 100}%` }} />
          <div className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#FBB728] shadow-[0_0_18px_rgba(251,183,40,0.7)]" style={{ left: `${progress * 100}%` }} />
        </div>
        <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex justify-between text-[0.6rem] uppercase tracking-[0.18em] text-[#F6ECD3]/75 md:bottom-6 md:left-16 md:right-16">
          <span>Inicio</span><span>Final</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 md:grid-cols-[1fr_1.2fr] md:px-8">
        <div className="flex items-start gap-3 text-sm leading-relaxed text-[#F6ECD3]/75">
          <MousePointer2 className="mt-0.5 size-5 shrink-0 text-[#FBB728]" aria-hidden="true" />
          <p><strong className="text-[#F6ECD3]">Computador:</strong> recorre la escena con el cursor. <strong className="text-[#F6ECD3]">Celular:</strong> usa el control o desliza el dedo sobre la imagen.</p>
        </div>
        <label className="flex items-center gap-4">
          <Smartphone className="size-5 shrink-0 text-[#FBB728]" aria-hidden="true" />
          <span className="sr-only">Posición de la escena</span>
          <input type="range" min="0" max="100" step="1" value={Math.round(progress * 100)} onChange={event => updateTarget(Number(event.target.value) / 100)} aria-label="Recorrer la historia" className="w-full cursor-pointer accent-[#FBB728]" />
          <span className="w-12 text-right font-mono text-xs tabular-nums text-[#F6ECD3]/75">{Math.round(progress * 100)}%</span>
        </label>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-12 text-xs leading-relaxed text-[#F6ECD3]/55 md:px-8">
        Demostración de interacción con ilustraciones existentes de EXO. El ejemplo original del tutorial emplea un video animado preparado para scrub; para replicarlo exactamente, hace falta producir ese video. Esta prueba no cambia tu sitio de producción.
      </p>
    </main>
  )
}

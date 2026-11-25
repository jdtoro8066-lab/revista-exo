'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, Eye, MousePointer2, MoveHorizontal, RotateCcw, Smartphone } from 'lucide-react'

type Gaze = { x: number; y: number }

// Eye contours were measured on EXO's original 1448 x 2048 Vasilisa artwork.
// The eyes are not separated source layers: their movable irises are subtly
// reconstructed on a clipped overlay, leaving all other illustration pixels intact.
function VasilisaArtwork({ x, y, faceCloseUp = false }: Gaze & { faceCloseUp?: boolean }) {
  const viewBox = faceCloseUp ? '608 239 390 450' : '0 0 1448 2048'
  const dx = x * 6
  const dy = y * 3.2
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label={faceCloseUp ? 'Primer plano de Vasilisa con los ojos siguiendo el cursor' : 'Ilustración de cuerpo completo de Vasilisa con mirada interactiva'}
    >
      <defs>
        <clipPath id={faceCloseUp ? 'eye-left-close' : 'eye-left-full'}>
          <path d="M 746 401 Q 751 392 762 391 Q 773 390 781 402 Q 771 413 759 412 Q 751 411 746 401 Z" />
        </clipPath>
        <clipPath id={faceCloseUp ? 'eye-right-close' : 'eye-right-full'}>
          <path d="M 796 411 Q 802 405 813 405 Q 824 405 830 412 Q 822 423 809 422 Q 801 420 796 411 Z" />
        </clipPath>
      </defs>
      <image href="/illustrations/vasilisa.png" width="1448" height="2048" />
      <g clipPath={`url(#${faceCloseUp ? 'eye-left-close' : 'eye-left-full'})`}>
        <path d="M 745 401 Q 752 387 765 389 Q 780 392 782 403 Q 768 419 750 410 Z" fill="#c7dbd9" opacity="0.97" />
        <g transform={`translate(${dx} ${dy})`}>
          <ellipse cx="764" cy="403" rx="6.9" ry="8.2" fill="#5d4936" />
          <ellipse cx="765" cy="403" rx="3.7" ry="5.8" fill="#192e33" />
          <ellipse cx="762" cy="400" rx="1.8" ry="2.1" fill="#f7ede1" opacity="0.92" />
        </g>
      </g>
      <g clipPath={`url(#${faceCloseUp ? 'eye-right-close' : 'eye-right-full'})`}>
        <path d="M 795 412 Q 802 403 813 403 Q 827 405 832 412 Q 819 425 800 421 Z" fill="#d1d7ce" opacity="0.97" />
        <g transform={`translate(${dx} ${dy})`}>
          <ellipse cx="812" cy="414" rx="6.4" ry="7.7" fill="#68503b" />
          <ellipse cx="813" cy="414" rx="3.5" ry="5.4" fill="#1d2c33" />
          <ellipse cx="810.5" cy="411.5" rx="1.6" ry="2" fill="#fff4e9" opacity="0.9" />
        </g>
      </g>
      {/* Eyelid outlines keep the hand-painted character style on top. */}
      <path d="M 746 399 Q 757 388 772 394 Q 779 398 781 402" fill="none" stroke="#476a72" strokeWidth="2" opacity=".9" />
      <path d="M 797 409 Q 813 402 828 411" fill="none" stroke="#43636c" strokeWidth="2" opacity=".9" />
    </svg>
  )
}

export default function VasilisaGazePreview() {
  const areaRef = useRef<HTMLDivElement>(null)
  const desiredRef = useRef<Gaze>({ x: 0, y: 0 })
  const smoothRef = useRef<Gaze>({ x: 0, y: 0 })
  const [gaze, setGaze] = useState<Gaze>({ x: 0, y: 0 })
  const [tracking, setTracking] = useState(false)
  const reset = useCallback(() => {
    desiredRef.current = { x: 0, y: 0 }
    setTracking(false)
  }, [])

  useEffect(() => {
    let id = 0
    const tick = () => {
      const next = {
        x: smoothRef.current.x + (desiredRef.current.x - smoothRef.current.x) * 0.14,
        y: smoothRef.current.y + (desiredRef.current.y - smoothRef.current.y) * 0.14,
      }
      smoothRef.current = next
      setGaze(old => Math.abs(old.x - next.x) + Math.abs(old.y - next.y) > 0.003 ? next : old)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (event.clientX - rect.left) / rect.width
    const ny = (event.clientY - rect.top) / rect.height
    desiredRef.current = {
      x: Math.max(-1, Math.min(1, nx * 2 - 1)),
      y: Math.max(-1, Math.min(1, ny * 2 - 1)),
    }
    setTracking(true)
  }

  return (
    <main className="min-h-svh bg-[#061B32] text-[#F6ECD3]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-8">
        <a href="/" className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.18em] text-[#F6ECD3]/75 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden="true" /> Regresar a EXO
        </a>
        <span className="border border-[#FBB728]/55 px-3 py-2 font-display text-[0.65rem] uppercase tracking-[0.16em] text-[#FBB728]">
          Solo vista previa · No está en el sitio original
        </span>
      </div>

      <header className="mx-auto max-w-6xl px-5 pb-9 pt-9 md:px-8">
        <p className="flex items-center gap-2 font-display text-xs uppercase tracking-[0.26em] text-[#FF3528]">
          <Eye className="size-4" aria-hidden="true" /> Experimento con Vasilisa
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-tight md:text-6xl">Una mirada <span className="text-[#FBB728]">que te sigue</span></h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F6ECD3]/75 md:text-base">
          Mueve el cursor por el retrato: los ojos de Vasilisa seguirán tu posición. En el celular, mueve el dedo sobre la imagen. No se ha modificado ni separado la ilustración original.
        </p>
      </header>

      <section
        ref={areaRef}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={reset}
        className="relative mx-auto grid min-h-[540px] max-w-6xl grid-cols-1 overflow-hidden border-y border-[#FBB728]/35 bg-[#0A2845] md:min-h-[670px] md:grid-cols-[1.1fr_.8fr] md:border"
        style={{ touchAction: 'pan-y' }}
        aria-label="Prueba interactiva: mueve el puntero para que Vasilisa te mire"
      >
        <div className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "url('/textures/exo-folklore.png')", backgroundSize: '175px 195px' }} aria-hidden="true" />
        <div className="relative flex min-h-[470px] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_60%_45%,#235b79_0%,#0a2845_65%)] p-3 sm:p-7 md:min-h-[670px]">
          <div className="relative z-10 h-[460px] w-full max-w-[570px] sm:h-[590px] md:h-[610px]">
            <VasilisaArtwork {...gaze} faceCloseUp />
          </div>
          <span className="pointer-events-none absolute bottom-5 left-5 z-20 inline-flex items-center gap-2 border border-[#FBB728]/45 bg-[#061B32]/75 px-3 py-2 text-xs uppercase tracking-[0.12em] text-[#FBB728]">
            <MoveHorizontal className="size-4" aria-hidden="true" /> {tracking ? 'Vasilisa te está mirando' : 'Mueve el cursor'}
          </span>
        </div>

        <div className="relative flex min-h-[380px] flex-col justify-between border-t border-[#FBB728]/25 bg-[#071B2D]/80 p-5 sm:p-8 md:border-l md:border-t-0">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#FBB728]">
              <MousePointer2 className="size-4" aria-hidden="true" /> Mirada interactiva
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold uppercase md:text-3xl">Vasilisa</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6ECD3]/65">
              El rostro permanece fijo, mientras las pupilas reaccionan en tiempo real con un movimiento limitado y suavizado.
            </p>
            <div className="mx-auto mt-3 h-[240px] w-full max-w-[250px] sm:h-[300px] md:h-[340px]">
              <VasilisaArtwork {...gaze} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-[#F6ECD3]/15 pt-5">
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 border border-[#FBB728]/50 px-4 py-2 font-display text-xs uppercase tracking-widest text-[#FBB728] transition-colors hover:bg-[#FBB728]/10">
              <RotateCcw className="size-4" aria-hidden="true" /> Centrar mirada
            </button>
            <span className="inline-flex items-center gap-2 text-xs text-[#F6ECD3]/55">
              <Smartphone className="size-4" aria-hidden="true" /> Funciona con mouse y táctil
            </span>
          </div>
        </div>
      </section>

      <p className="mx-auto max-w-6xl px-5 py-8 text-xs leading-relaxed text-[#F6ECD3]/60 md:px-8">
        Prototipo de mirada con una ilustración plana: las pupilas están reconstruidas digitalmente sobre el dibujo, por lo que los contornos aún pueden requerir ajustes. No afecta la página EXO publicada.
      </p>
    </main>
  )
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, MousePointer2, MoveHorizontal, Smartphone, Sparkles } from 'lucide-react'

// TEST ROUTE ONLY: deliberately isolated from the published EXO home.
// The short placeholder video already appears in EXO's audiovisual demo data.
// Replace with a custom folklore film when the final footage exists.
const SAMPLE_VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

export default function MouseScrubPreview() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef(0.5)
  const smoothRef = useRef(0.5)
  const [progress, setProgress] = useState(0.5)
  const [videoReady, setVideoReady] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const setTarget = useCallback((value: number) => {
    targetRef.current = Math.max(0, Math.min(1, value))
  }, [])

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const next = smoothRef.current + (targetRef.current - smoothRef.current) * 0.14
      smoothRef.current = Math.abs(targetRef.current - next) < 0.0005 ? targetRef.current : next
      const video = videoRef.current
      if (video && Number.isFinite(video.duration) && video.duration > 0 && video.readyState >= 1) {
        const desired = 0.03 + smoothRef.current * Math.max(0, video.duration - 0.09)
        if (Math.abs(video.currentTime - desired) > 0.045) {
          try { video.currentTime = desired } catch { /* media may not be seekable yet */ }
        }
      }
      setProgress((previous) => Math.abs(previous - smoothRef.current) > 0.002 ? smoothRef.current : previous)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' && event.buttons === 0) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || !rect.width) return
    setTarget((event.clientX - rect.left) / rect.width)
  }

  return (
    <main className="min-h-svh bg-[#061D31] text-[#F6ECD3]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 md:px-8">
        <a href="/" className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-[#F6ECD3]/80 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden="true" /> Regresar a EXO
        </a>
        <span className="border border-[#FBB728]/50 px-3 py-1.5 font-display text-[0.65rem] uppercase tracking-[0.2em] text-[#FBB728]">
          Laboratorio · Solo vista previa
        </span>
      </div>

      <header className="mx-auto max-w-7xl px-5 pb-8 pt-7 md:px-8">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#FF3528]">
          <span className="size-2 rotate-45 bg-[#FF3528]" /> Experimento interactivo
        </div>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold uppercase leading-[1.05] md:text-6xl">
          El jardín encantado <span className="text-[#FBB728]">responde a ti</span>
        </h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-[#F6ECD3]/75">
          Mueve el cursor de izquierda a derecha para recorrer el video fotograma a fotograma. En el celular usa la barra inferior. Este es un prototipo: la grabación de flores es temporal y se reemplazaría por una escena de EXO.
        </p>
      </header>

      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        className="relative isolate mx-auto min-h-[440px] w-full max-w-[1440px] overflow-hidden border-y border-[#FBB728]/40 bg-[#092D49] md:min-h-[620px]"
        style={{ touchAction: 'pan-y' }}
        aria-label="Zona interactiva de video controlado por el cursor"
      >
        <video
          ref={videoRef}
          src={SAMPLE_VIDEO}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={() => { setVideoReady(true); setVideoError(false); if (videoRef.current) videoRef.current.currentTime = 1 }}
          onError={() => setVideoError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
          aria-hidden="true"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061D31]/95 via-[#061D31]/60 to-[#061D31]/25" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061D31]/85 via-transparent to-[#061D31]/40" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-[12%] hidden w-[45%] max-w-[540px] opacity-60 blur-[0.5px] md:block"
          style={{ transform: `translate3d(${(progress - 0.5) * -85}px, ${Math.sin(progress * Math.PI) * -18}px, 0) rotate(${(progress - 0.5) * 4}deg)`, transition: 'transform 80ms linear' }}
        >
          <Image src="/illustrations/vasilisa.png" alt="" width={900} height={1100} className="h-auto w-full object-contain" />
        </div>
        <div className="pointer-events-none absolute left-5 top-8 flex flex-col gap-3 md:left-12 md:top-14">
          <span className="inline-flex w-fit items-center gap-2 border border-[#FBB728]/60 bg-[#061D31]/65 px-3 py-2 font-display text-xs uppercase tracking-[0.22em] text-[#FBB728]">
            <Sparkles className="size-4" aria-hidden="true" /> EXO / Rusia
          </span>
          <h2 className="max-w-lg font-display text-3xl font-semibold uppercase leading-tight md:text-5xl">
            Un relato que <span className="text-[#FBB728]">se mueve contigo</span>
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[#F6ECD3]/80 md:text-base">
            Explora el tiempo de la escena con tu propio movimiento.
          </p>
        </div>
        <div className="pointer-events-none absolute inset-x-5 bottom-20 flex justify-between gap-4 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#F6ECD3]/75 md:inset-x-12">
          <span>Comienzo del relato</span>
          <span>Final del relato</span>
        </div>
        <div className="pointer-events-none absolute inset-x-5 bottom-10 h-px bg-[#F6ECD3]/40 md:inset-x-12">
          <span className="absolute -top-1.5 block size-3 rotate-45 bg-[#FBB728] shadow-[0_0_18px_#FBB728]" style={{ left: `calc(${progress * 100}% - 6px)` }} />
          <span className="block h-full bg-[#FBB728]" style={{ width: `${progress * 100}%` }} />
        </div>
        {!videoReady && (
          <span className="pointer-events-none absolute bottom-28 left-5 bg-[#061D31]/80 px-3 py-2 text-xs text-[#F6ECD3]/75 md:left-12">
            {videoError ? 'No se pudo cargar el video de muestra; los demás elementos siguen activos.' : 'Preparando los fotogramas de muestra…'}
          </span>
        )}
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-9 md:grid-cols-[1fr_1.15fr] md:px-8">
        <div className="flex gap-3 text-sm leading-relaxed text-[#F6ECD3]/75">
          <MousePointer2 className="mt-0.5 size-5 shrink-0 text-[#FBB728]" aria-hidden="true" />
          <span><strong className="text-[#F6ECD3]">Computador:</strong> mueve el mouse sobre la escena. <MoveHorizontal className="inline size-4" aria-hidden="true" /> <strong className="text-[#F6ECD3]">Celular:</strong> desliza el control.</span>
        </div>
        <label className="flex items-center gap-4 text-sm">
          <Smartphone className="size-5 shrink-0 text-[#FBB728]" aria-hidden="true" />
          <span className="sr-only">Posición del video</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(progress * 100)}
            onChange={(event) => setTarget(Number(event.target.value) / 100)}
            aria-label="Desplazar video de muestra"
            className="w-full cursor-pointer accent-[#FBB728]"
          />
          <span className="w-12 text-right font-mono text-xs tabular-nums text-[#F6ECD3]/75">{Math.round(progress * 100)}%</span>
        </label>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-12 text-xs text-[#F6ECD3]/50 md:px-8">
        Prueba técnica aislada: no modifica la portada real, los personajes 3D, las cartas ni la navegación pública de EXO.
      </p>
    </main>
  )
}

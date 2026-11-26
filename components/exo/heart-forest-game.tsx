'use client'

import dynamic from 'next/dynamic'
import { useCallback, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, Compass, Crown, Flame, Gamepad2, Sparkles } from 'lucide-react'
import { Forest2D, type ForestResult } from './heart-forest-2d'

const ForestChamber3D = dynamic(() => import('./heart-forest-3d'), {
  ssr:false,
  loading:()=><div className="flex h-[340px] items-center justify-center bg-[#071b36] font-display text-sm uppercase tracking-widest text-[#f5d38e] sm:h-[480px]">Abriendo el portal 3D…</div>,
})
const OpenWorld3D = dynamic(() => import('./open-world-3d'), {
  ssr: false,
  loading: () => <div className="flex h-[370px] items-center justify-center bg-[#123745] font-display text-sm uppercase tracking-wider text-[#f7cd81] sm:h-[540px]">Preparando el mundo abierto…</div>,
})

export function HeartForestGame() {
  const reduced=useReducedMotion()??false
  const [mode,setMode]=useState<'playcanvas'|'open'|'classic'>('playcanvas')
  const [stage,setStage]=useState<'forest'|'chamber'|'victory'>('forest')
  const [result,setResult]=useState<ForestResult>({relics:0,hearts:4,enemies:0})
  const [run,setRun]=useState(0)
  const enter=useCallback((value:ForestResult)=>{setResult(value);setStage('chamber')},[])
  const finish=useCallback(()=>setStage('victory'),[])
  const restart=()=>{setStage('forest');setRun(n=>n+1);setResult({relics:0,hearts:4,enemies:0})}
  return (
    <section id="videojuego" aria-labelledby="videojuego-title"
      className="relative isolate overflow-hidden border-y border-[#e9c779]/30 bg-[#071b32] py-16 text-[#f6ecd3] sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[.1]"
        style={{backgroundImage:'url(/textures/exo-folklore.png)',backgroundSize:'160px 180px'}}/>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-9 max-w-3xl text-center sm:mb-12">
          <div className="mb-4 inline-flex items-center gap-2 font-display text-xs uppercase tracking-[.22em] text-[#f7c56c]">
            <Gamepad2 className="size-5"/> Experiencia jugable · EXO
          </div>
          <h2 id="videojuego-title" className="font-display text-4xl font-semibold uppercase leading-tight sm:text-6xl">
            El corazón del bosque
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#f6ecd3]/75 sm:text-lg">
            Entra en la Aldea de los Relatos, creada con el motor profesional PlayCanvas y tus modelos GLB originales. También puedes elegir el mundo abierto anterior o la aventura clásica 2D + 3D.
          </p>
        </div>
        <div className="mx-auto mb-5 flex max-w-5xl flex-wrap justify-center gap-2" role="group" aria-label="Elegir modalidad del videojuego">
          <button type="button" onClick={() => setMode('playcanvas')} aria-pressed={mode==='playcanvas'}
            className={'min-h-12 border px-5 font-display text-xs font-semibold uppercase tracking-wider transition-colors ' +
              (mode==='playcanvas' ? 'border-[#f7cd81] bg-[#f7cd81] text-[#071b32]' : 'border-[#f6ecd3]/40 bg-[#102d46] text-[#f6ecd3] hover:bg-[#1b485b]')}>
            PlayCanvas · Aldea 3D
          </button>
          <button type="button" onClick={() => setMode('open')} aria-pressed={mode==='open'}
            className={'min-h-12 border px-5 font-display text-xs font-semibold uppercase tracking-wider transition-colors ' +
              (mode==='open' ? 'border-[#f7cd81] bg-[#f7cd81] text-[#071b32]' : 'border-[#f6ecd3]/40 bg-[#102d46] text-[#f6ecd3] hover:bg-[#1b485b]')}>
            Mundo abierto anterior
          </button>
          <button type="button" onClick={() => setMode('classic')} aria-pressed={mode==='classic'}
            className={'min-h-12 border px-5 font-display text-xs font-semibold uppercase tracking-wider transition-colors ' +
              (mode==='classic' ? 'border-[#91e0dc] bg-[#91e0dc] text-[#071b32]' : 'border-[#f6ecd3]/40 bg-[#102d46] text-[#f6ecd3] hover:bg-[#1b485b]')}>
            Aventura 2D + 3D
          </button>
        </div>
        {mode==='playcanvas' && <div className="mx-auto max-w-6xl overflow-hidden border border-[#e9c779]/55 bg-[#081c32] shadow-[0_30px_90px_rgba(0,0,0,.45)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9c779]/25 bg-[#102b43] px-4 py-3 text-xs text-[#f6ecd3]">
            <span className="font-display font-semibold uppercase tracking-wider text-[#f7cd81]">EXO · Motor PlayCanvas</span>
            <span className="text-[#f6ecd3]/70">Tus 6 modelos GLB · Misiones · Controles táctiles</span>
            <a href="/playcanvas-exo/index.html" target="_blank" rel="noopener noreferrer"
              className="border border-[#f6ecd3]/40 px-3 py-2 font-display text-[10px] uppercase tracking-wider hover:bg-white/10">Abrir pantalla completa</a>
          </div>
          <iframe title="Aldea de los Relatos de EXO · videojuego 3D PlayCanvas"
            src="/playcanvas-exo/index.html" loading="lazy" allow="fullscreen"
            className="block h-[520px] w-full border-0 bg-[#06182e] sm:h-[650px] lg:h-[730px]" />
          <p className="px-4 py-3 text-center text-xs leading-relaxed text-[#f6ecd3]/65">
            Selecciona tu avatar y entra a la aldea. Explora con WASD o los controles táctiles, habla con Vasilisa y recoge tres runas.
          </p>
        </div>}
        {mode==='open' && <div className="mx-auto max-w-6xl overflow-hidden border border-[#e9c779]/55 bg-[#081c32] shadow-[0_30px_90px_rgba(0,0,0,.45)]">
          <OpenWorld3D />
        </div>}
        {mode==='classic' && <div className="mx-auto max-w-5xl overflow-hidden border border-[#e9c779]/55 bg-[#081c32] shadow-[0_30px_90px_rgba(0,0,0,.45)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e9c779]/25 bg-[#102b43] px-4 py-3 font-display text-[11px] uppercase tracking-[.15em] sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className={stage==='forest'?'text-[#f9ce80]':'text-[#f6ecd3]/50'}><Compass className="mr-1 inline size-4"/> I · Bosque 2D</span>
              <span className="text-[#f6ecd3]/35">◇</span>
              <span className={stage!=='forest'?'text-[#91e0dc]':'text-[#f6ecd3]/50'}><Sparkles className="mr-1 inline size-4"/> II · Santuario 3D</span>
            </div>
            {stage!=='forest'&&<button type="button" onClick={restart}
              className="inline-flex min-h-9 items-center gap-1 border border-[#f6ecd3]/40 px-3 text-[#f6ecd3] hover:bg-white/10"><ArrowLeft className="size-4"/> Volver al inicio</button>}
          </div>
          <AnimatePresence mode="wait">
            {stage==='forest'&&(
              <motion.div key={'forest-'+run} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                transition={{duration:reduced?0:.4}}>
                <Forest2D onPortal={enter}/>
              </motion.div>
            )}
            {stage==='chamber'&&(
              <motion.div key="chamber" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                transition={{duration:reduced?0:.6}}>
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#143d4f] px-4 py-4 sm:px-6">
                  <div>
                    <p className="font-display text-xs font-semibold uppercase tracking-wider text-[#96e2df]">Santuario de las tres luces</p>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-[#f6ecd3]/80">Toca los tres cristales en este orden: <strong>Pluma → Luna → Llave</strong>. Arrastra para girar la cámara y pellizca para acercarte.</p>
                  </div>
                  <span className="font-display text-xs text-[#f7c56c]">Vida restante: {result.hearts} ♥</span>
                </div>
                <ForestChamber3D onComplete={finish} reduced={reduced}/>
                <p className="bg-[#081c32] px-4 py-3 text-center text-xs leading-relaxed text-[#f6ecd3]/65">
                  El santuario utiliza gráficos 3D reales. Si el movimiento te marea, puedes mantener la cámara quieta con el dedo.
                </p>
              </motion.div>
            )}
            {stage==='victory'&&(
              <motion.div key="victory" initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}} exit={{opacity:0}}
                transition={{duration:reduced?0:.8}}
                className="relative flex min-h-[440px] flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#245a62,#0a1c35_70%)] px-5 py-12 text-center">
                <motion.div animate={reduced?undefined:{rotate:360}} transition={{duration:30,repeat:Infinity,ease:'linear'}}
                  className="absolute size-72 rotate-45 border border-[#f6d283]/40 sm:size-96" aria-hidden="true"/>
                <motion.div animate={reduced?undefined:{rotate:-360}} transition={{duration:38,repeat:Infinity,ease:'linear'}}
                  className="absolute size-52 border border-[#8fe6e1]/35 sm:size-72" aria-hidden="true"/>
                <Crown className="relative z-10 size-14 text-[#f7c56c]" aria-hidden="true"/>
                <p className="relative z-10 mt-5 font-display text-xs uppercase tracking-[.3em] text-[#97e0dd]">El bosque ha despertado</p>
                <h3 className="relative z-10 mt-3 font-display text-3xl font-semibold uppercase text-[#f6ecd3] sm:text-5xl">¡Has roto la maldición!</h3>
                <p className="relative z-10 mt-5 max-w-xl font-serif text-base leading-8 text-[#f6ecd3]/85 sm:text-xl">
                  Iván reunió la pluma, la luna y la llave. Las tres luces se unieron en el santuario, y el corazón del bosque volvió a latir. Allí donde Koschéi había dejado silencio, comenzaron a crecer nuevas historias.
                </p>
                <p className="relative z-10 mt-5 text-xs text-[#f7c56c]">
                  Tres reliquias · {result.enemies} sombras vencidas · {result.hearts} corazones restantes
                </p>
                <button type="button" onClick={restart}
                  className="relative z-10 mt-7 inline-flex min-h-12 items-center gap-2 bg-[#f7c56c] px-6 font-display text-xs font-semibold uppercase tracking-wider text-[#081c32] hover:bg-[#ffe6a5]">
                  <Flame className="size-4"/> Jugar otra vez
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        }
        <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-6 text-[#f6ecd3]/55">
          Prototipo jugable dentro de EXO: una región 3D explorable, cámara en tercera persona, caballo, NPC, misiones y hechizos. También conserva la aventura 2D + 3D original. No es un mundo del tamaño de GTA y no solicita datos personales.
        </p>
      </div>
    </section>
  )
}

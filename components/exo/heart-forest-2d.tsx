'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Flame, RotateCcw, Sparkles, Shield } from 'lucide-react'

export type ForestResult = { relics: number; hearts: number; enemies: number }
type Pos = { x: number; y: number }
type Mob = Pos & { vx: number; vy: number; alive: boolean; phase: number }
type Spark = Pos & { life: number; vx: number; vy: number; color: string }
type Game = {
  player: Pos
  mobs: Mob[]
  sparks: Spark[]
  relics: boolean[]
  health: number
  kills: number
  castAt: number
  hurtAt: number
  elapsed: number
  invincible: number
  done: boolean
}
const W = 900
const H = 560
const SPAWN: Pos = { x: 98, y: 458 }
const RELICS: Pos[] = [{ x: 212, y: 150 }, { x: 476, y: 440 }, { x: 754, y: 162 }]
const GATE = { x: 819, y: 465 }
const TREES: Pos[] = [
  { x: 92, y: 94 }, { x: 150, y: 274 }, { x: 255, y: 293 },
  { x: 340, y: 116 }, { x: 350, y: 385 }, { x: 570, y: 126 },
  { x: 574, y: 327 }, { x: 710, y: 300 }, { x: 806, y: 82 },
  { x: 62, y: 332 }, { x: 470, y: 89 }, { x: 827, y: 339 },
  { x: 440, y: 275 }, { x: 694, y: 506 },
]
const MOB_START = [
  { x: 342, y: 218 }, { x: 614, y: 422 }, { x: 728, y: 228 },
  { x: 447, y: 175 }, { x: 245, y: 399 },
]
function fresh(): Game {
  return {
    player: { ...SPAWN },
    mobs: MOB_START.map((p, i) => ({ ...p, vx: Math.cos(i * 2), vy: Math.sin(i * 2), phase: i * 2.1, alive: true })),
    sparks: [], relics: [false, false, false], health: 4, kills: 0, castAt: -10,
    hurtAt: -10, elapsed: 0, invincible: 0, done: false,
  }
}
function near(a: Pos, b: Pos) { return Math.hypot(a.x - b.x, a.y - b.y) }
function blocked(x: number, y: number) {
  if (x < 31 || x > W - 31 || y < 33 || y > H - 31) return true
  return TREES.some(tree => Math.hypot(x - tree.x, y - tree.y) < 45)
}
function glyph(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.shadowColor = color
  ctx.shadowBlur = 16
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.lineTo(size * .75, 0)
  ctx.lineTo(0, size)
  ctx.lineTo(-size * .75, 0)
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-size / 2, 0); ctx.lineTo(size / 2, 0)
  ctx.moveTo(0, -size / 2); ctx.lineTo(0, size / 2)
  ctx.stroke()
  ctx.restore()
}
function draw(ctx: CanvasRenderingContext2D, game: Game, t: number, reduced: boolean) {
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#16364b'); g.addColorStop(.55, '#194c53'); g.addColorStop(1, '#0b293e')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(218,194,119,.085)';ctx.lineWidth = 1
  for (let x = 0; x < W; x += 45) { ctx.beginPath(); ctx.moveTo(x, 0);ctx.lineTo(x, H);ctx.stroke() }
  for (let y = 0; y < H; y += 45) { ctx.beginPath(); ctx.moveTo(0, y);ctx.lineTo(W, y);ctx.stroke() }
  // Carved rivers of light and paths.
  ctx.lineWidth = 38;ctx.strokeStyle = '#0d5866';ctx.lineCap = 'round'
  ctx.beginPath();ctx.moveTo(15, 516);ctx.bezierCurveTo(230, 515, 324, 125, 570, 210);ctx.bezierCurveTo(722, 252, 758, 456, 890, 496);ctx.stroke()
  ctx.lineWidth = 2;ctx.strokeStyle = 'rgba(114,219,203,.3)';ctx.stroke()
  ctx.strokeStyle = '#eac879';ctx.lineWidth = 4
  ctx.strokeRect(14, 14, W - 28, H - 28)
  ctx.strokeStyle = 'rgba(234,200,121,.25)';ctx.lineWidth = 1;ctx.strokeRect(22, 22, W - 44, H - 44)
  for(let i=0;i<24;i++){
    const x=(i*131+63)%W,y=(i*79+47)%H
    ctx.fillStyle='rgba(247,222,150,'+(.2+.18*Math.sin(t+i))+')'
    ctx.beginPath();ctx.arc(x,y,1.6,0,Math.PI*2);ctx.fill()
  }
  // Trees: layered ornamental crowns, perspective shadows.
  for (const tree of TREES) {
    ctx.fillStyle='rgba(0,5,14,.34)';ctx.beginPath();ctx.ellipse(tree.x+10,tree.y+28,35,15,-.4,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#6d4f40';ctx.fillRect(tree.x-6,tree.y+10,12,29)
    for(let i=2;i>=0;i--) {
      ctx.fillStyle=['#12545c','#176572','#1e7480'][i]
      ctx.beginPath();ctx.moveTo(tree.x,tree.y-46+i*20)
      ctx.lineTo(tree.x-31+i*4,tree.y+17+i*10)
      ctx.lineTo(tree.x+31-i*4,tree.y+17+i*10)
      ctx.closePath();ctx.fill()
    }
    glyph(ctx,tree.x,tree.y-15,6,'rgba(237,201,132,.4)')
  }
  // Three actual relics with distinct magical hues.
  const colors=['#f9c660','#6cdddf','#ef9cdb']
  for(let i=0;i<RELICS.length;i++){
    const p=RELICS[i]
    if(game.relics[i])continue
    ctx.fillStyle='#08273b';ctx.beginPath();ctx.ellipse(p.x,p.y+13,26,10,0,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y+12,29,12,0,0,Math.PI*2);ctx.stroke()
    glyph(ctx,p.x,p.y-12+(reduced?0:Math.sin(t*2+i)*5),16,colors[i])
    ctx.fillStyle='#fff3cd';ctx.font='bold 11px sans-serif';ctx.textAlign='center'
    ctx.fillText(['PLUMA','LUNA','LLAVE'][i],p.x,p.y+42)
  }
  // Portal remains visible so the objective is discoverable.
  ctx.save();ctx.translate(GATE.x,GATE.y)
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,22,49,15,0,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle=game.relics.every(Boolean)?'#ffcf76':'#7597a2';ctx.lineWidth=8
  ctx.beginPath();ctx.moveTo(-28,25);ctx.lineTo(-28,-31);ctx.quadraticCurveTo(0,-91,28,-31);ctx.lineTo(28,25);ctx.stroke()
  ctx.fillStyle=game.relics.every(Boolean)?'rgba(242,176,87,.43)':'rgba(28,76,107,.5)'
  ctx.beginPath();ctx.moveTo(-21,25);ctx.lineTo(-21,-30);ctx.quadraticCurveTo(0,-75,21,-30);ctx.lineTo(21,25);ctx.fill()
  if(game.relics.every(Boolean))glyph(ctx,0,-24,13,'#fff2ba')
  ctx.fillStyle='#fff4d9';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText('PORTAL 3D',0,46)
  ctx.restore()
  for(const mob of game.mobs){
    if(!mob.alive)continue
    ctx.save();ctx.translate(mob.x,mob.y)
    ctx.fillStyle='rgba(0,4,17,.35)';ctx.beginPath();ctx.ellipse(7,18,22,9,0,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#a84681';ctx.beginPath();ctx.moveTo(0,-27);ctx.quadraticCurveTo(25,-20,22,16);ctx.lineTo(-22,16);ctx.quadraticCurveTo(-25,-20,0,-27);ctx.fill()
    ctx.fillStyle='#FCE5AF';ctx.fillRect(-10,-13,7,4);ctx.fillRect(3,-13,7,4)
    ctx.fillStyle='#eeb5cf';ctx.fillRect(-4,-1,8,3)
    ctx.restore()
  }
  const p=game.player
  const flicker=game.invincible>0 && Math.floor(t*14)%2===0
  if(!flicker){
    ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(p.x+5,p.y+19,21,9,0,0,Math.PI*2);ctx.fill()
    ctx.save();ctx.translate(p.x,p.y)
    ctx.fillStyle='#f25446';ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(-25,19);ctx.lineTo(22,19);ctx.lineTo(8,-8);ctx.fill()
    ctx.fillStyle='#d6b07b';ctx.fillRect(-7,-12,14,20)
    ctx.fillStyle='#f9d8a2';ctx.beginPath();ctx.arc(0,-20,10,0,Math.PI*2);ctx.fill()
    ctx.fillStyle='#47334b';ctx.beginPath();ctx.arc(0,-25,10,Math.PI,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#FCE0A5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(13,-9);ctx.lineTo(25,-29);ctx.stroke()
    ctx.restore()
  }
  for(const spark of game.sparks){
    ctx.globalAlpha=Math.max(0,Math.min(1,spark.life))
    ctx.fillStyle=spark.color;ctx.shadowBlur=13;ctx.shadowColor=spark.color
    ctx.beginPath();ctx.arc(spark.x,spark.y,3.4,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0
  ctx.fillStyle='rgba(6,24,46,.86)';ctx.fillRect(26,29,232,43)
  ctx.fillStyle='#f8e7cb';ctx.font='bold 17px sans-serif';ctx.textAlign='left'
  ctx.fillText('IVÁN · EL BOSQUE',38,56)
}
function step(game: Game, dt: number, dirs: Set<string>, cast: boolean): string | null {
  game.elapsed+=dt
  game.invincible=Math.max(0,game.invincible-dt)
  let dx=Number(dirs.has('right'))-Number(dirs.has('left'))
  let dy=Number(dirs.has('down'))-Number(dirs.has('up'))
  if(dx&&dy){dx*=Math.SQRT1_2;dy*=Math.SQRT1_2}
  const speed=172*dt
  if(!blocked(game.player.x+dx*speed,game.player.y))game.player.x+=dx*speed
  if(!blocked(game.player.x,game.player.y+dy*speed))game.player.y+=dy*speed
  for(let i=0;i<RELICS.length;i++){
    if(!game.relics[i] && near(game.player,RELICS[i])<39){
      game.relics[i]=true
      for(let j=0;j<13;j++){
        const a=j*Math.PI*2/13
        game.sparks.push({x:RELICS[i].x,y:RELICS[i].y,life:1,vx:Math.cos(a)*95,vy:Math.sin(a)*95,color:['#f9c660','#6cdddf','#ef9cdb'][i]})
      }
    }
  }
  if(cast && game.elapsed-game.castAt>.62) {
    game.castAt=game.elapsed
    for(let i=0;i<20;i++){
      const a=i*Math.PI*2/20
      game.sparks.push({x:game.player.x,y:game.player.y,life:1,vx:Math.cos(a)*175,vy:Math.sin(a)*175,color:'#ffd47c'})
    }
    for(const mob of game.mobs) if(mob.alive && near(mob,game.player)<108){mob.alive=false;game.kills++}
  }
  for(const mob of game.mobs){
    if(!mob.alive)continue
    const dist=near(mob,game.player)
    const vx=dist<210?(game.player.x-mob.x)/Math.max(1,dist):Math.cos(game.elapsed*.65+mob.phase)
    const vy=dist<210?(game.player.y-mob.y)/Math.max(1,dist):Math.sin(game.elapsed*.65+mob.phase)
    if(!blocked(mob.x+vx*dt*59,mob.y))mob.x+=vx*dt*59
    if(!blocked(mob.x,mob.y+vy*dt*59))mob.y+=vy*dt*59
    if(dist<26 && game.invincible<=0){
      game.health--
      game.invincible=1.5
      if(game.health<=0)return 'dead'
    }
  }
  game.sparks=game.sparks.filter(s=>s.life>0).slice(-130)
  for(const s of game.sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt*1.5}
  if(game.relics.every(Boolean) && near(game.player,GATE)<52)return 'portal'
  return null
}

export function Forest2D({ onPortal }: { onPortal: (result: ForestResult) => void }) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const directions=useRef(new Set<string>())
  const casting=useRef(false)
  const game=useRef(fresh())
  const [hud,setHud]=useState({relics:0,hearts:4,kills:0,dead:false})
  const [started,setStarted]=useState(false)
  const [resetKey,setResetKey]=useState(0)
  const done=useRef(false)
  const start=()=>{game.current=fresh();done.current=false;directions.current.clear();casting.current=false;setHud({relics:0,hearts:4,kills:0,dead:false});setStarted(true);setResetKey(x=>x+1)}
  const castNow=()=>{casting.current=true}
  const onDown=(name:string)=>directions.current.add(name)
  const onUp=(name:string)=>directions.current.delete(name)
  const handleKey=useCallback((event:KeyboardEvent,down:boolean)=>{
    const k=event.key.toLowerCase()
    const mapping:Record<string,string>={'arrowleft':'left','a':'left','arrowright':'right','d':'right','arrowup':'up','w':'up','arrowdown':'down','s':'down'}
    if(mapping[k]){if(down)directions.current.add(mapping[k]);else directions.current.delete(mapping[k]);event.preventDefault()}
    if(down && (k===' '||k==='enter')){casting.current=true;event.preventDefault()}
  },[])
  useEffect(()=>{
    if(!started||hud.dead)return
    const kd=(e:KeyboardEvent)=>handleKey(e,true)
    const ku=(e:KeyboardEvent)=>handleKey(e,false)
    const blur=()=>directions.current.clear()
    window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',blur)
    return()=>{window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',blur)}
  },[started,hud.dead,handleKey])
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if(!ctx)return
    let raf=0
    let last=0
    let prevHud=-1
    const tick=(time:number)=>{
      raf=window.requestAnimationFrame(tick)
      if(!ctx||document.hidden)return
      const delta=last?Math.min((time-last)/1000,.035):0
      last=time
      if(started&&!done.current&&!hud.dead){
        const event=step(game.current,delta,directions.current,casting.current)
        casting.current=false
        if(event==='portal'){
          done.current=true
          onPortal({relics:3,hearts:game.current.health,enemies:game.current.kills})
        }else if(event==='dead'){done.current=true;setHud(h=>({...h,hearts:0,dead:true}))}
        const now=Math.floor(time/110)
        if(now!==prevHud){
          prevHud=now
          setHud(h=>({relics:game.current.relics.filter(Boolean).length,hearts:game.current.health,kills:game.current.kills,dead:h.dead}))
        }
      }
      draw(ctx,game.current,time/1000,false)
    }
    raf=window.requestAnimationFrame(tick)
    return()=>window.cancelAnimationFrame(raf)
  },[started,hud.dead,resetKey,onPortal])
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F7C56C]/30 bg-[#081C33] px-4 py-3 text-xs text-[#F6ECD3]">
        <span className="font-display font-semibold uppercase tracking-[.13em]">Capítulo I · El bosque prohibido</span>
        <div className="flex flex-wrap gap-3 font-display text-[11px]">
          <span className="text-[#F7C56C]">Reliquias: {hud.relics}/3</span>
          <span className="text-[#F6A6A6]">Vida: {'♥'.repeat(Math.max(0,hud.hearts))}{'♡'.repeat(4-Math.max(0,hud.hearts))}</span>
          <span className="text-[#89D8D0]">Sombras: {hud.kills}</span>
        </div>
      </div>
      <div className="relative w-full overflow-hidden bg-[#0b293e]">
        <canvas ref={canvas} width={W} height={H} role="img"
          aria-label="Mapa del bosque: mueve a Iván, recoge las tres reliquias y alcanza el portal"
          className="block aspect-[900/560] w-full touch-none" />
        {(!started||hud.dead)&&(
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#051628]/80 px-5 text-center backdrop-blur-[3px]">
            <div className="mb-3 text-4xl text-[#F7C56C]"><Flame className="mx-auto size-12" /></div>
            <h3 className="font-display text-xl font-semibold uppercase tracking-wider text-[#F6ECD3] sm:text-3xl">
              {hud.dead?'Iván ha caído':'El corazón del bosque'}
            </h3>
            <p className="mt-3 max-w-md text-xs leading-6 text-[#F6ECD3]/80 sm:text-sm">
              {hud.dead?'Las sombras han ganado esta vez. Puedes intentarlo de nuevo.':
                'Recoge la pluma dorada, la luna turquesa y la llave magenta. Aleja a las sombras con magia y cruza el portal para entrar en la cámara 3D.'}
            </p>
            <button type="button" onClick={start}
              className="mt-5 inline-flex min-h-12 items-center gap-2 bg-[#F7C56C] px-5 font-display text-xs font-semibold uppercase tracking-wider text-[#081C33] hover:bg-[#FCE7B5]">
              <Sparkles className="size-4" /> {hud.dead?'Reintentar':'Comenzar aventura'}
            </button>
          </div>
        )}
      </div>
      <div className="grid gap-3 border-t border-[#F7C56C]/20 bg-[#081C33] p-3 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
        <div className="flex flex-col gap-1 text-xs leading-5 text-[#F6ECD3]/75">
          <span><Shield className="mr-1 inline size-3.5 text-[#F7C56C]"/> Teclado: <strong>WASD / flechas</strong> para moverte, <strong>espacio</strong> para lanzar magia.</span>
          <span>Celular: mantén pulsadas las flechas y toca <strong>HECHIZO</strong>. El portal se abre con las tres reliquias.</span>
        </div>
        <div className="flex select-none items-center justify-center gap-3" style={{touchAction:'none'}}>
          <div className="grid grid-cols-3 gap-1">
            {[
              {dir:'up',Icon:ArrowUp,col:2,row:1},
              {dir:'left',Icon:ArrowLeft,col:1,row:2},
              {dir:'down',Icon:ArrowDown,col:2,row:2},
              {dir:'right',Icon:ArrowRight,col:3,row:2},
            ].map(({dir,Icon,col,row})=>(
              <button key={dir} type="button" aria-label={'Mover '+dir}
                onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);onDown(dir)}}
                onPointerUp={()=>onUp(dir)} onPointerCancel={()=>onUp(dir)}
                onLostPointerCapture={()=>onUp(dir)}
                className="flex size-11 items-center justify-center border border-[#F6ECD3]/45 bg-[#14455A] text-[#F6ECD3] active:bg-[#F7C56C] active:text-[#081C33]"
                style={{gridColumn:col,gridRow:row}}><Icon className="size-5"/></button>
            ))}
          </div>
          <button type="button" onPointerDown={e=>{e.preventDefault();castNow()}}
            onClick={castNow}
            className="flex size-20 flex-col items-center justify-center gap-1 rounded-full border-2 border-[#F7C56C] bg-[#75416d] text-[#FCECCF] shadow-[0_0_22px_rgba(239,151,221,.27)] active:scale-95"
            aria-label="Lanzar hechizo"><Sparkles className="size-6"/><span className="text-[9px] font-bold uppercase">Hechizo</span></button>
          <button type="button" onClick={start} aria-label="Reiniciar bosque"
            className="flex size-11 items-center justify-center border border-[#F6ECD3]/30 text-[#F6ECD3]/75 hover:bg-white/10"><RotateCcw className="size-5"/></button>
        </div>
      </div>
    </div>
  )
}

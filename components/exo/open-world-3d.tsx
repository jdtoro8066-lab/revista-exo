'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sky, Sparkles, Text } from '@react-three/drei'
import * as THREE from 'three'
import { ExoWorldModel, type WorldModelName } from './exo-world-model'
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Compass, Flame, Footprints, Heart, Map, RotateCcw, Sparkles as SparklesIcon, Swords, Zap } from 'lucide-react'

type Vec = { x: number; z: number }
type HUD = {
  x: number; z: number; life: number; crystals: number; riding: boolean;
  guide: boolean; shadow: boolean; victory: boolean; message: string
}
type Controls = { pressed: Set<string>; interact: number; spell: number; mount: number; yaw: number }
const bounds = 40
const hut: Vec = {x:-15,z:-11}
const crystalLocations: Vec[] = [{x:20,z:-18},{x:-26,z:21},{x:27,z:24}]
const enemyStart: Vec = {x:17,z:12}
const horseStart: Vec = {x:-6,z:6}
const avatarChoices: { model: WorldModelName; name: string }[] = [
  {model:'ivan',name:'Iván'}, {model:'vasilisa',name:'Vasilisa'},
  {model:'koschei',name:'Koschéi'}, {model:'babaYaga',name:'Baba Yagá'},
  {model:'wolf',name:'Lobo Gris'}, {model:'bird',name:'Ave fantástica'},
]
const characterSpots = {
  babaYaga: {x:-30,z:-20},
  wolf: {x:-7,z:-24},
  bird: {x:11,z:31},
} satisfies Record<string, Vec>
const obstacles = [
  {x:-21,z:-8,r:3.8},{x:-19,z:-12,r:3.8},{x:-24,z:-10,r:3.8},
  {x:10,z:-31,r:4},{x:31,z:-25,r:4},{x:-30,z:4,r:3},
  {x:4,z:29,r:3.8},{x:-12,z:28,r:3.5},{x:32,z:7,r:3.5},
]
const pineLocations = Array.from({length:75},(_,i)=>{
  const a=i*2.399963229728653
  const radius=10+Math.sqrt(i/75)*34
  const x=Math.sin(a)*radius, z=Math.cos(a)*radius
  return {x,z,s:.72+(i%5)*.16}
}).filter(p=>Math.hypot(p.x,p.z)>11 && Math.hypot(p.x-hut.x,p.z-hut.z)>8 && crystalLocations.every(c=>Math.hypot(c.x-p.x,c.z-p.z)>5) && Math.hypot(p.x-enemyStart.x,p.z-enemyStart.z)>5 && Math.hypot(p.x-horseStart.x,p.z-horseStart.z)>5)
const rocks=Array.from({length:25},(_,i)=>({x:Math.sin(i*37.2)*37,z:Math.cos(i*23.4)*34,s:.55+(i%4)*.22}))
const initial=(): HUD=>({x:0,z:0,life:5,crystals:0,riding:false,guide:false,shadow:false,victory:false,message:'Visita la cabaña de Vasilisa para recibir tu misión.'})
const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.z-b.z)
const canMove=(x:number,z:number)=>Math.abs(x)<bounds && Math.abs(z)<bounds &&
  obstacles.every(o=>Math.hypot(x-o.x,z-o.z)>o.r) &&
  pineLocations.every(p=>Math.hypot(x-p.x,z-p.z)>1.55*p.s)
function Pine({x,z,s}:{x:number;z:number;s:number}){
  return <group position={[x,0,z]} scale={s}>
    <mesh position={[0,1.1,0]} castShadow><cylinderGeometry args={[.22,.3,2.2,6]}/><meshStandardMaterial color="#665046"/></mesh>
    {[0,1,2].map(i=><mesh key={i} position={[0,1.9+i*.6,0]} castShadow>
      <coneGeometry args={[1.75-i*.3,2.55-i*.3,7]}/>
      <meshStandardMaterial color={i%2?'#155258':'#236a65'} roughness={.95}/>
    </mesh>)}
  </group>
}
function Cabin(){
  return <group position={[hut.x,0,hut.z]}>
    <mesh position={[0,1.6,0]} castShadow><boxGeometry args={[5,3.2,4.3]}/><meshStandardMaterial color="#835737" roughness={1}/></mesh>
    <mesh position={[0,3.5,0]} rotation={[0,Math.PI/4,0]} castShadow>
      <coneGeometry args={[4.1,2.6,4]}/><meshStandardMaterial color="#69394e" roughness={.85}/>
    </mesh>
    <mesh position={[0,1.5,2.18]}><boxGeometry args={[1.2,2,.1]}/><meshStandardMaterial color="#332b35"/></mesh>
    <mesh position={[-1.55,2.15,2.18]}><boxGeometry args={[.8,.7,.12]}/><meshStandardMaterial emissive="#f7ca69" emissiveIntensity={1.2} color="#efbb64"/></mesh>
    <pointLight position={[-1.5,2.3,2.8]} color="#f7cb76" intensity={9} distance={9}/>
    <Text position={[0,5.2,0]} fontSize={.85} color="#f6db9e" anchorX="center" outlineColor="#102b40" outlineWidth={.025}>VASILISA</Text>
    <group position={[4.6,0,1.6]}>
      <ExoWorldModel model="vasilisa" height={3.65} rotation={Math.PI/2} />
    </group>
  </group>
}
function Horse({pos,hidden}:{pos:Vec;hidden:boolean}){
  if(hidden)return null
  return <group position={[pos.x,0,pos.z]} rotation={[0,1.8,0]}>
    <mesh position={[0,1.55,0]} castShadow><boxGeometry args={[2.25,1.45,.9]}/><meshStandardMaterial color="#6fb9c5"/></mesh>
    {[[-.75,.5,-.32],[-.75,.5,.32],[.74,.5,-.32],[.74,.5,.32]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><cylinderGeometry args={[.18,.24,1.05,6]}/><meshStandardMaterial color="#467f92"/></mesh>)}
    <mesh position={[1.2,2.05,0]} castShadow><boxGeometry args={[.9,1.35,.7]}/><meshStandardMaterial color="#8bd0d5"/></mesh>
    <mesh position={[1.53,2.58,0]}><boxGeometry args={[.75,.65,.64]}/><meshStandardMaterial color="#a0dae0"/></mesh>
    <mesh position={[0,2.36,0]}><boxGeometry args={[.8,.19,.95]}/><meshStandardMaterial color="#a44f72"/></mesh>
  </group>
}
function Shadow({refPos,alive}:{refPos:React.MutableRefObject<Vec>;alive:boolean}){
  const obj=useRef<THREE.Group>(null)
  useFrame(({clock})=>{
    if(!obj.current||!alive)return
    obj.current.position.set(refPos.current.x,Math.sin(clock.elapsedTime*2)*.28+.4,refPos.current.z)
    obj.current.rotation.y=clock.elapsedTime*.7
  })
  if(!alive)return null
  return <group ref={obj}>
    <ExoWorldModel model="koschei" height={3.8} rotation={Math.PI} />
    <pointLight position={[0,1.8,0]} intensity={6} color="#ef6eac" distance={6}/>
  </group>
}
function Avatar({refPos,heading,riding,model}:{refPos:React.MutableRefObject<Vec>;heading:React.MutableRefObject<number>;riding:React.MutableRefObject<boolean>;model:WorldModelName}){
  const group=useRef<THREE.Group>(null)
  useFrame(({clock})=>{
    const g=group.current
    if(!g)return
    g.position.set(refPos.current.x,Math.sin(clock.elapsedTime*8)*.04,refPos.current.z)
    g.rotation.y=heading.current
  })
  return <group ref={group}>
    <ExoWorldModel model={model} height={riding.current ? 3.25 : model==='wolf'?2.7:3.5} rotation={Math.PI} />
    <group visible={riding.current} position={[0,-.95,0]}>
      <mesh position={[0,.7,0]} castShadow><boxGeometry args={[1.7,.85,.8]}/><meshStandardMaterial color="#77c2cf"/></mesh>
      {[[-.55,.15,-.3],[-.55,.15,.3],[.55,.15,-.3],[.55,.15,.3]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><cylinderGeometry args={[.12,.17,.7,5]}/><meshStandardMaterial color="#548a9e"/></mesh>)}
      <mesh position={[0,1.1,.59]}><boxGeometry args={[.6,.9,.7]}/><meshStandardMaterial color="#8bd4d8"/></mesh>
    </group>
  </group>
}
function Marker({p,color,label,active=true}:{p:Vec;color:string;label:string;active?:boolean}){
  const g=useRef<THREE.Group>(null)
  useFrame(({clock})=>{if(g.current)g.current.position.y=2.8+Math.sin(clock.elapsedTime*2)*.3})
  if(!active)return null
  return <group position={[p.x,0,p.z]}>
    <group ref={g}>
      <mesh rotation={[0,Math.PI/4,.2]}><octahedronGeometry args={[.62]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.7}/></mesh>
      <pointLight color={color} intensity={5} distance={7}/>
      <Text position={[0,1,0]} fontSize={.65} color="#fff0cd" outlineWidth={.02} outlineColor="#0a243b">{label}</Text>
    </group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.03,0]}>
      <ringGeometry args={[1.1,1.19,28]}/><meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={.65}/>
    </mesh>
  </group>
}
function World({
  input, onHUD, run, reduced, avatarModel,
}: {input:React.MutableRefObject<Controls>;onHUD:(h:HUD)=>void;run:number;reduced:boolean;avatarModel:WorldModelName}){
  const [, forceVisualUpdate] = useState(0)
  const refreshVisuals = () => forceVisualUpdate(v => v + 1)
  const player=useRef<Vec>({x:0,z:0})
  const horse=useRef<Vec>({...horseStart})
  const shadow=useRef<Vec>({...enemyStart})
  const heading=useRef(0)
  const riding=useRef(false)
  const guide=useRef(false)
  const collected=useRef([false,false,false])
  const life=useRef(5)
  const defeated=useRef(false)
  const victory=useRef(false)
  const cooldown=useRef(0)
  const invuln=useRef(0)
  const lastInteraction=useRef(0)
  const lastSpell=useRef(0)
  const lastMount=useRef(0)
  const hudTick=useRef(0)
  const message=useRef('Visita la cabaña de Vasilisa para recibir tu misión.')
  const avatar=useRef<THREE.Group>(null)
  const spellGlow=useRef<THREE.Mesh>(null)
  const attackRing=useRef(0)
  const initialized=useRef(false)
  const cameraTarget=useRef(new THREE.Vector3())
  const cameraOffset=useRef(new THREE.Vector3())
  useEffect(()=>{
    player.current={x:0,z:0};horse.current={...horseStart};shadow.current={...enemyStart}
    heading.current=0;riding.current=false;guide.current=false;collected.current=[false,false,false]
    life.current=5;defeated.current=false;victory.current=false;cooldown.current=0;invuln.current=0
    lastInteraction.current=input.current.interact;lastSpell.current=input.current.spell;lastMount.current=input.current.mount
    message.current='Visita la cabaña de Vasilisa para recibir tu misión.';initialized.current=true
    refreshVisuals()
  },[run,input])
  useFrame(({camera,clock},delta)=>{
    if(!initialized.current)return
    const dt=Math.min(.04,delta)
    const c=input.current
    const moveX=Number(c.pressed.has('right'))-Number(c.pressed.has('left'))
    const moveZ=Number(c.pressed.has('back'))-Number(c.pressed.has('forward'))
    const len=Math.hypot(moveX,moveZ)
    const forwardX=Math.sin(c.yaw),forwardZ=-Math.cos(c.yaw)
    const rightX=Math.cos(c.yaw),rightZ=Math.sin(c.yaw)
    const dx=len?(rightX*moveX+forwardX*(-moveZ))/len:0
    const dz=len?(rightZ*moveX+forwardZ*(-moveZ))/len:0
    const speed=riding.current?10.5:c.pressed.has('sprint')?7:4.6
    if(life.current>0&&!victory.current){
      const nx=player.current.x+dx*dt*speed
      const nz=player.current.z+dz*dt*speed
      if(canMove(nx,player.current.z))player.current.x=nx
      if(canMove(player.current.x,nz))player.current.z=nz
      if(len>0)heading.current=Math.atan2(dx,dz)
    }
    if(c.interact!==lastInteraction.current){
      lastInteraction.current=c.interact
      if(distance(player.current,characterSpots.babaYaga)<5){
        message.current='Baba Yagá: los secretos del bosque se esconden entre los árboles.'
      } else if(distance(player.current,characterSpots.wolf)<5){
        message.current='Lobo Gris: sigue la ruta luminosa y protege las tres runas.'
      } else if(distance(player.current,characterSpots.bird)<6){
        message.current='Ave fantástica: el fuego de los cuentos nunca se apaga.'
      } else if(distance(player.current,hut)<6&&!guide.current){
        guide.current=true
        message.current='Vasilisa: reúne tres runas, derrota a la sombra y vuelve al altar.'
      } else if(distance(player.current,{x:0,z:0})<5 && guide.current && collected.current.every(Boolean) && defeated.current){
        victory.current=true
        message.current='¡Has liberado el corazón del bosque! Tu aventura continúa.'
      } else if(distance(player.current,horse.current)<4&&!riding.current){
        riding.current=true;message.current='¡Has montado el caballo azul! Ahora puedes viajar más rápido.'
      } else {
        message.current=guide.current?'Explora los marcadores luminosos del mapa.':'Acércate a la cabaña de Vasilisa.'
      }
      refreshVisuals()
    }
    if(c.mount!==lastMount.current){
      lastMount.current=c.mount
      if(riding.current){riding.current=false;horse.current={...player.current};message.current='Has desmontado del caballo.'}
      else if(distance(player.current,horse.current)<4){riding.current=true;message.current='¡Caballo azul montado!'}
      refreshVisuals()
    }
    if(c.spell!==lastSpell.current){
      lastSpell.current=c.spell
      if(cooldown.current<=0 && life.current>0){
        cooldown.current=.85;attackRing.current=.65
        if(distance(player.current,shadow.current)<7&&!defeated.current){
          defeated.current=true
          message.current='¡La sombra de Koschéi ha sido vencida!'
          refreshVisuals()
        } else message.current='Un pulso de luz atraviesa el bosque.'
      }
    }
    cooldown.current=Math.max(0,cooldown.current-dt)
    attackRing.current=Math.max(0,attackRing.current-dt)
    invuln.current=Math.max(0,invuln.current-dt)
    if(guide.current){
      collected.current.forEach((found,i)=>{
        if(!found&&distance(player.current,crystalLocations[i])<2.1){
          collected.current[i]=true
          message.current=['Has encontrado la runa del fuego.','Has encontrado la runa del hielo.','Has encontrado la runa del destino.'][i]
          refreshVisuals()
        }
      })
    }
    if(!defeated.current&&guide.current && life.current>0){
      const d=distance(player.current,shadow.current)
      if(d<18&&d>1.5){
        const factor=dt*(riding.current?2.2:2.7)/d
        const x=shadow.current.x+(player.current.x-shadow.current.x)*factor
        const z=shadow.current.z+(player.current.z-shadow.current.z)*factor
        if(canMove(x,shadow.current.z))shadow.current.x=x
        if(canMove(shadow.current.x,z))shadow.current.z=z
      }
      if(d<1.9&&invuln.current<=0){
        life.current=Math.max(0,life.current-1);invuln.current=1.5
        message.current=life.current?'¡Una sombra te ha herido! Usa un hechizo.':'Te has quedado sin corazones. Reinicia la aventura.'
      }
    }
    // A fixed trailing camera keeps the avatar visible and allows orbiting via mouse drag.
    cameraTarget.current.set(player.current.x,1.7,player.current.z)
    cameraOffset.current.set(player.current.x+Math.sin(c.yaw)*10,8.3,player.current.z+Math.cos(c.yaw)*10)
    const follow=1-Math.exp(-dt*5)
    camera.position.lerp(cameraOffset.current,follow)
    camera.lookAt(cameraTarget.current)
    if(spellGlow.current){
      spellGlow.current.position.set(player.current.x,.18,player.current.z)
      spellGlow.current.scale.setScalar(1+(1-attackRing.current/.65)*6)
      ;(spellGlow.current.material as THREE.MeshBasicMaterial).opacity=attackRing.current/.65*.85
    }
    hudTick.current+=dt
    if(hudTick.current>.28){hudTick.current=0
      onHUD({
        x:Math.round(player.current.x),z:Math.round(player.current.z),life:life.current,
        crystals:collected.current.filter(Boolean).length,riding:riding.current,guide:guide.current,
        shadow:defeated.current,victory:victory.current,message:message.current,
      })
    }
  })
  return <>
    <color attach="background" args={['#91bfc6']}/>
    <fog attach="fog" args={['#91bfc6',28,92]}/>
    <ambientLight intensity={1.4} color="#bbebee"/>
    <hemisphereLight intensity={1.6} color="#d9fbf6" groundColor="#1f3e46"/>
    <directionalLight position={[-13,25,9]} castShadow intensity={2.7} color="#ffdfae" shadow-mapSize={[1024,1024]}
      shadow-camera-left={-42} shadow-camera-right={42} shadow-camera-top={42} shadow-camera-bottom={-42}/>
    <Sky distance={450000} sunPosition={[-12,12,-5]} turbidity={7} rayleigh={2.2}/>
    <Sparkles count={reduced?8:56} scale={[80,13,80]} speed={reduced?0:.3} size={3} color="#fff0c9"/>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[86,86]}/>
      <meshStandardMaterial color="#2b6257" roughness={1}/>
    </mesh>
    {/* A navigable circular road and lakeshore. */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.018,0]}>
      <ringGeometry args={[12,14,96]}/><meshStandardMaterial color="#978064" roughness={1} side={THREE.DoubleSide}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[23,.025,-3]}>
      <circleGeometry args={[11,60]}/><meshStandardMaterial color="#317d91" metalness={.32} roughness={.25}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[23,.03,-3]}>
      <ringGeometry args={[10.3,10.7,60]}/><meshBasicMaterial color="#83c5c7" transparent opacity={.55} side={THREE.DoubleSide}/>
    </mesh>
    {pineLocations.map((p,i)=><Pine key={i} x={p.x} z={p.z} s={p.s}/>)}
    {rocks.map((p,i)=><mesh key={i} position={[p.x,.45*p.s,p.z]} rotation={[.2*i,.3*i,.1*i]} receiveShadow castShadow>
      <dodecahedronGeometry args={[p.s,0]}/><meshStandardMaterial color={i%3?'#66736a':'#7c8580'} roughness={1}/>
    </mesh>)}
    <Cabin/>
    <group position={[characterSpots.babaYaga.x,0,characterSpots.babaYaga.z]}>
      <ExoWorldModel model="babaYaga" height={3.8} rotation={.5}/>
      <Text position={[0,4.45,0]} fontSize={.7} color="#f5bcde" outlineColor="#0b2740" outlineWidth={.025}>BABA YAGÁ</Text>
    </group>
    <group position={[characterSpots.wolf.x,0,characterSpots.wolf.z]}>
      <ExoWorldModel model="wolf" height={2.8} rotation={-1.1}/>
      <Text position={[0,3.5,0]} fontSize={.68} color="#9edce4" outlineColor="#0b2740" outlineWidth={.025}>LOBO GRIS</Text>
    </group>
    <group position={[characterSpots.bird.x,1.4,characterSpots.bird.z]}>
      <ExoWorldModel model="bird" height={3.1} rotation={.4}/>
      <Text position={[0,4.1,0]} fontSize={.68} color="#f6d48a" outlineColor="#0b2740" outlineWidth={.025}>AVE FANTÁSTICA</Text>
      <pointLight position={[0,1.5,0]} intensity={8} distance={7} color="#f7b76a"/>
    </group>
    <Horse pos={horse.current} hidden={riding.current}/>
    <Shadow refPos={shadow} alive={!defeated.current}/>
    <Avatar refPos={player} heading={heading} riding={riding} model={avatarModel}/>
    <mesh ref={spellGlow} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.9,1.1,48]}/><meshBasicMaterial color="#ffe4a1" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    {crystalLocations.map((p,i)=><Marker key={i} p={p} color={['#fbc66c','#7cdbdd','#f7a3e2'][i]}
      label={['RUNA FUEGO','RUNA HIELO','RUNA DESTINO'][i]} active={!collected.current[i]}/>)}
    <Marker p={enemyStart} color="#f783c4" label="SOMBRA DE KOSCHÉI" active={!defeated.current}/>
    <group position={[0,0,0]}>
      <mesh position={[0,.3,0]}><cylinderGeometry args={[2.6,3,.6,10]}/><meshStandardMaterial color="#37525c" roughness={.75}/></mesh>
      <mesh position={[0,.7,0]}><torusGeometry args={[2.25,.13,8,48]}/><meshStandardMaterial color="#d3b16c" emissive="#9d7b3a" emissiveIntensity={.35}/></mesh>
      <Text position={[0,2.7,0]} fontSize={.65} color="#ffe2ac" outlineWidth={.022} outlineColor="#092d3d">ALTAR DEL BOSQUE</Text>
      {victory.current&&<pointLight color="#f7cb82" intensity={22} distance={13} position={[0,2,0]}/>}
    </group>
  </>
}
const CONTROL_BUTTONS = [
  {key:'forward',label:'Avanzar',icon:ArrowUp,col:2,row:1},
  {key:'left',label:'Izquierda',icon:ArrowLeft,col:1,row:2},
  {key:'back',label:'Retroceder',icon:ArrowDown,col:2,row:2},
  {key:'right',label:'Derecha',icon:ArrowRight,col:3,row:2},
]
export default function OpenWorld3D() {
  const reduced=false
  const controls=useRef<Controls>({pressed:new Set(),interact:0,spell:0,mount:0,yaw:0})
  const [run,setRun]=useState(0)
  const [started,setStarted]=useState(false)
  const [hud,setHud]=useState<HUD>(initial)
  const [enabled,setEnabled]=useState(false)
  const [avatarModel,setAvatarModel]=useState<WorldModelName>('ivan')
  const pointer=useRef<{id:number;x:number}|null>(null)
  const updateHUD=useCallback((next:HUD)=>setHud(h=>h.message===next.message&&h.x===next.x&&h.z===next.z&&h.crystals===next.crystals&&h.life===next.life&&h.riding===next.riding&&h.shadow===next.shadow&&h.victory===next.victory&&h.guide===next.guide?h:next),[])
  const restart=()=>{controls.current.pressed.clear();controls.current.yaw=0;setHud(initial());setRun(r=>r+1);setStarted(true)}
  const handleAction=(action:'interact'|'spell'|'mount')=>{controls.current[action]++}
  useEffect(()=>{
    if(!started || !enabled)return
    const keys:Record<string,string>={w:'forward',arrowup:'forward',s:'back',arrowdown:'back',a:'left',arrowleft:'left',d:'right',arrowright:'right',shift:'sprint'}
    const onDown=(e:KeyboardEvent)=>{
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
      const name=keys[e.key.toLowerCase()]
      if(name){controls.current.pressed.add(name);e.preventDefault()}
      if(e.repeat)return
      if(e.code==='Space'){handleAction('spell');e.preventDefault()}
      if(e.key.toLowerCase()==='e')handleAction('interact')
      if(e.key.toLowerCase()==='f')handleAction('mount')
      if(e.key.toLowerCase()==='q'){controls.current.yaw-=.3}
      if(e.key.toLowerCase()==='r'){controls.current.yaw+=.3}
    }
    const onUp=(e:KeyboardEvent)=>{const name=keys[e.key.toLowerCase()];if(name)controls.current.pressed.delete(name)}
    const onBlur=()=>controls.current.pressed.clear()
    window.addEventListener('keydown',onDown);window.addEventListener('keyup',onUp);window.addEventListener('blur',onBlur)
    return()=>{window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',onBlur);controls.current.pressed.clear()}
  },[started,enabled])
  const touchDown=(key:string,e:React.PointerEvent<HTMLButtonElement>)=>{
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);controls.current.pressed.add(key)
  }
  const touchUp=(key:string)=>controls.current.pressed.delete(key)
  const onPointerDown=(e:React.PointerEvent<HTMLDivElement>)=>{if(e.pointerType==='touch' || e.pointerType==='mouse'){pointer.current={id:e.pointerId,x:e.clientX};e.currentTarget.setPointerCapture(e.pointerId)}setEnabled(true)}
  const onPointerMove=(e:React.PointerEvent<HTMLDivElement>)=>{
    if(pointer.current?.id!==e.pointerId)return
    const dx=e.clientX-pointer.current.x
    pointer.current.x=e.clientX
    controls.current.yaw+=dx*.006
  }
  const onPointerUp=()=>{pointer.current=null}
  return <div className="w-full">
    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#102d46] px-4 py-3 text-xs text-[#f7eed9]">
      <p className="font-display text-xs font-semibold uppercase tracking-wider">Región I · Las tierras de EXO</p>
      <div className="flex flex-wrap gap-3 font-display text-[11px]">
        <span className="text-[#f7cd81]">{hud.crystals}/3 runas</span>
        <span className="text-[#f6aab7]">{'♥'.repeat(hud.life)}{'♡'.repeat(5-hud.life)}</span>
        <span className="text-[#96e3de]">{hud.riding?'A caballo':'A pie'}</span>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2 border-b border-[#f7cd81]/20 bg-[#0a233b] px-4 py-3 text-[#f7eed9]">
      <span className="mr-1 font-display text-[11px] font-semibold uppercase tracking-widest text-[#f7cd81]">Tu avatar:</span>
      {avatarChoices.map(choice=>(
        <button type="button" key={choice.model} onClick={()=>setAvatarModel(choice.model)}
          aria-pressed={avatarModel===choice.model}
          className={'min-h-9 border px-2.5 py-1.5 font-display text-[10px] uppercase tracking-wider transition-colors ' +
          (avatarModel===choice.model?'border-[#f7cd81] bg-[#f7cd81]/20 text-[#f7cd81]':'border-[#f7eed9]/30 text-[#f7eed9]/75 hover:bg-white/10')}>
          {choice.name}
        </button>
      ))}
    </div>
    <div className="relative">
      <div className="relative h-[370px] overflow-hidden bg-[#153747] sm:h-[540px] lg:h-[630px]"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp} style={{touchAction:'none'}}>
        {started&&<Canvas camera={{position:[0,9,11],fov:65,near:.1,far:180}} shadows
          dpr={[1,1.5]} gl={{antialias:true,powerPreference:'default'}} fallback={<p className="p-8 text-center text-white">El navegador no ha podido abrir la escena 3D.</p>}>
          <World run={run} input={controls} onHUD={updateHUD} reduced={reduced} avatarModel={avatarModel}/>
        </Canvas>}
        {!started&&<div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#205a60,#081e37_80%)] px-5 text-center text-[#f7eed9]">
          <Map className="size-12 text-[#f7cd81]"/>
          <h3 className="mt-4 font-display text-2xl font-semibold uppercase sm:text-4xl">Una tierra por explorar</h3>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#f7eed9]/80">
            Recorre el bosque con los modelos 3D originales de EXO: Iván, Vasilisa, Baba Yagá, Koschéi, Lobo Gris y el ave fantástica. Reúne tres runas, descubre personajes y libera el corazón del bosque.
          </p>
          <button type="button" onClick={()=>{setStarted(true);setEnabled(true)}}
            className="mt-6 min-h-12 bg-[#f7cd81] px-6 font-display text-xs font-bold uppercase tracking-wider text-[#081e37] hover:bg-[#fff1c2]">
            Entrar al mundo abierto 3D
          </button>
        </div>}
        {started&&<div className="pointer-events-none absolute left-3 top-3 z-20 flex max-w-[230px] flex-col gap-2 sm:left-5 sm:top-5">
          <div className="border border-[#e7c37b]/30 bg-[#071e37]/80 px-3 py-2 text-xs leading-relaxed text-[#f7eed9] backdrop-blur-md">
            {hud.message}
          </div>
          {hud.victory&&<div className="bg-[#f7cd81] px-3 py-2 text-xs font-bold uppercase text-[#071e37]">¡Misión completada!</div>}
          {hud.life===0&&<div className="bg-[#9d3356] px-3 py-2 text-xs font-bold text-white">Sin corazones. Reinicia para reintentar.</div>}
        </div>}
        {started&&<div className="pointer-events-none absolute right-3 top-3 z-20 aspect-square w-[90px] overflow-hidden rounded-full border-2 border-[#f7cd81]/80 bg-[#0b3445]/90 shadow-[0_0_20px_rgba(0,0,0,.3)] sm:right-5 sm:top-5 sm:w-[140px]">
          <svg viewBox="-42 -42 84 84" width="100%" height="100%" role="img" aria-label="Minimapa con posición del jugador, cristales, Vasilisa y sombra">
            <circle r="40" fill="#153d42"/><circle r="13" fill="none" stroke="#af9875" strokeWidth="3"/>
            {pineLocations.filter((_,i)=>i%3===0).map((p,i)=><circle key={i} cx={p.x} cy={p.z} r="1.5" fill="#79b099" opacity=".5"/>)}
            <circle cx={hut.x} cy={hut.z} r="3.3" fill="#e6a3d1"/>
            {crystalLocations.map((p,i)=><circle key={i} cx={p.x} cy={p.z} r="2.6" fill={['#f7cd81','#85e4e3','#eea3db'][i]} />)}
            <circle cx={enemyStart.x} cy={enemyStart.z} r="3" fill="#ef7bb6"/>
            <circle cx={hud.x} cy={hud.z} r="4" fill="#ffffff" stroke="#0d3642" strokeWidth="1.2"/>
          </svg>
        </div>}
      </div>
      {started&&<div className="border-t border-[#f7cd81]/30 bg-[#081e37] px-3 py-4 text-[#f7eed9] sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-md text-xs leading-6 text-[#f7eed9]/75">
            <p><Footprints className="mr-1 inline size-4 text-[#f7cd81]"/> <strong>WASD/flechas</strong>: caminar · <strong>Shift</strong>: correr · <strong>Q/R</strong> o arrastrar: girar cámara</p>
            <p><strong>E</strong>: hablar/recoger misión · <strong>F</strong>: montar/desmontar · <strong>Espacio</strong>: magia</p>
            <p>En celular utiliza los controles táctiles. Arrastra el paisaje para girar la cámara. Habla con Baba Yagá, el Lobo Gris y el ave acercándote y pulsando Hablar.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="grid grid-cols-3 gap-1" style={{touchAction:'none'}}>
              {CONTROL_BUTTONS.map(({key,label,icon:Icon,col,row})=><button key={key} type="button" aria-label={label}
                onPointerDown={e=>touchDown(key,e)} onPointerUp={()=>touchUp(key)} onPointerCancel={()=>touchUp(key)}
                onLostPointerCapture={()=>touchUp(key)}
                className="flex size-10 items-center justify-center border border-[#f7eed9]/40 bg-[#165268] text-[#f7eed9] active:bg-[#f7cd81] active:text-[#081e37]"
                style={{gridColumn:col,gridRow:row}}><Icon className="size-5"/></button>)}
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={()=>handleAction('interact')}
                className="flex min-h-11 min-w-16 items-center justify-center border border-[#a1e2d8] bg-[#18536a] px-2 font-display text-[10px] font-semibold uppercase text-[#e5fff9]">Hablar</button>
              <button type="button" onClick={()=>handleAction('mount')}
                className="flex min-h-11 min-w-16 items-center justify-center border border-[#f7cd81] bg-[#75523c] px-2 font-display text-[10px] font-semibold uppercase text-[#f9e7ba]">Montar</button>
              <button type="button" onClick={()=>handleAction('spell')}
                className="col-span-2 flex min-h-11 items-center justify-center gap-1 border border-[#f4a0d1] bg-[#6d3e70] px-2 font-display text-xs font-semibold uppercase text-[#ffe6f3]"><Zap className="size-4"/> Hechizo</button>
              <button type="button" onPointerDown={e=>touchDown('sprint',e)} onPointerUp={()=>touchUp('sprint')}
                onPointerCancel={()=>touchUp('sprint')} onLostPointerCapture={()=>touchUp('sprint')}
                className="col-span-2 flex min-h-9 items-center justify-center border border-[#f7eed9]/40 bg-[#165268] font-display text-[10px] font-semibold uppercase">Correr</button>
            </div>
            <button type="button" onClick={restart} title="Reiniciar misión" aria-label="Reiniciar misión"
              className="flex size-11 items-center justify-center border border-[#f7eed9]/40 text-[#f7eed9] hover:bg-white/10"><RotateCcw className="size-4"/></button>
          </div>
        </div>
      </div>}
    </div>
  </div>
}

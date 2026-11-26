'use client'

import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sparkles, Stars, Text, Float } from '@react-three/drei'
import * as THREE from 'three'

type ChamberProps = { onComplete: () => void; reduced: boolean }

const colors = ['#f9c660', '#6cdddf', '#ef9cdb']
const pedestals = [
  { x: -2.8, z: -.25, label: 'PLUMA', glyph: '✦' },
  { x: 0, z: -1.65, label: 'LUNA', glyph: '◆' },
  { x: 2.8, z: -.25, label: 'LLAVE', glyph: '✧' },
]
function Pine({ position, scale=1 }: { position: [number,number,number];scale?:number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, .55, 0]} castShadow>
        <cylinderGeometry args={[.13,.2,1.1,8]}/>
        <meshStandardMaterial color="#644539"/>
      </mesh>
      {[0,1,2].map(i=>(
        <mesh key={i} position={[0,1.35+i*.42,0]} castShadow>
          <coneGeometry args={[.85-i*.18,1.35-i*.2,7]}/>
          <meshStandardMaterial color={i%2?'#216b68':'#1b535d'} roughness={.85}/>
        </mesh>
      ))}
      <mesh position={[0,2.55,0]} rotation={[0,Math.PI/4,0]}>
        <octahedronGeometry args={[.11]}/>
        <meshStandardMaterial color="#e8c472" emissive="#d5a846" emissiveIntensity={.6}/>
      </mesh>
    </group>
  )
}
function AnimatedOrb({ color, alive, reduced }: {color:string;alive:boolean;reduced:boolean}) {
  const ref=useRef<THREE.Group>(null)
  useFrame(({clock})=>{
    if(!ref.current||reduced)return
    ref.current.rotation.y=clock.elapsedTime*.7
    ref.current.position.y=1.65+Math.sin(clock.elapsedTime*2)*.15
  })
  return (
    <group ref={ref} position={[0,1.65,0]}>
      <mesh>
        <icosahedronGeometry args={[.4,1]}/>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={alive?1.7:.15}
          transparent opacity={alive?.95:.23} roughness={.16} metalness={.23}/>
      </mesh>
      <mesh rotation={[.65,0,.4]}>
        <torusGeometry args={[.65,.035,7,50]}/>
        <meshBasicMaterial color={color} transparent opacity={alive?.82:.2}/>
      </mesh>
      <mesh rotation={[0,.5,Math.PI/2]}>
        <torusGeometry args={[.52,.023,7,50]}/>
        <meshBasicMaterial color="#fff3d8" transparent opacity={alive?.9:.15}/>
      </mesh>
    </group>
  )
}
function Chamber({ onComplete,reduced }: ChamberProps) {
  const [activated,setActivated]=useState<number[]>([])
  const [wrong,setWrong]=useState(false)
  const won=activated.length===3
  const handle=(index:number)=>{
    if(won||activated.includes(index))return
    if(index===activated.length) {
      const next=[...activated,index]
      setActivated(next);setWrong(false)
      if(next.length===3)onComplete()
    } else {
      setWrong(true)
      setActivated([])
    }
  }
  const portal=useRef<THREE.Mesh>(null)
  useFrame(({clock})=>{
    if(!portal.current||reduced)return
    portal.current.rotation.z=clock.elapsedTime*.16
  })
  return (
    <>
      <color attach="background" args={['#071b36']}/>
      <fog attach="fog" args={['#071b36',11,32]}/>
      <ambientLight intensity={1.55} color="#b3e8ec"/>
      <hemisphereLight intensity={1.5} color="#9de5e3" groundColor="#152c34"/>
      <directionalLight position={[3,9,7]} intensity={3} color="#ffdb9d" castShadow shadow-mapSize={[1024,1024]}/>
      <pointLight position={[0,4,0]} intensity={26} color="#f2ba78" distance={11}/>
      <Stars radius={65} depth={30} count={600} factor={3} saturation={.3} fade speed={reduced?0:.3}/>
      <Sparkles count={reduced?12:48} scale={[12,5,9]} size={2.2} speed={reduced?0:.35} color="#f5d99e"/>
      <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[0,-.03,0]}>
        <circleGeometry args={[15,80]}/>
        <meshStandardMaterial color="#123c48" roughness={.85}/>
      </mesh>
      {[3.7,4.7,6.1].map((r,i)=>(
        <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,.012+i*.002,-.3]}>
          <ringGeometry args={[r-.025,r+.025,100]}/>
          <meshBasicMaterial color={i===0?'#ecc777':'#5da7a3'} transparent opacity={.5-i*.1} side={THREE.DoubleSide}/>
        </mesh>
      ))}
      {Array.from({length:12},(_,i)=>{
        const a=i*Math.PI/6
        return <Pine key={i} position={[Math.cos(a)*8,0,Math.sin(a)*7]} scale={.7+(i%3)*.25}/>
      })}
      {pedestals.map((p,index)=>{
        const alive=activated.includes(index)
        return (
          <group key={index} position={[p.x,0,p.z]}>
            <mesh position={[0,.4,0]} castShadow receiveShadow>
              <cylinderGeometry args={[.71,.86,.8,8]}/>
              <meshStandardMaterial color="#29515a" metalness={.22} roughness={.68}/>
            </mesh>
            <mesh position={[0,.86,0]}>
              <cylinderGeometry args={[.75,.75,.1,8]}/>
              <meshStandardMaterial color={colors[index]} metalness={.65} roughness={.2}
                emissive={colors[index]} emissiveIntensity={alive?.7:.17}/>
            </mesh>
            <mesh position={[0,.55,0]}>
              <torusGeometry args={[.54,.025,6,8]}/>
              <meshBasicMaterial color="#f5d3a0"/>
            </mesh>
            <AnimatedOrb color={colors[index]} alive={!alive} reduced={reduced}/>
            <mesh position={[0,1.7,0]} onClick={e=>{e.stopPropagation();handle(index)}}
              onPointerOver={e=>{e.stopPropagation();document.body.style.cursor='pointer'}}
              onPointerOut={()=>{document.body.style.cursor='auto'}}>
              <sphereGeometry args={[.88,18,14]}/>
              <meshBasicMaterial color={colors[index]} transparent opacity={.015} depthWrite={false}/>
            </mesh>
            <Text position={[0,2.74,.08]} fontSize={.3} color={colors[index]} anchorX="center" outlineWidth={.007} outlineColor="#061628">
              {p.label}
            </Text>
            {alive&&<pointLight position={[0,2.1,0]} color={colors[index]} intensity={8} distance={4}/>}
          </group>
        )
      })}
      <group position={[0,0,3.2]}>
        <mesh position={[0,1.45,0]} castShadow>
          <torusGeometry args={[1.08,.15,12,62]}/>
          <meshStandardMaterial color="#c6a36d" metalness={.65} roughness={.27}
            emissive="#906236" emissiveIntensity={.6}/>
        </mesh>
        <mesh ref={portal} position={[0,1.45,.015]}>
          <torusGeometry args={[.85,.024,8,50]}/>
          <meshBasicMaterial color={won?'#f9d78b':'#607d94'}/>
        </mesh>
        <mesh position={[0,1.45,-.01]}>
          <circleGeometry args={[.9,60]}/>
          <meshBasicMaterial color={won?'#f9bd66':'#0e3149'} transparent opacity={won?.72:.5} side={THREE.DoubleSide}/>
        </mesh>
        <Text position={[0,3,.15]} fontSize={.3} color="#ffe3b6">CORAZÓN DEL BOSQUE</Text>
        {won&&<pointLight position={[0,1.4,.5]} intensity={21} distance={7} color="#ffd47a"/>}
      </group>
      <OrbitControls enablePan={false} enableZoom minDistance={7.8} maxDistance={13.8}
        minPolarAngle={.55} maxPolarAngle={1.34} target={[0,1.35,0]} autoRotate={!reduced&&!won} autoRotateSpeed={.18}/>
      {wrong&&<Text position={[0,4.5,.5]} color="#ff9cbd" fontSize={.36}>ORDEN INCORRECTO · VUELVE A EMPEZAR</Text>}
    </>
  )
}
export default function ForestChamber3D({onComplete,reduced}:{onComplete:()=>void;reduced:boolean}) {
  return (
    <div className="relative h-[340px] w-full bg-[#071b36] sm:h-[480px] lg:h-[580px]">
      <Canvas shadows dpr={[1,1.6]} camera={{position:[6,7,10],fov:48}} gl={{antialias:true,alpha:false,powerPreference:'default'}}
        fallback={<div className="flex h-full items-center justify-center px-5 text-center text-[#F6ECD3]">Este dispositivo no puede iniciar la escena 3D.</div>}>
        <Chamber onComplete={onComplete} reduced={reduced}/>
      </Canvas>
    </div>
  )
}

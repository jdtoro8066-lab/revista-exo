'use client'

import { useCallback, useEffect, useState } from 'react'
import { RotateCcw, X } from 'lucide-react'

const MAP = [
'###############',
'#S....#.......#',
'#.##.#.#.###..#',
'#....#.#...#..#',
'###.##.###.#.##',
'#...#.....#...#',
'#.#.#.###.###.#',
'#.#...#...#...#',
'#.#####.#.#.#.#',
'#...A...#...#.#',
'###.#######.#.#',
'#...#...B...#.#',
'#.#.#.#####.#.#',
'#C#...........E',
'###############',
]
const ITEMS = [{ x: 4, y: 9, symbol: '🔑', name: 'Llave' }, { x: 8, y: 11, symbol: '🍎', name: 'Manzana' }, { x: 1, y: 13, symbol: '💀', name: 'Calavera' }]
const START = { x: 1, y: 1 }

export function BabaYagaMaze({ onClose }: { onClose: () => void }) {
  const [player, setPlayer] = useState(START)
  const [found, setFound] = useState<number[]>([])
  const [steps, setSteps] = useState(0)
  const [won, setWon] = useState(false)
  const move = useCallback((dx: number, dy: number) => {
    if (won) return
    const x = player.x + dx
    const y = player.y + dy
    const tile = MAP[y]?.[x]
    if (!tile || tile === '#') return
    const index = ITEMS.findIndex((item) => item.x === x && item.y === y)
    const next = index >= 0 && !found.includes(index) ? [...found, index] : found
    if (tile === 'E' && next.length < ITEMS.length) return
    setPlayer({ x, y })
    setFound(next)
    setSteps((n) => n + 1)
    if (tile === 'E') setWon(true)
  }, [player, found, won])
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const keys: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }
      const direction = keys[event.key]
      if (direction) { event.preventDefault(); event.stopPropagation(); move(...direction) }
      if (event.key === 'Escape') { event.stopPropagation(); onClose() }
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [move, onClose])
  const reset = () => { setPlayer(START); setFound([]); setSteps(0); setWon(false) }
  return (
    <div role="dialog" aria-modal="true" aria-label="El laberinto de Baba Yagá" className="fixed inset-0 z-[100] overflow-y-auto bg-[#071522]/95 px-3 py-5 text-[#F6ECD3] backdrop-blur-lg sm:px-6">
      <div className="mx-auto max-w-3xl border border-[#D6A94D]/60 bg-[#10243A] p-4 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div><p className="font-display text-xs uppercase tracking-[0.3em] text-[#D6A94D]">EXO · Juego interactivo</p><h2 className="mt-2 font-display text-2xl font-bold uppercase sm:text-4xl">El laberinto de Baba Yagá</h2><p className="mt-2 text-sm text-[#F6ECD3]/75">Guía a Vasilisa por el bosque. Encuentra los tres objetos mágicos y llega a la cabaña.</p></div>
          <button type="button" onClick={onClose} aria-label="Cerrar juego" className="border border-[#F6ECD3]/40 p-2 hover:bg-[#E93A29]"><X /></button>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex gap-3">{ITEMS.map((item, i) => <span key={item.name} className={found.includes(i) ? 'text-[#9FE5A8]' : 'opacity-50'} title={item.name}>{item.symbol} {found.includes(i) ? '✓' : '·'}</span>)}</div>
          <span>Pasos: {steps}</span>
        </div>
        <div className="mx-auto mt-5 grid w-full max-w-[570px] grid-cols-[repeat(15,minmax(0,1fr))] border-4 border-[#D6A94D]/60 bg-[#162B3A]" aria-label="Tablero del laberinto">
          {MAP.flatMap((row, y) => row.split('').map((tile, x) => {
            const itemIndex = ITEMS.findIndex((item) => item.x === x && item.y === y)
            const occupied = player.x === x && player.y === y
            const symbol = occupied ? '🧕' : itemIndex >= 0 && !found.includes(itemIndex) ? ITEMS[itemIndex].symbol : tile === 'E' ? '🏚️' : ''
            return <div key={x + '-' + y} className={'flex aspect-square items-center justify-center text-[clamp(10px,2.7vw,24px)] ' + (tile === '#' ? 'bg-[#38546B] shadow-[inset_0_0_0_1px_#52718A]' : (x + y) % 2 ? 'bg-[#1B3741]' : 'bg-[#213C45]') + (tile === 'E' ? ' ring-2 ring-inset ring-[#D6A94D]' : '')} title={occupied ? 'Vasilisa' : tile === 'E' ? 'Cabaña de Baba Yagá' : undefined}>{symbol}</div>
          }))}
        </div>
        <p aria-live="polite" className="mt-4 text-center text-sm text-[#D6A94D]">{won ? '¡Escapaste del bosque de Baba Yagá!' : found.length === 3 ? '¡Ya tienes los tres objetos! Encuentra la cabaña.' : 'Objetos encontrados: ' + found.length + ' de 3'}</p>
        <div className="mt-4 flex flex-col items-center gap-2">
          <button type="button" onClick={() => move(0, -1)} aria-label="Arriba" className="size-12 border border-[#D6A94D] bg-[#213C55] text-2xl hover:bg-[#E93A29]">↑</button>
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1, 0)} aria-label="Izquierda" className="size-12 border border-[#D6A94D] bg-[#213C55] text-2xl hover:bg-[#E93A29]">←</button>
            <button type="button" onClick={() => move(0, 1)} aria-label="Abajo" className="size-12 border border-[#D6A94D] bg-[#213C55] text-2xl hover:bg-[#E93A29]">↓</button>
            <button type="button" onClick={() => move(1, 0)} aria-label="Derecha" className="size-12 border border-[#D6A94D] bg-[#213C55] text-2xl hover:bg-[#E93A29]">→</button>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 text-xs text-[#F6ECD3]/70"><span>Flechas o WASD · Controles táctiles</span><button type="button" onClick={reset} className="flex items-center gap-2 border border-[#D6A94D] px-3 py-2 text-[#F6ECD3] hover:bg-[#E93A29]"><RotateCcw size={15} /> Reiniciar</button></div>
      </div>
    </div>
  )
}

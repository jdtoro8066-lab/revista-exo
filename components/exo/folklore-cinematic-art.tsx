'use client'

import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'
import { Bone, Egg, Feather, Flame, KeyRound, Moon, PawPrint, Skull, Sparkles, Trees } from 'lucide-react'
import { IvanCinematicArt } from './ivan-cinematic-art'

type FolkloreId = 'baba-yaga' | 'portada-exo' | 'vasilisa' | 'pajaro-de-fuego' | 'koschei' | 'lobo-gris'
type Motif = typeof Skull

type CharacterTheme = {
  background: string
  ink: string
  glow: string
  motifs: readonly Motif[]
}

const THEMES: Record<Exclude<FolkloreId, 'portada-exo'>, CharacterTheme> = {
  'baba-yaga': {
    background: '#F6ECD3',
    ink: '#03738C',
    glow: 'rgba(3,115,140,0.26)',
    motifs: [Trees, Skull, Trees, Skull],
  },
  vasilisa: {
    background: '#B50755',
    ink: '#FBB728',
    glow: 'rgba(251,183,40,0.33)',
    motifs: [Flame, Skull, Flame, Sparkles],
  },
  'pajaro-de-fuego': {
    background: '#FBB728',
    ink: '#B50755',
    glow: 'rgba(242,93,7,0.31)',
    motifs: [Feather, Flame, Feather, Flame],
  },
  koschei: {
    background: '#03738C',
    ink: '#F6ECD3',
    glow: 'rgba(246,236,211,0.22)',
    motifs: [Egg, Bone, KeyRound, Bone],
  },
  'lobo-gris': {
    background: '#2D9EC8',
    ink: '#F6ECD3',
    glow: 'rgba(246,236,211,0.23)',
    motifs: [PawPrint, Moon, PawPrint, Moon],
  },
}

export function characterBackground(id: string) {
  return id === 'portada-exo' ? '#1770AC' : THEMES[id as keyof typeof THEMES]?.background ?? '#1770AC'
}

const placements = [
  { x: '50%', y: '7%', turn: -12, delay: 0 },
  { x: '91%', y: '50%', turn: 9, delay: 0.2 },
  { x: '50%', y: '93%', turn: 14, delay: 0.4 },
  { x: '9%', y: '50%', turn: -9, delay: 0.6 },
]

const flecks = [
  { x: '17%', y: '14%', tx: -9, ty: -23, delay: 0 },
  { x: '75%', y: '8%', tx: 14, ty: -17, delay: 0.5 },
  { x: '88%', y: '32%', tx: 17, ty: -22, delay: 1.3 },
  { x: '14%', y: '67%', tx: -11, ty: -19, delay: 2.0 },
  { x: '78%', y: '81%', tx: 12, ty: -24, delay: 2.6 },
  { x: '45%', y: '91%', tx: -4, ty: -24, delay: 3.0 },
]

export function FolkloreCinematicArt({
  id,
  src,
  alt = '',
  sizes,
  expanded = false,
}: {
  id: string
  src: string
  alt?: string
  sizes: string
  expanded?: boolean
}) {
  const reduced = useReducedMotion() ?? false

  // Iván retains his original cinematic treatment, including his sword frame.
  if (id === 'portada-exo') return <IvanCinematicArt src={src} alt={alt} sizes={sizes} expanded={expanded} />

  const theme = THEMES[id as keyof typeof THEMES]
  if (!theme) return <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" />

  return (
    <div className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      {/* Each character has its own palette color. This only affects their
          illustration frame, not the gallery or any other part of the site. */}
      <div className="absolute inset-0" style={{ backgroundColor: theme.background }} />

      <motion.div
        aria-hidden="true"
        className="absolute inset-[12%] rounded-full"
        style={{
          background: 'radial-gradient(circle, ' + theme.glow + ' 0%, transparent 73%)',
          filter: 'blur(13px)',
        }}
        initial={reduced ? false : { opacity: 0, scale: 0.7 }}
        animate={reduced ? { opacity: 0.8, scale: 1 } : { opacity: [0.65, 1, 0.65], scale: [0.93, 1.08, 0.93] }}
        transition={{ duration: 5.8, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        aria-hidden="true"
        className="absolute inset-[13%] rounded-full border"
        style={{ borderColor: theme.ink, opacity: 0.43, boxShadow: '0 0 24px ' + theme.glow }}
        initial={reduced ? false : { scale: 0.75 }}
        animate={{ scale: 1 }}
        transition={{ duration: reduced ? 0 : 1.1 }}
      />

      <motion.div
        aria-hidden="true"
        className="absolute inset-[7%]"
        initial={reduced ? false : { opacity: 0, scale: 0.75, rotate: -24 }}
        animate={reduced ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 1, scale: 1, rotate: 360 }}
        transition={reduced ? { duration: 0 } : {
          opacity: { duration: 1.2 },
          scale: { duration: 1.3 },
          rotate: { duration: 52, repeat: Infinity, ease: 'linear' },
        }}
      >
        {theme.motifs.map((Icon, i) => {
          const p = placements[i]
          return (
            <motion.div
              key={i}
              className="absolute flex size-[15%] min-h-8 min-w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-[#062D4B]/75 p-1.5"
              style={{ left: p.x, top: p.y, borderColor: theme.ink, color: theme.ink, rotate: p.turn, boxShadow: '0 0 19px ' + theme.glow }}
              initial={reduced ? false : { opacity: 0, scale: 0.5 }}
              animate={reduced ? { opacity: 1, scale: 1 } : { opacity: [0.75, 1, 0.75], scale: [0.92, 1.08, 0.92] }}
              transition={{ duration: reduced ? 0 : 4.1, delay: p.delay, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}
            >
              <Icon className="size-full" strokeWidth={1.6} aria-hidden="true" />
            </motion.div>
          )
        })}
      </motion.div>

      {/* Artwork always stays above the animated ornaments and is never masked. */}
      <motion.div
        className={expanded ? 'absolute inset-[1%] z-10' : 'absolute -inset-[6%] z-10'}
        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.87, filter: 'blur(4px)' }}
        animate={reduced ? { opacity: 1, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' } : {
          opacity: 1,
          y: [0, -8, 0],
          scale: [1, 1.035, 1],
          rotate: [-1.25, 1.25, -1.25],
          filter: 'blur(0px)',
        }}
        transition={reduced ? { duration: 0 } : {
          opacity: { duration: 1.1 },
          filter: { duration: 1.2 },
          y: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" />
      </motion.div>

      {!reduced && flecks.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute z-20 size-1.5 rotate-45"
          style={{ left: p.x, top: p.y, backgroundColor: theme.ink, boxShadow: '0 0 12px 3px ' + theme.glow }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1.4, 0], x: [0, p.tx], y: [0, p.ty] }}
          transition={{ duration: 2.4, delay: p.delay, repeat: Infinity, repeatDelay: 1.2, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

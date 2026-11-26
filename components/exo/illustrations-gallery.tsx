'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Expand, RotateCcw, Sparkles } from 'lucide-react'
import type { Illustration } from '@/lib/content'
import { useDialogKeys } from '@/lib/hooks'
import { IllustrationExperience } from './illustration-puzzle'
import { FolkloreCinematicArt } from './folklore-cinematic-art'
import { SectionHeading } from './ornaments'
import { KoscheiIvanChase } from './audiovisual'
import { FolkloreSpellFormation } from './folklore-spell-formation'

type CardStory = {
  heading: string
  subtitle: string
  story: string
  significance: string
  background: string
}

const stories: Record<string, CardStory> = {
  'baba-yaga': {
    heading: 'Baba Yagá',
    subtitle: 'Guardiana del bosque',
    story: 'En los cuentos eslavos habita una cabaña sobre patas de gallina. Viaja en un mortero y pone a prueba a quienes cruzan su territorio.',
    significance: 'No siempre es villana: puede castigar la imprudencia o ayudar a quien demuestra valor y respeto.',
    background: '#F6ECD3',
  },
  'portada-exo': {
    heading: 'Iván Príncipe',
    subtitle: 'El héroe frente a Koschéi',
    story: 'Iván, protagonista de la portada de EXO, representa al príncipe que se aventura en el mundo encantado y se enfrenta a Koschéi el Inmortal.',
    significance: 'Su caballo azul y su capa roja son parte de la interpretación artística de este relato en EXO.',
    background: '#1770AC',
  },
  vasilisa: {
    heading: 'Vasilisa',
    subtitle: 'La luz en la oscuridad',
    story: 'Con la ayuda de la muñeca que le dejó su madre, Vasilisa supera las pruebas de Baba Yagá y regresa del bosque con una calavera iluminada.',
    significance: 'Su historia habla de intuición, valentía y transformación.',
    background: '#B50755',
  },
  'pajaro-de-fuego': {
    heading: 'Pájaro de Fuego',
    subtitle: 'El ave de las plumas doradas',
    story: 'Su fulgor ilumina la noche. Cuando roba las manzanas doradas del jardín del zar, comienza la búsqueda del príncipe Iván.',
    significance: 'Es símbolo de maravilla, deseo y pruebas que transforman al héroe.',
    background: '#FBB728',
  },
  koschei: {
    heading: 'Koschéi el Inmortal',
    subtitle: 'El secreto de la aguja',
    story: 'Este hechicero temible oculta su muerte lejos de su propio cuerpo: según las versiones del cuento, en una aguja escondida dentro de un huevo.',
    significance: 'Encarna el poder, el temor a la muerte y el desafío que debe superar el héroe.',
    background: '#03738C',
  },
  'lobo-gris': {
    heading: 'El Lobo Gris',
    subtitle: 'El aliado inesperado',
    story: 'En el relato de Iván Zarévich y el Pájaro de Fuego, el lobo se convierte en guía y compañero del príncipe a través de sus difíciles misiones.',
    significance: 'Representa la lealtad y la sabiduría que aparece donde menos se espera.',
    background: '#2D9EC8',
  },
}

const swatches = [
  { color: '#B50755', name: 'Magenta' },
  { color: '#F25D07', name: 'Naranja' },
  { color: '#FBB728', name: 'Dorado' },
  { color: '#F6ECD3', name: 'Crema' },
  { color: '#2D9EC8', name: 'Azul claro' },
  { color: '#1770AC', name: 'Azul real' },
  { color: '#03738C', name: 'Turquesa oscuro' },
]

// A small, transparent tile extracted from the texture supplied by the
// illustrator (TEXTURA.pdf). Its color is controlled exclusively by this section.
const TEXTURE = '/textures/exo-folklore.png'

const SPARKS = [
  { left: '8%', top: '18%', dx: -34, dy: -42, delay: 0.02 },
  { left: '86%', top: '11%', dx: 35, dy: -28, delay: 0.12 },
  { left: '18%', top: '80%', dx: -27, dy: 45, delay: 0.18 },
  { left: '76%', top: '74%', dx: 39, dy: 37, delay: 0.06 },
  { left: '50%', top: '5%', dx: 4, dy: -50, delay: 0.14 },
  { left: '50%', top: '92%', dx: -5, dy: 52, delay: 0.22 },
]

function contrastInk(background: string) {
  const clean = background.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 145 ? '#062D4B' : '#F6ECD3'
}

function MagicCard({
  item,
  index,
  onChoose,
  onEnlarge,
}: {
  item: Illustration
  index: number
  onChoose: (color: string) => void
  onEnlarge: () => void
}) {
  const reduced = useReducedMotion() ?? false
  const [flipped, setFlipped] = useState(false)
  const [spark, setSpark] = useState(0)
  const lore = stories[item.id] ?? {
    heading: item.title,
    subtitle: 'Relatos de EXO',
    story: item.description,
    significance: 'Una reinterpretación visual de los cuentos eslavos.',
    background: '#1770AC',
  }
  const turn = (next: boolean) => {
    setFlipped(next)
    onChoose(lore.background)
    if (!reduced) setSpark((n) => n + 1)
  }

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 48, rotateX: 9, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.85, delay: reduced ? 0 : (index % 3) * 0.13, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
      className="min-w-0"
    >
      <div className="relative aspect-[3/4] w-full">
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: flipped && !reduced ? 180 : 0 }}
          transition={{ duration: reduced ? 0 : 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* The front always contains the entire original PNG, never cropped. */}
          <div
            className="absolute inset-0 overflow-hidden border border-[#F6ECD3]/70 shadow-[0_22px_45px_rgba(0,0,0,0.32)]"
            style={{
              backgroundColor: lore.background,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              visibility: reduced && flipped ? 'hidden' : 'visible',
            }}
          >
            <button
              type="button"
              onClick={() => turn(true)}
              tabIndex={flipped ? -1 : 0}
              aria-label={'Revelar la historia de ' + lore.heading}
              className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-exo-red"
            >
              {/* Original EXO folklore texture over each character's palette color,
                  behind the illustration so it never covers the artwork. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage: 'url(' + TEXTURE + ')',
                  backgroundRepeat: 'repeat',
                  backgroundSize: '160px 180px',
                  opacity: 0.10,
                }}
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-[10px] z-20 border border-[#F6ECD3]/45" />
              <motion.span
                className="pointer-events-none absolute inset-[1%] z-10"
                whileHover={reduced ? undefined : { scale: 1.035, y: -4 }}
                transition={{ duration: 0.5 }}
              >
                <FolkloreCinematicArt id={item.id} src={item.src} sizes="(min-width: 768px) 33vw, 100vw" />
              </motion.span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-[#062D4B]/90 via-[#062D4B]/55 to-transparent px-3 pb-5 pt-16 text-center">
                <span className="mb-1 font-display text-[0.6rem] uppercase tracking-[0.32em] text-[#FBB728]">Carta {String(index + 1).padStart(2, '0')}</span>
                <span className="font-display text-lg font-semibold uppercase tracking-[0.08em] text-[#F6ECD3] md:text-xl">{lore.heading}</span>
                <span className="mt-2 flex items-center gap-1.5 font-display text-[0.58rem] uppercase tracking-[0.2em] text-[#F6ECD3]/80">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Toca para revelar
                </span>
              </span>
            </button>
          </div>

          {/* Double-click the story side to return; the Volver button remains available. */}
          <div
            onDoubleClick={(event) => {
              if (!flipped || (event.target as HTMLElement).closest('button')) return
              turn(false)
            }}
            title={flipped ? 'Doble clic para volver al frente' : undefined}
            className="absolute inset-0 overflow-hidden border border-[#FBB728]/75 bg-[#092D49] text-[#F6ECD3] shadow-[0_22px_45px_rgba(0,0,0,0.35)]"
            style={{
              transform: reduced ? undefined : 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              visibility: reduced && !flipped ? 'hidden' : 'visible',
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-[#FBB728]/40" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'url(' + TEXTURE + ')', backgroundSize: '160px 180px', backgroundRepeat: 'repeat' }} />
            <div className="relative flex h-full flex-col items-center px-5 pb-5 pt-6 text-center sm:px-6 sm:pt-8">
              <Sparkles className="mb-3 size-6 shrink-0 text-[#FBB728]" aria-hidden="true" />
              <p className="font-display text-[0.57rem] uppercase tracking-[0.24em] text-[#FBB728]">Cuentos de la tradición eslava</p>
              <h3 className="mt-2 font-display text-xl font-semibold uppercase leading-tight md:text-2xl">{lore.heading}</h3>
              <p className="mt-1 font-display text-xs italic text-[#F6ECD3]/75">{lore.subtitle}</p>
              <span aria-hidden="true" className="my-3 h-px w-16 shrink-0 bg-[#FBB728]/70" />
              <div className="min-h-0 flex-1 overflow-y-auto text-left [scrollbar-width:thin]">
                <p className="text-[0.8rem] leading-relaxed text-[#F6ECD3]/90 md:text-sm">{lore.story}</p>
                <p className="mt-3 text-[0.77rem] leading-relaxed text-[#F6ECD3]/65 md:text-[0.82rem]">{lore.significance}</p>
              </div>
              <div className="mt-3 flex w-full shrink-0 gap-2">
                <button
                  type="button"
                  tabIndex={flipped ? 0 : -1}
                  onClick={() => turn(false)}
                  className="flex flex-1 items-center justify-center gap-1 border border-[#FBB728]/55 px-2 py-2 font-display text-[0.61rem] uppercase tracking-wider transition-colors hover:bg-[#FBB728]/15 focus-visible:outline-2 focus-visible:outline-[#FBB728]"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Volver
                </button>
                <button
                  type="button"
                  tabIndex={flipped ? 0 : -1}
                  onClick={onEnlarge}
                  className="flex flex-1 items-center justify-center gap-1 border border-[#FBB728]/55 px-2 py-2 font-display text-[0.61rem] uppercase tracking-wider transition-colors hover:bg-[#FBB728]/15 focus-visible:outline-2 focus-visible:outline-[#FBB728]"
                >
                  <Expand className="size-3.5" aria-hidden="true" />
                  Ampliar / jugar
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* A short magical flash and flying sparkles accompany each turn. */}
        <AnimatePresence>
          {spark > 0 && !reduced && (
            <motion.div
              key={spark}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 z-10"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.15, delay: 0.3 }}
            >
              <motion.div
                className="absolute inset-[10%] rounded-full"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1.3, opacity: [0, 0.55, 0] }}
                transition={{ duration: 0.85 }}
                style={{ boxShadow: '0 0 70px 15px #FBB728, inset 0 0 55px #F6ECD3' }}
              />
              {SPARKS.map((s, i) => (
                <motion.span
                  key={i}
                  className="absolute size-2 rotate-45 bg-[#FBB728] shadow-[0_0_15px_3px_rgba(251,183,40,0.9)]"
                  style={{ left: s.left, top: s.top }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], scale: [0, 1.4, 0.2], x: s.dx, y: s.dy }}
                  transition={{ duration: 0.85, delay: s.delay }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  )
}

export function IllustrationsGallery({ items }: { items: Illustration[] }) {
  const [fieldColor, setFieldColor] = useState('#1770AC')
  const [chaseMagic, setChaseMagic] = useState(0)
  const [sceneMode, setSceneMode] = useState<'ritual' | 'chase'>('ritual')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const reduced = useReducedMotion() ?? false
  const open = openIndex !== null
  const current = open ? items[openIndex] : null
  const ink = contrastInk(fieldColor)
  const isLight = ink === '#062D4B'
  const step = (d: number) => setOpenIndex((i) => (i === null ? i : (i + d + items.length) % items.length))
  useDialogKeys(open, { onClose: () => setOpenIndex(null), onPrev: () => step(-1), onNext: () => step(1) })

  return (
    <section id="ilustraciones" aria-labelledby="ilustraciones-title" className="relative overflow-hidden bg-exo-deep py-24 md:py-36">
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div id="ilustraciones-title">
          <SectionHeading
            eyebrow="Galería encantada"
            title="Ilustraciones"
            description="Descubre seis cartas de cuentos eslavos y sus relatos. Al final de esta galería, reúne a los personajes para crear hechizos de ornamentos rusos o juega la persecución de Iván."
          />
        </div>

        {/* Only this exhibition panel changes its solid background color. */}
        <div className="relative mt-12 overflow-hidden border border-[#F6ECD3]/20 p-4 pb-10 sm:p-6 md:mt-16 md:p-9 md:pb-12">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            animate={{ backgroundColor: fieldColor }}
            transition={{ duration: reduced ? 0 : 0.85, ease: 'easeInOut' }}
          />
          <div className="relative z-10 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: isLight ? '#062D4B35' : '#F6ECD355' }}>
            <div style={{ color: ink }}>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.24em]">Elige el color del relato</p>
              <p className="mt-1 text-xs opacity-75">Toca una carta o selecciona un color. El resto de EXO no cambia.</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Cambiar el fondo de la galería">
              {swatches.map((swatch) => (
                <button
                  key={swatch.color}
                  type="button"
                  onClick={() => setFieldColor(swatch.color)}
                  aria-label={'Fondo ' + swatch.name}
                  aria-pressed={fieldColor === swatch.color}
                  title={swatch.name}
                  className="size-8 rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBB728] sm:size-9"
                  style={{
                    backgroundColor: swatch.color,
                    borderColor: fieldColor === swatch.color ? ink : '#F6ECD370',
                    boxShadow: fieldColor === swatch.color ? '0 0 0 2px ' + swatch.color + ', 0 0 0 4px ' + ink : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <ol className="relative z-10 mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8" aria-label="Cartas mágicas de las ilustraciones de EXO">
            {items.map((item, index) => (
              <MagicCard key={item.id} item={item} index={index} onChoose={setFieldColor} onEnlarge={() => setOpenIndex(index)} />
            ))}
          </ol>

          {/* One interactive space in the existing illustration gallery.
              Default: all six characters unite to conjure folklore patterns.
              The Iván/Koschéi chase remains playable on phones. */}
          <div className="relative z-10 mt-10 overflow-hidden border border-[#FBB728]/45 bg-[#092D49] shadow-[0_20px_45px_rgba(0,0,0,0.26)] sm:mt-12">
            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-[#FBB728]/35 bg-[#071e37] px-3 py-3 font-display text-xs uppercase tracking-[0.12em] sm:justify-between sm:px-5">
              <span className="text-[#FBB728]">Los personajes cobran vida</span>
              <div className="flex items-center gap-2" role="group" aria-label="Elegir experiencia interactiva">
                <button type="button" onClick={() => setSceneMode('ritual')}
                  aria-pressed={sceneMode === 'ritual'}
                  className={'min-h-10 border px-3 py-2 transition-colors ' + (sceneMode === 'ritual' ? 'border-[#FBB728] bg-[#FBB728]/15 text-[#FBB728]' : 'border-[#F6ECD3]/35 text-[#F6ECD3] hover:bg-[#F6ECD3]/10')}>
                  Hechizo colectivo
                </button>
                <button type="button" onClick={() => setSceneMode('chase')}
                  aria-pressed={sceneMode === 'chase'}
                  className={'min-h-10 border px-3 py-2 transition-colors ' + (sceneMode === 'chase' ? 'border-[#FBB728] bg-[#FBB728]/15 text-[#FBB728]' : 'border-[#F6ECD3]/35 text-[#F6ECD3] hover:bg-[#F6ECD3]/10')}>
                  Persecución
                </button>
              </div>
            </div>
            {sceneMode === 'ritual' ? (
              <FolkloreSpellFormation characters={items} />
            ) : (
              <div className="relative h-[350px] touch-none overscroll-contain overflow-hidden sm:h-[450px] lg:h-[500px]"
                role="group" aria-label="Iván huye de Koschéi: escena interactiva de las ilustraciones">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,rgba(22,114,172,0.5),transparent_64%),linear-gradient(180deg,#091d39,#174257)]" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20"
                  style={{ backgroundImage: 'url(' + TEXTURE + ')', backgroundRepeat: 'repeat', backgroundSize: '160px 180px' }} />
                <motion.div key={chaseMagic} aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(245,91,197,0.32),transparent_55%)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: chaseMagic % 2 ? 0.7 : 0.24 }}
                  transition={{ duration: 0.55 }} />
                <p className="pointer-events-none absolute inset-x-3 top-4 z-40 text-center font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#FBB728] sm:top-6 sm:text-sm">
                  Iván escapa · Koschéi lo persigue
                </p>
                <KoscheiIvanChase playing={false} reducedMotion={reduced} onMagic={() => setChaseMagic((value) => value + 1)} />
                <p className="pointer-events-none absolute inset-x-3 bottom-3 z-40 mx-auto max-w-lg bg-[#092D49]/85 px-4 py-3 text-center text-xs leading-relaxed text-[#F6ECD3] sm:bottom-5">
                  En computador, mueve el cursor. En celular, toca y arrastra para guiar a Iván y escapar de Koschéi.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {current && (
          <IllustrationExperience
            key={current.id}
            illustration={current}
            onClose={() => setOpenIndex(null)}
            onPrevious={() => step(-1)}
            onNext={() => step(1)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Expand, RotateCcw, Sparkles } from 'lucide-react'
import type { Illustration } from '@/lib/content'
import { useDialogKeys } from '@/lib/hooks'
import { IllustrationExperience } from './illustration-puzzle'
import { IvanCinematicArt } from './ivan-cinematic-art'
import { SectionHeading } from './ornaments'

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
// Alternating story-colored shutters reveal the original artworks as an animated mosaic.
const MOSAIC_COLORS = ['#B50755', '#F25D07', '#FBB728', '#F6ECD3', '#2D9EC8', '#1770AC', '#03738C']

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
              <span aria-hidden="true" className="pointer-events-none absolute inset-[10px] border border-[#F6ECD3]/45" />
              <motion.span
                className="pointer-events-none absolute inset-[3%]"
                whileHover={reduced ? undefined : { scale: 1.035, y: -4 }}
                transition={{ duration: 0.5 }}
              >
                {item.id === 'portada-exo' ? (
                  <IvanCinematicArt src={item.src} sizes="(min-width: 768px) 33vw, 100vw" />
                ) : (
                  <Image src={item.src} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-contain" />
                )}
              </motion.span>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-[#062D4B]/90 via-[#062D4B]/55 to-transparent px-3 pb-5 pt-16 text-center">
                <span className="mb-1 font-display text-[0.6rem] uppercase tracking-[0.32em] text-[#FBB728]">Carta {String(index + 1).padStart(2, '0')}</span>
                <span className="font-display text-lg font-semibold uppercase tracking-[0.08em] text-[#F6ECD3] md:text-xl">{lore.heading}</span>
                <span className="mt-2 flex items-center gap-1.5 font-display text-[0.58rem] uppercase tracking-[0.2em] text-[#F6ECD3]/80">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Toca para revelar
                </span>
              </span>
            </button>
          </div>

          {/* A living editorial mosaic: entire horizontal strips of rectangular
              color panels and image windows slide like the supplied Jitter
              reference. Individual blocks also lift vertically. This isn't a
              flashing overlay; the artwork is genuinely revealed between tiles. */}
          {!reduced && !flipped && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {Array.from({ length: 4 }, (_, row) => (
                <motion.div
                  key={row}
                  className="absolute left-[-25%] grid h-1/4 w-[150%] grid-cols-6"
                  style={{ top: row * 25 + '%' }}
                  initial={false}
                  animate={{
                    x: row % 2 === 0 ? ['0%', '15%', '0%', '-15%', '0%'] : ['-15%', '0%', '15%', '0%', '-15%'],
                  }}
                  transition={{
                    duration: 7.2 + row * 0.55,
                    ease: 'easeInOut',
                    times: [0, 0.25, 0.5, 0.75, 1],
                    repeat: Infinity,
                  }}
                >
                  {Array.from({ length: 6 }, (_, col) => {
                    const signature = (col * 7 + row * 5 + index * 3) % 9
                    const colored = signature < 4
                    const imageWindow = signature === 4 || signature === 7
                    return (
                      <motion.div
                        key={col}
                        className="relative h-full overflow-hidden border-[0.5px] border-[#F6ECD3]/10"
                        initial={false}
                        animate={{
                          y: (row + col) % 3 === 0 ? ['0%', '-25%', '0%', '25%', '0%'] : ['0%', '20%', '0%', '-20%', '0%'],
                          opacity: colored ? [0.88, 0.98, 0.88, 0.94, 0.88] : [0.88, 0.94, 0.88, 1, 0.88],
                        }}
                        transition={{
                          duration: 6.4 + ((row + col) % 3) * 0.9,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: (row * 2 + col) * 0.11,
                        }}
                        style={colored ? {
                          backgroundColor: MOSAIC_COLORS[(index + row * 2 + col) % MOSAIC_COLORS.length],
                        } : imageWindow ? {
                          backgroundColor: '#F6ECD3',
                          backgroundImage: 'url("' + item.src + '")',
                          backgroundSize: '400% 400%',
                          backgroundPosition: (Math.min(3, col % 4) * 100 / 3) + '% ' + (row * 100 / 3) + '%',
                          backgroundRepeat: 'no-repeat',
                        } : {
                          backgroundColor: 'transparent',
                        }}
                      >
                        {colored && (
                          <span
                            className="absolute inset-0 opacity-25"
                            style={{ backgroundImage: 'url(' + TEXTURE + ')', backgroundSize: '140px 160px' }}
                          />
                        )}
                      </motion.div>
                    )
                  })}
                </motion.div>
              ))}
              {/* A light grid ties the motion together without hiding the art. */}
              <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-15">
                {Array.from({ length: 16 }, (_, cell) => <span key={cell} className="border border-[#F6ECD3]/35" />)}
              </div>
            </div>
          )}

          {/* The back is a legible folklore story card. */}
          <div
            className="absolute inset-0 overflow-hidden border border-[#FBB728]/75 bg-[#092D49] text-[#F6ECD3] shadow-[0_22px_45px_rgba(0,0,0,0.35)]"
            style={{
              transform: reduced ? undefined : 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              visibility: reduced && !flipped ? 'hidden' : 'visible',
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-[9px] border border-[#FBB728]/40" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'url(' + TEXTURE + ')', backgroundSize: '175px 197px' }} />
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
            description="Descubre seis cartas de cuentos eslavos, sus relatos y un mosaico de colores en movimiento. Amplía cada ilustración y resuelve su rompecabezas para recibir un mensaje mágico."
          />
        </div>

        {/* Only this exhibition panel changes palette and pattern contrast. */}
        <div className="relative mt-12 overflow-hidden border border-[#F6ECD3]/20 p-4 pb-10 sm:p-6 md:mt-16 md:p-9 md:pb-12">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            animate={{ backgroundColor: fieldColor }}
            transition={{ duration: reduced ? 0 : 0.85, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            animate={{ backgroundColor: ink, opacity: isLight ? 0.14 : 0.2 }}
            transition={{ duration: reduced ? 0 : 0.85 }}
            style={{
              maskImage: 'url(' + TEXTURE + ')',
              WebkitMaskImage: 'url(' + TEXTURE + ')',
              maskRepeat: 'repeat',
              WebkitMaskRepeat: 'repeat',
              maskSize: '320px 360px',
              WebkitMaskSize: '320px 360px',
            }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#062D4B]/5 to-[#062D4B]/15" />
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

'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { DiamondRule, SectionHeading } from './ornaments'

const pillars = [
  { title: 'Ornamento', text: 'La geometría del bordado y la talla como lenguaje visual.' },
  { title: 'Estructura', text: 'Los patrones invisibles que sostienen cada relato maravilloso.' },
  { title: 'Oficio', text: 'Ilustración, marioneta y animación hechas a mano.' },
]

export function About() {
  return (
    <section id="sobre-exo" aria-labelledby="sobre-title" className="relative overflow-hidden bg-exo-cream py-24 text-exo-deep md:py-36">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 md:px-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-sm lg:col-span-5"
        >
          <div aria-hidden="true" className="absolute -inset-4 -z-0 rotate-2 bg-exo-red" />
          <Image
            src="/exo/contraportada-01.jpg"
            alt="Contraportada de EXO con el ave coronada dentro de un rombo ornamental"
            width={1109}
            height={1418}
            sizes="(min-width: 1024px) 24rem, 80vw"
            className="relative h-auto w-full"
          />
        </motion.div>

        <div className="flex flex-col gap-8 lg:col-span-6 lg:col-start-7">
          <div id="sobre-title" className="[&_h2]:text-exo-deep [&_p]:text-exo-deep/75">
            <SectionHeading eyebrow="Manifiesto" title="Sobre EXO" />
          </div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="text-pretty text-xl leading-relaxed text-exo-deep/85"
          >
            EXO es una revista de cultura, arte y relatos tradicionales. Cada número viaja a un territorio y reúne a los
            artistas, investigadores y artesanos que custodian sus historias. Empezamos por Rusia: por el ornamento que
            protege, el relato que estructura y la marioneta que da vida.
          </motion.p>
          <div className="max-w-sm [&_path]:stroke-exo-deep">
            <DiamondRule />
          </div>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {pillars.map((p, i) => (
              <motion.li
                key={p.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="flex flex-col gap-2"
              >
                <span aria-hidden="true" className="size-2.5 rotate-45 bg-exo-red" />
                <h3 className="font-display text-lg font-semibold uppercase tracking-wide">{p.title}</h3>
                <p className="text-sm leading-relaxed text-exo-deep/70">{p.text}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

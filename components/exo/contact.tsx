'use client'

import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { CornerKnot, SectionHeading } from './ornaments'

const CONTACT_EMAIL = 'hola@exo-revista.com'

const field =
  'w-full border-b border-exo-cream/25 bg-transparent py-3 text-lg text-exo-cream placeholder:text-exo-cream/35 focus:border-exo-red focus:outline-none'

export function Contact() {
  const [error, setError] = useState<string | null>(null)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    if (!name || !email || !message) {
      setError('Completa todos los campos.')
      return
    }
    setError(null)
    const body = `${message}\n\n— ${name} (${email})`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Contacto EXO — ${name}`)}&body=${encodeURIComponent(body)}`
  }

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="relative overflow-hidden bg-exo-deep py-24 md:py-36">
      <div aria-hidden="true" className="exo-texture absolute inset-0" />
      <div aria-hidden="true" className="absolute -left-16 bottom-0 w-56 opacity-20">
        <CornerKnot />
      </div>
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-14 px-5 md:px-8 lg:grid-cols-12">
        <div className="flex flex-col gap-8 lg:col-span-5">
          <div id="contacto-title">
            <SectionHeading
              eyebrow="Escríbenos"
              title="Contacto"
              description="Colaboraciones, propuestas para próximos números o simplemente una historia que merece ser contada."
            />
          </div>
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-display text-xl text-exo-cream underline decoration-exo-red decoration-2 underline-offset-8 hover:text-exo-red">
            {CONTACT_EMAIL}
          </a>
        </div>

        <motion.form
          onSubmit={onSubmit}
          noValidate
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
          className="flex flex-col gap-8 lg:col-span-6 lg:col-start-7"
        >
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-exo-cream/60">Nombre</span>
              <input name="name" autoComplete="name" required className={field} placeholder="Tu nombre" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-exo-cream/60">Correo</span>
              <input name="email" type="email" autoComplete="email" required className={field} placeholder="tu@correo.com" />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-display text-[0.65rem] uppercase tracking-[0.3em] text-exo-cream/60">Mensaje</span>
            <textarea name="message" rows={4} required className={`${field} resize-none`} placeholder="Cuéntanos tu relato…" />
          </label>
          {error ? (
            <p role="alert" className="text-sm text-exo-red">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            className="group inline-flex items-center gap-4 self-start bg-exo-red px-7 py-4 font-display text-sm font-semibold uppercase tracking-[0.25em] text-exo-cream transition-transform hover:-translate-y-0.5"
          >
            Enviar mensaje
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </motion.form>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-exo-cream/10 bg-exo-deep">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-center md:flex-row md:px-8 md:text-left">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-exo-cream/60">
          EXO — Revista de cultura, arte y relatos tradicionales
        </p>
        <p className="text-sm text-exo-cream/40">© {new Date().getFullYear()} EXO. N.º 01 — Rusia.</p>
      </div>
    </footer>
  )
}

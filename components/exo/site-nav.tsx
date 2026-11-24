'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { navItems } from '@/lib/content'
import { cn } from '@/lib/utils'

export function SiteNav() {
  const [active, setActive] = useState<string>('inicio')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))

    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500',
        scrolled ? 'border-b border-exo-cream/10 bg-exo-deep/80 backdrop-blur-md' : 'border-b border-transparent',
      )}
    >
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#inicio" className="flex items-center gap-2 font-display text-lg font-semibold tracking-[0.3em] text-exo-cream">
          <span aria-hidden="true" className="inline-block size-2.5 rotate-45 bg-exo-red" />
          EXO
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = active === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative px-3 py-2 font-display text-[0.7rem] font-medium uppercase tracking-[0.22em] transition-colors',
                    isActive ? 'text-exo-cream' : 'text-exo-cream/55 hover:text-exo-cream',
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-0.5 flex justify-center"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    >
                      <span className="size-1.5 rotate-45 bg-exo-red" />
                    </motion.span>
                  ) : null}
                </a>
              </li>
            )
          })}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex size-10 items-center justify-center text-exo-cream lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          <span className="sr-only">{open ? 'Cerrar menú' : 'Abrir menú'}</span>
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-exo-cream/10 bg-exo-deep lg:hidden"
          >
            <ul className="flex flex-col px-5 py-4">
              {navItems.map((item, i) => (
                <motion.li key={item.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 py-3 font-display text-sm uppercase tracking-[0.25em]',
                      active === item.id ? 'text-exo-cream' : 'text-exo-cream/60',
                    )}
                  >
                    <span aria-hidden="true" className={cn('size-1.5 rotate-45', active === item.id ? 'bg-exo-red' : 'bg-exo-cream/20')} />
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}

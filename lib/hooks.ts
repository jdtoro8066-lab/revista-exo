'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export function useDialogKeys(open: boolean, handlers: { onClose: () => void; onPrev?: () => void; onNext?: () => void }) {
  const ref = useRef(handlers)
  ref.current = handlers

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ref.current.onClose()
      if (e.key === 'ArrowLeft') ref.current.onPrev?.()
      if (e.key === 'ArrowRight') ref.current.onNext?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [open])
}

export async function toggleFullscreen(el: HTMLElement | null) {
  if (!el) return
  if (document.fullscreenElement) {
    await document.exitFullscreen()
  } else {
    await el.requestFullscreen?.()
  }
}

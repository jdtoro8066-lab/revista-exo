export function ExoLoader({ label = 'Preparando la sala…' }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-5">
      <span aria-hidden="true" className="relative flex size-12 items-center justify-center">
        <span className="absolute inset-0 rotate-45 border border-exo-red/80 motion-safe:animate-[spin_4s_linear_infinite]" />
        <span className="absolute inset-2.5 rotate-45 border border-exo-cream/30" />
        <span className="size-2 rotate-45 bg-exo-cream motion-safe:animate-pulse" />
      </span>
      <span className="font-display text-[0.65rem] uppercase tracking-[0.35em] text-exo-cream/70">{label}</span>
    </div>
  )
}

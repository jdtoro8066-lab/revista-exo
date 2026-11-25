import { ArrowDownToLine, CheckCircle2, Clock3, Download, ExternalLink, QrCode, ShieldCheck, Smartphone } from 'lucide-react'

const configuredUrl = process.env.NEXT_PUBLIC_EXO_APK_URL?.trim() ?? ''
// Only publish a real download once its URL has been explicitly configured.
// A missing APK must never lead visitors to a broken or misleading download link.
const downloadUrl = /^https:\/\//i.test(configuredUrl) || configuredUrl.startsWith('/downloads/')
  ? configuredUrl
  : ''

export function AppDownload() {
  const available = Boolean(downloadUrl)

  return (
    <section
      id="descargar-app"
      aria-labelledby="descargar-app-title"
      className="relative isolate overflow-hidden border-y border-exo-cream/10 bg-exo-deep py-20 md:py-28"
    >
      <div aria-hidden="true" className="exo-texture pointer-events-none absolute inset-0 -z-10 opacity-20" />
      <div className="relative mx-auto grid max-w-7xl gap-9 px-5 md:px-8 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-16">
        <div>
          <div className="mb-5 flex items-center gap-3 font-display text-xs uppercase tracking-[0.3em] text-exo-red">
            <span className="size-2 rotate-45 bg-exo-red" aria-hidden="true" />
            Experiencia para Android
          </div>
          <h2 id="descargar-app-title" className="max-w-xl font-display text-4xl font-semibold uppercase leading-tight text-exo-cream md:text-5xl">
            EXO — Rusia AR
          </h2>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-exo-cream/75">
            Lleva el universo de EXO a tu celular. Descubre nuestra experiencia de realidad aumentada inspirada en los relatos y el arte ruso.
          </p>
          <div className="mt-7 flex flex-wrap gap-4 text-sm text-exo-cream/80">
            <span className="inline-flex items-center gap-2"><Smartphone className="size-4 text-exo-red" aria-hidden="true" /> Para celulares Android</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-exo-red" aria-hidden="true" /> Descarga desde EXO</span>
          </div>
        </div>

        <div className="relative border border-exo-cream/30 bg-[#092D49] p-5 shadow-[0_25px_60px_rgba(0,0,0,0.25)] sm:p-8">
          <span aria-hidden="true" className="pointer-events-none absolute inset-2 border border-exo-cream/10" />
          <div className="relative flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center border border-exo-red/60 bg-exo-red/10 text-exo-cream">
              <Smartphone className="size-8" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold uppercase tracking-widest text-exo-cream">EXO — Rusia AR</p>
              <p className="mt-1 text-sm text-exo-cream/60">Aplicación para Android · APK</p>
            </div>
          </div>

          {available ? (
            <>
              <a
                href={downloadUrl}
                download={downloadUrl.startsWith('/') ? 'EXO-Rusia-AR.apk' : undefined}
                className="relative mt-7 flex w-full items-center justify-center gap-3 bg-exo-red px-6 py-4 text-center font-display text-sm font-bold uppercase tracking-widest text-exo-cream transition-colors hover:bg-[#E52D23] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-exo-cream"
              >
                <Download className="size-5" aria-hidden="true" />
                Descargar aplicación EXO
                {!downloadUrl.startsWith('/') && <ExternalLink className="size-4" aria-hidden="true" />}
              </a>
              <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-exo-cream/65">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#7AD4B2]" aria-hidden="true" />
                Descarga el APK y ábrelo desde tu dispositivo Android para instalarlo.
              </p>
            </>
          ) : (
            <>
              <div className="relative mt-7 flex w-full items-center justify-center gap-3 border border-exo-cream/20 bg-exo-cream/10 px-6 py-4 text-center font-display text-sm font-bold uppercase tracking-widest text-exo-cream/75">
                <Clock3 className="size-5" aria-hidden="true" />
                Descarga próximamente
              </div>
              <p className="mt-4 text-sm leading-relaxed text-exo-cream/65">
                El archivo APK aún no está publicado. Activaremos aquí la descarga cuando esté disponible.
              </p>
            </>
          )}

          <div className="relative mt-6 flex items-start gap-3 border-t border-exo-cream/15 pt-5 text-sm leading-relaxed text-exo-cream/65">
            <QrCode className="mt-0.5 size-5 shrink-0 text-exo-red" aria-hidden="true" />
            <span>El código QR para descargar la aplicación se habilitará junto con el archivo APK.</span>
          </div>
        </div>
      </div>
    </section>
  )
}

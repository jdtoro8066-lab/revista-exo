import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Jost, Hind_Madurai } from 'next/font/google'
import './globals.css'

// Jost is a provisional geometric stand-in for Futura. To use licensed Futura,
// drop the files in /public/fonts and enable the @font-face block in globals.css.
const display = Jost({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jost',
  display: 'swap',
})

const body = Hind_Madurai({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-hind',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'EXO — Revista de cultura, arte y relatos tradicionales',
  description:
    'EXO N.º 01 — Rusia. Donde habitan los relatos antiguos: revista editorial, ilustración, audiovisual y experiencias 3D inspiradas en el folclore eslavo.',
  generator: 'v0.app',
  openGraph: {
    title: 'EXO — Donde habitan los relatos antiguos',
    description: 'Revista de cultura, arte y relatos tradicionales. N.º 01 — Rusia.',
    images: ['/exo/portada-01-rusia.png'],
    locale: 'es_ES',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#062D4B',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

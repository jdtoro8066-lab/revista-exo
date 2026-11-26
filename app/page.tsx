import { currentIssue, illustrations, models, projects, videos } from '@/lib/content'
import { MotionProvider } from '@/components/exo/motion-provider'
import { SiteNav } from '@/components/exo/site-nav'
import { Hero } from '@/components/exo/hero'
import { AppDownload } from '@/components/exo/app-download'
import { PdfMagazineReader } from '@/components/exo/pdf-magazine-reader'
import { IllustrationsGallery } from '@/components/exo/illustrations-gallery'
import { Audiovisual } from '@/components/exo/audiovisual'
import { DestinyLoom } from '@/components/exo/destiny-loom'
import { StoryObservatory } from '@/components/exo/story-observatory'
import { EnchantedMirrorCabinet } from '@/components/exo/enchanted-mirror-cabinet'
import { PhotoGallery } from '@/components/exo/photo-gallery'
import { Experiences3D } from '@/components/exo/experiences-3d'
import { Projects } from '@/components/exo/projects'
import { About } from '@/components/exo/about'
import { Contact, Footer } from '@/components/exo/contact'

export default function Page() {
  return (
    <MotionProvider>
      <SiteNav />
      <main>
        <Hero />
        <AppDownload />
        <PdfMagazineReader issue={currentIssue} />
        <IllustrationsGallery items={illustrations} />
        <Audiovisual items={videos} />
        <PhotoGallery />
        <Experiences3D items={models} />
        <div id="juegos" aria-label="Juegos y experiencias interactivas de EXO">
          <div className="border-t border-[#E7C477]/25 bg-[#061A32] px-5 pb-2 pt-16 text-center text-[#F6ECD3]">
            <p className="font-display text-xs uppercase tracking-[.28em] text-[#F6C56B]">Experiencias interactivas</p>
            <h2 className="mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">Juegos y minijuegos</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#F6ECD3]/70">
              Descubre relatos, conecta estrellas y rompe los hechizos de EXO.
            </p>
          </div>
          <DestinyLoom />
          <StoryObservatory />
          <EnchantedMirrorCabinet />
        </div>
        <Projects items={projects} />
        <About />
        <Contact />
      </main>
      <Footer />
    </MotionProvider>
  )
}

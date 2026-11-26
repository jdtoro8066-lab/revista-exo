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
import { HeartForestGame } from '@/components/exo/heart-forest-game'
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
        <DestinyLoom />
        <StoryObservatory />
        <EnchantedMirrorCabinet />
        <HeartForestGame />
        <Audiovisual items={videos} />
        <Experiences3D items={models} />
        <Projects items={projects} />
        <About />
        <Contact />
      </main>
      <Footer />
    </MotionProvider>
  )
}

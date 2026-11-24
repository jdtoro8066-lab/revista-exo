export type MagazinePage = {
  src: string
  alt: string
  width: number
  height: number
}

export type MagazineIssue = {
  number: string
  country: string
  title: string
  tagline: string
  pdfUrl: string | null
  pages: MagazinePage[]
}

export type Illustration = {
  id: string
  title: string
  description: string
  technique: string
  year: number
  src: string
  width: number
  height: number
}

export type VideoSource =
  | { kind: 'file'; src: string }
  | { kind: 'youtube'; id: string }
  | { kind: 'vimeo'; id: string }

export type VideoProject = {
  id: string
  title: string
  category: string
  description: string
  duration: string
  thumbnail: string
  source: VideoSource
}

export type ModelProject = {
  id: string
  title: string
  description: string
  material: string
  year: number
  model: 'matryoshka' | 'ornament' | 'firebird-egg'
  modelUrl?: string
}

export type Project = {
  id: string
  index: string
  title: string
  discipline: string
  description: string
  image: string
  year: number
}

export const currentIssue: MagazineIssue = {
  number: 'N.º 01',
  country: 'Rusia',
  title: 'EXO',
  tagline: 'Donde habitan los relatos antiguos',
  pdfUrl: null,
  pages: [
    { src: '/exo/portada-01-rusia.png', alt: 'Portada de EXO N.º 01 Rusia: jinete sobre caballo azul con capa roja', width: 832, height: 1076 },
    { src: '/pages/pagina-02.png', alt: 'Página interior dedicada a Iván Bilibin con ilustración del Pájaro de Fuego', width: 896, height: 1200 },
    { src: '/pages/pagina-03.png', alt: 'Página interior dedicada a Vladímir Propp con diagrama de las 31 funciones', width: 896, height: 1200 },
    { src: '/pages/pagina-04.png', alt: 'Página interior dedicada a Jiří Trnka con marioneta de madera', width: 912, height: 1168 },
    { src: '/pages/pagina-05.png', alt: 'Página interior con la cabaña de Baba Yaga en un bosque nevado', width: 912, height: 1168 },
    { src: '/exo/contraportada-01.jpg', alt: 'Contraportada de EXO con símbolo ornamental del ave coronada', width: 1109, height: 1418 },
  ],
}

export const illustrations: Illustration[] = [
  {
    id: 'pajaro-de-fuego',
    title: 'El Pájaro de Fuego',
    description: 'El ave luminosa que cruza el bosque nocturno, guardiana de las manzanas doradas en el jardín del zar.',
    technique: 'Pintura digital, pinceles de óleo',
    year: 2026,
    src: '/illustrations/pajaro-de-fuego.png',
    width: 1376,
    height: 768,
  },
  {
    id: 'vasilisa',
    title: 'Vasilisa la Hermosa',
    description: 'La joven atraviesa el bosque con la calavera encendida que Baba Yaga le entregó como luz.',
    technique: 'Ilustración digital, textura gouache',
    year: 2026,
    src: '/illustrations/vasilisa.png',
    width: 768,
    height: 1376,
  },
  {
    id: 'koschei',
    title: 'Koschéi el Inmortal',
    description: 'El rey hechicero que escondió su muerte en una aguja, dentro de un huevo, dentro de un pato.',
    technique: 'Pintura digital',
    year: 2025,
    src: '/illustrations/koschei.png',
    width: 1024,
    height: 1024,
  },
  {
    id: 'sadko',
    title: 'Sadko en el reino del mar',
    description: 'El músico de Nóvgorod toca el gusli ante el Zar del Mar en su palacio sumergido.',
    technique: 'Ilustración digital, acuarela',
    year: 2025,
    src: '/illustrations/sadko.png',
    width: 1376,
    height: 768,
  },
  {
    id: 'sirin',
    title: 'Sirin',
    description: 'Ave del paraíso con rostro de mujer, cuyo canto hace olvidar todas las penas del mundo.',
    technique: 'Pintura digital, ornamento vectorial',
    year: 2026,
    src: '/illustrations/sirin.png',
    width: 768,
    height: 1376,
  },
]

export const videos: VideoProject[] = [
  {
    id: 'figuras-3d',
    title: 'Figuras 3D',
    category: 'Modelado · Animación 3D',
    description: 'Las piezas de la sala de volumen cobran vida: modelado, materiales y movimiento de las figuras de EXO.',
    duration: 'YouTube',
    thumbnail: '/videos/figuras-3d.jpg',
    source: { kind: 'youtube', id: 'bP890Wiw7zM' },
  },
  {
    id: 'proceso-portada',
    title: 'Proceso: el jinete de la portada',
    category: 'Proceso creativo',
    description: 'Del boceto a lápiz a la pintura final de la portada N.º 01, capa por capa.',
    duration: '0:05',
    thumbnail: '/exo/portada-01-rusia.png',
    source: { kind: 'file', src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
  },
  {
    id: 'motion-ornamento',
    title: 'Ornamento en movimiento',
    category: 'Motion graphics',
    description: 'Estudio animado de los patrones geométricos eslavos que estructuran la identidad de EXO.',
    duration: '0:05',
    thumbnail: '/exo/contraportada-01.jpg',
    source: { kind: 'file', src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm' },
  },
  {
    id: 'corto-pajaro',
    title: 'El vuelo del Pájaro de Fuego',
    category: 'Cortometraje',
    description: 'Pieza animada inspirada en el relato tradicional y en la ilustración de Bilibin.',
    duration: '0:05',
    thumbnail: '/illustrations/pajaro-de-fuego.png',
    source: { kind: 'file', src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
  },
]

export const models: ModelProject[] = [
  {
    id: 'matryoshka',
    title: 'Matrioska ornamental',
    description: 'Una muñeca tallada digitalmente que contiene, como los relatos, otras historias dentro de sí.',
    material: 'Madera lacada, pigmento rojo',
    year: 2026,
    model: 'matryoshka',
  },
  {
    id: 'ornamento',
    title: 'Rombo protector',
    description: 'El símbolo geométrico de la contraportada llevado al volumen: un amuleto de capas superpuestas.',
    material: 'Esmalte azul y crema',
    year: 2026,
    model: 'ornament',
  },
  {
    id: 'huevo',
    title: 'Huevo de Koschéi',
    description: 'El objeto que guarda la muerte del inmortal, reinterpretado como pieza de orfebrería.',
    material: 'Oro, laca roja',
    year: 2025,
    model: 'firebird-egg',
  },
]

export const projects: Project[] = [
  {
    id: 'exo-01',
    index: '01',
    title: 'EXO N.º 01 — Rusia',
    discipline: 'Dirección editorial · Ilustración',
    description: 'Primera edición de la revista: Bilibin, Propp y Trnka como tres puertas al relato maravilloso eslavo.',
    image: '/exo/portada-01-rusia.png',
    year: 2026,
  },
  {
    id: 'identidad',
    index: '02',
    title: 'Identidad EXO',
    discipline: 'Branding · Sistema ornamental',
    description: 'Logotipo, paleta y sistema de patrones geométricos inspirados en el bordado tradicional.',
    image: '/exo/contraportada-01.jpg',
    year: 2026,
  },
  {
    id: 'bestiario',
    index: '03',
    title: 'Bestiario eslavo',
    discipline: 'Serie de ilustración',
    description: 'Criaturas del folclore —Sirin, Koschéi, el Pájaro de Fuego— pintadas como retratos de corte.',
    image: '/illustrations/sirin.png',
    year: 2025,
  },
]

export const navItems = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'revista', label: 'Revista' },
  { id: 'ilustraciones', label: 'Ilustraciones' },
  { id: 'audiovisual', label: 'Audiovisual' },
  { id: 'experiencias-3d', label: '3D' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'sobre-exo', label: 'Sobre EXO' },
  { id: 'contacto', label: 'Contacto' },
] as const

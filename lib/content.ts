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
  model: 'matryoshka' | 'ornament' | 'firebird-egg' | 'ivan-prince' | 'koschei' | 'vasilisa' | 'baba-yaga' | 'wolf' | 'bird'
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
  pdfUrl: '/revista-exo.pdf',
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
    id: 'baba-yaga',
    title: 'Baba Yagá',
    description: 'La guardiana del bosque se desplaza en su mortero, con su escoba y una calavera a su lado.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/babayagaa.png',
    width: 1448,
    height: 2048,
  },
  {
    id: 'portada-exo',
    title: 'Portada EXO',
    description: 'Un jinete de capa roja y espada junto a su caballo azul, imagen central de la identidad de EXO.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/portada exOOo.png',
    width: 1590,
    height: 2048,
  },
  {
    id: 'vasilisa',
    title: 'Vasilisa',
    description: 'Vasilisa sostiene una calavera encendida, símbolo de la luz que guía su viaje por el bosque.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/vasilisa.png',
    width: 1448,
    height: 2048,
  },
  {
    id: 'pajaro-de-fuego',
    title: 'El Pájaro de Fuego',
    description: 'El pájaro de plumas doradas se eleva con las alas desplegadas y su larga cola luminosa.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/pajaro de fuego.png',
    width: 1448,
    height: 2048,
  },
  {
    id: 'koschei',
    title: 'Koschéi el Inmortal',
    description: 'El personaje de cabellos blancos cabalga sobre un corcel azul, con una espada dorada en la mano.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/goshei el inmortal.png',
    width: 1443,
    height: 2048,
  },
  {
    id: 'lobo-gris',
    title: 'El Lobo Gris',
    description: 'El lobo azul avanza ferozmente con su montura ornamental, compañero de aventuras de Iván Zarévich.',
    technique: 'Ilustración digital',
    year: 2026,
    src: '/illustrations/lobobon.png',
    width: 2048,
    height: 1585,
  },
]

export const videos: VideoProject[] = [
  {
    id: 'diorama',
    title: 'Diorama',
    category: 'Proyecto audiovisual',
    description: 'Video del proyecto Diorama de EXO.',
    duration: 'Video',
    thumbnail: '/videos/videoframe_9396.png',
    source: { kind: 'file', src: '/videos/Diorama.mp4' },
  },
  // DIORAMA_ZIP_START
  {"id": "diorama-zip-01", "title": "Diorama · 0001 0250", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:10", "thumbnail": "/videos/diorama-clips/diorama-zip-01.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-01.mp4"}},
  {"id": "diorama-zip-02", "title": "Diorama · AVE", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-02.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-02.mp4"}},
  {"id": "diorama-zip-03", "title": "Diorama · Baba Yaga", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-03.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-03.mp4"}},
  {"id": "diorama-zip-04", "title": "Diorama · Grabación de pantalla 2026 11 25 211855", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:21", "thumbnail": "/videos/diorama-clips/diorama-zip-04.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-04.mp4"}},
  {"id": "diorama-zip-05", "title": "Diorama · hoshei el inmortal", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-05.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-05.mp4"}},
  {"id": "diorama-zip-06", "title": "Diorama · lobo", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-06.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-06.mp4"}},
  {"id": "diorama-zip-07", "title": "Diorama · PRINCIPE IVAN", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-07.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-07.mp4"}},
  {"id": "diorama-zip-08", "title": "Diorama · turntable scene epic", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-08.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-08.mp4"}},
  {"id": "diorama-zip-09", "title": "Diorama · vasilisa", "category": "Diorama · Video", "description": "Secuencia del proyecto Diorama de EXO. Archivo incluido en diorama.zip.", "duration": "0:08", "thumbnail": "/videos/diorama-clips/diorama-zip-09.jpg", "source": {"kind": "file", "src": "/videos/diorama-clips/diorama-zip-09.mp4"}},
  // DIORAMA_ZIP_END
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
    id: 'koschei-inmortal',
    title: 'Koschéi el Inmortal',
    description: 'Representación tridimensional del personaje del folclore eslavo. Explora la obra desde distintos ángulos y descubre sus detalles.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'koschei',
    modelUrl: '/models/goshei_inmortal_v1_fidelity.glb',
  },
  {
    id: 'vasilisa-3d',
    title: 'Vasilisa',
    description: 'Interpretación tridimensional de Vasilisa, protagonista del relato de búsqueda y transformación. Gira y acerca el modelo para observarlo.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'vasilisa',
    modelUrl: '/models/vasilisa_fidelity.glb',
  },
  {
    id: 'ivan-prince',
    title: 'Iván Príncipe',
    description: 'Modelo tridimensional original de Iván, protagonista de los relatos maravillosos eslavos. Gira la figura y explora sus detalles desde todos los ángulos.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'ivan-prince',
    modelUrl: '/models/IVAN_PRINCE_fidelity.glb',
  },
  {
    id: 'baba-yaga-3d',
    title: 'Baba Yagá',
    description: 'La bruja del bosque eslavo cobra volumen. Acércate para descubrir los detalles de su rostro y gira la figura para verla desde distintos ángulos.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'baba-yaga',
    modelUrl: '/models/baba_yaga_web.glb',
  },
  {
    id: 'lobo-gris-3d',
    title: 'El Lobo Gris',
    description: 'Explora la figura tridimensional del lobo, sus formas y expresiones. Usa el zoom y el giro para apreciar los detalles.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'wolf',
    modelUrl: '/models/lobobon_web.glb',
  },
  {
    id: 'ave-3d',
    title: 'Ave fantástica',
    description: 'Una criatura alada del universo visual de EXO, presentada en tres dimensiones para recorrer su silueta y sus detalles.',
    material: 'Modelo 3D · GLB',
    year: 2026,
    model: 'bird',
    modelUrl: '/models/ave_web.glb',
  },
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

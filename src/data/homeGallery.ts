export type HomeGalleryPhoto = {
  id: string
  number: string
  src: string
  alt: string
  caption: string
  width: number
  height: number
}

export const homeGalleryPhotos: HomeGalleryPhoto[] = [
  {
    id: 'site-excavation',
    number: '01',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/1%20%284%29.jpeg',
    alt: 'Excavation work at a construction site with an excavator and exposed reinforcement bars.',
    caption: 'Excavation and site preparation',
    width: 1599,
    height: 1200,
  },
  {
    id: 'floor-plan',
    number: '02',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/1%20%285%29.jpeg',
    alt: 'Top-down 3D rendering of a multi-room residential floor plan.',
    caption: 'Residential floor-plan rendering',
    width: 853,
    height: 1280,
  },
  {
    id: 'site-team',
    number: '03',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/7.jpeg',
    alt: 'Construction team members standing together and looking toward a building.',
    caption: 'Construction team on site',
    width: 4000,
    height: 3000,
  },
  {
    id: 'interior-renovation',
    number: '04',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/8.jpeg',
    alt: 'Interior renovation with exposed brickwork, temporary supports and construction debris.',
    caption: 'Interior renovation work',
    width: 4000,
    height: 3000,
  },
  {
    id: 'public-facade-work',
    number: '05',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/ff.jpeg',
    alt: 'Ornate white public-building facade with workers and a traffic-police barrier outside.',
    caption: 'Large-scale facade and site work',
    width: 4000,
    height: 3000,
  },
  {
    id: 'ornate-building-facade',
    number: '06',
    src: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/g.jpeg',
    alt: 'White multi-storey building with ornate arches, balconies and decorative facade details.',
    caption: 'Architectural facade details',
    width: 4000,
    height: 3000,
  },
]

import type { Lang } from '@/lib/languages'

type CourseImage = { src: string; alt: string }

function makeImages<Key extends string>(directory: string, descriptions: Record<Key, string>): Record<Key, CourseImage> {
  const names = Object.keys(descriptions) as Key[]
  return Object.fromEntries(names.map((name) => [
    name,
    { src: `/images/${directory}/${name}.jpg`, alt: descriptions[name] },
  ])) as Record<Key, CourseImage>
}

export const zhImages = makeImages('zh/unit-01', {
  horse: 'Un animal marrón con crin, cola larga y cascos, de pie en un prado.',
  fish: 'Un animal anaranjado con escamas, aletas y cola, nadando.',
  moon: 'Un disco claro y redondo, con cráteres visibles, en el cielo nocturno.',
  flower: 'Un tallo verde coronado por un círculo de pétalos amarillos.',
  mother: 'Una mujer sonríe al niño pequeño que lleva en brazos.',
  mouth: 'Primer plano de unos labios abiertos en una sonrisa.',
  river: 'Un río entre dos orillas verdes.',
  person: 'Un hombre de pie frente a un fondo azul claro.',
  house: 'Un edificio de una planta con tejado y jardín delantero.',
  hen: 'Un ave doméstica marrón con cresta y pico, de pie en el césped.',
  greens: 'Una cesta de hojas comestibles verdes.',
  door: 'Una hoja de madera cerrada, con marco y tirador, en la entrada de un edificio.',
  cloud: 'Una masa blanca y esponjosa en el cielo azul.',
  coins: 'Varias piezas redondas de metal usadas para pagar.',
  leaf: 'Una hoja de color verde intenso sobre un fondo claro.',
})

export const ruImages = makeImages('ru/examples', {
  castle: 'Una fortaleza de piedra con torres, en lo alto de una colina.',
  padlock: 'Un mecanismo de latón con arco en forma de U, sobre un fondo liso.',
  book: 'Un volumen cerrado de tapa dura roja.',
  table: 'Un mueble de madera de cuatro patas, con una superficie cuadrada.',
  window: 'Una abertura acristalada de marco blanco por la que entra luz.',
  notebook: 'Un conjunto de hojas rayadas encuadernadas y abiertas, al lado de un lápiz.',
  train: 'Un vehículo de varios vagones sobre vías.',
  coffee: 'Una taza de cerámica con una bebida oscura y un platillo.',
  cat: 'Un felino doméstico de pelaje anaranjado, sentado al sol.',
  chair: 'Un asiento de madera con respaldo.',
  chairs: 'Tres asientos de madera con respaldo, uno al lado del otro.',
  houses: 'Dos edificios residenciales independientes, cada uno con su tejado.',
  reading: 'Una persona mira las páginas de un libro abierto que sostiene en las manos.',
  writing: 'Una persona traza letras con un bolígrafo sobre un cuaderno.',
  school: 'La fachada de un centro escolar, con entrada ancha.',
  tables: 'Dos muebles de cuatro patas y superficie cuadrada, separados entre sí.',
  books: 'Tres volúmenes de tapas de colores diferentes, uno encima de otro.',
  tree: 'Un tronco con una copa de ramas y hojas verdes, en medio de un prado.',
})

export const courseImages: Partial<Record<Lang, Record<string, CourseImage>>> = { zh: zhImages, ru: ruImages }

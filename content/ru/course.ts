import type { MDXContent } from 'mdx/types'
import type { Course, Unit } from '@/course/types'
import { ruExercises } from './exercises'
import { ruTests } from './tests'

type LessonDef = { slug: string; file: string; title: string; summary: string }
type UnitDef = { slug: string; folder: string; title: string; description: string; lessons: LessonDef[] }

const UNITS: UnitDef[] = [
  {
    slug: 'u1',
    folder: 'unit-01',
    title: 'Bases',
    description: 'Que suene ruso, y qué son el género y los casos.',
    lessons: [
      { slug: 'l1', file: '01-leer-y-acento', title: 'Leer bien: acento y sonidos', summary: 'Acento, vocales débiles, finales sordas, blandas.' },
      { slug: 'l2', file: '02-genero-y-casos', title: 'Género y casos', summary: 'Masculino, femenino, neutro y la idea de caso.' },
    ],
  },
  {
    slug: 'u2',
    folder: 'unit-02',
    title: 'El plural',
    description: 'Una cosa, varias cosas.',
    lessons: [
      { slug: 'l1', file: '01-plural-regular', title: 'Plural regular', summary: '-ы / -и, -а / -я y la regla de las 7 letras.' },
      { slug: 'l2', file: '02-plural-especial', title: 'Plurales especiales', summary: 'дома́, бра́тья, лю́ди, де́ти, отцы́…' },
    ],
  },
  {
    slug: 'u3',
    folder: 'unit-03',
    title: 'Los tiempos verbales',
    description: 'Presente, pasado, futuro y el aspecto.',
    lessons: [
      { slug: 'l1', file: '01-presente-1', title: 'Presente: 1.ª conjugación', summary: 'читаю, читаешь… y los verbos con -ся.' },
      { slug: 'l2', file: '02-presente-2', title: 'Presente: 2.ª conjugación', summary: 'говорю, говоришь… e irregulares.' },
      { slug: 'l3', file: '03-pasado', title: 'El pasado', summary: '-л, -ла, -ло, -ли.' },
      { slug: 'l4', file: '04-aspecto', title: 'El aspecto', summary: 'читать / прочитать: proceso o resultado.' },
      { slug: 'l5', file: '05-futuro', title: 'El futuro', summary: 'буду читать / прочитаю.' },
    ],
  },
  {
    slug: 'u4',
    folder: 'unit-04',
    title: 'Los casos',
    description: 'Prepositivo (repaso), acusativo y genitivo.',
    lessons: [
      { slug: 'l1', file: '01-prepositivo', title: 'Prepositivo (repaso)', summary: 'в / на / о: dónde y de qué.' },
      { slug: 'l2', file: '02-acusativo-cosas', title: 'Acusativo: cosas', summary: 'Я читаю книгу.' },
      { slug: 'l3', file: '03-acusativo-personas', title: 'Acusativo: personas y dirección', summary: 'Я жду брата. Я иду в школу.' },
      { slug: 'l4', file: '04-genitivo', title: 'Genitivo', summary: 'De quién, у меня есть / нет, preposiciones.' },
      { slug: 'l5', file: '05-cantidades', title: 'Números y cantidades', summary: 'два стола, пять столов, мне 25 лет.' },
    ],
  },
]

// Vite needs a literal glob to split each lesson's theory into its own chunk.
const theories = import.meta.glob<{ default: MDXContent }>('./unit-*/*.mdx')

function buildUnit(def: UnitDef): Unit {
  const id = `ru-${def.slug}`
  return {
    id,
    title: def.title,
    description: def.description,
    test: ruTests[id],
    lessons: def.lessons.map(({ slug, file, title, summary }) => {
      const lessonId = `${id}-${slug}`
      const theory = theories[`./${def.folder}/${file}.mdx`]
      if (!theory) throw new Error(`Missing theory file for ${lessonId}: ${def.folder}/${file}.mdx`)
      return { id: lessonId, title, summary, words: [], theory, exercises: ruExercises[lessonId] ?? [] }
    }),
  }
}

export const ruCourse: Course = { lang: 'ru', units: UNITS.map(buildUnit) }

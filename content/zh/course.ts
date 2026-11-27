import type { Course } from '@/course/types'
import { unit1Exercises } from './unit-01/exercises'
import { unit1Test } from './unit-01/test'

const unit1Lessons = [
  { slug: 'l1', file: '01-como-funciona', title: 'Cómo funciona el chino', summary: 'Caracteres, pinyin y tonos.' },
  { slug: 'l2', file: '02-tonos', title: 'Los cuatro tonos', summary: 'Alto, sube, baja y sube, cae… y el neutro.' },
  { slug: 'l3', file: '03-finales-simples', title: 'Las vocales', summary: 'a, o, e, i, u, ü y er.' },
  { slug: 'l4', file: '04-iniciales-faciles', title: 'Consonantes fáciles', summary: 'b p m f d t n l g k h y el soplo de aire.' },
  { slug: 'l5', file: '05-iniciales-dificiles', title: 'Consonantes difíciles', summary: 'j q x · zh ch sh r · z c s.' },
  { slug: 'l6', file: '06-finales-compuestas', title: 'Finales largas', summary: 'ai, ao, an / ang, ian, üe…' },
  { slug: 'l7', file: '07-reglas-pinyin', title: 'Reglas del pinyin', summary: 'Dónde va la tilde, y/w, la ü sin puntos.' },
  { slug: 'l8', file: '08-cambios-tono', title: 'Cambios de tono', summary: 'nǐ hǎo suena ní hǎo; 不 y 一.' },
  { slug: 'l9', file: '09-primeros-caracteres', title: 'Primeros caracteres', summary: 'Trazos, orden de trazos y radicales.' },
] as const

// Vite needs literal import paths to split each lesson's theory into its own chunk.
const theories = import.meta.glob<{ default: import('mdx/types').MDXContent }>('./unit-01/*.mdx')

export const zhCourse: Course = {
  lang: 'zh',
  units: [
    {
      id: 'zh-u1',
      title: 'Leer y pronunciar',
      description: 'Pinyin y tonos: cómo suena el chino antes de los caracteres.',
      test: unit1Test,
      lessons: unit1Lessons.map(({ slug, file, title, summary }) => {
        const id = `zh-u1-${slug}`
        const theory = theories[`./unit-01/${file}.mdx`]
        if (!theory) throw new Error(`Missing theory file for ${id}: ${file}.mdx`)
        return { id, title, summary, words: [], theory, exercises: unit1Exercises[id] ?? [] }
      }),
    },
  ],
}

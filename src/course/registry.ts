import { ruCourse } from '../../content/ru/course'
import { ruGlossary } from '../../content/ru/glossary'
import { zhCourse } from '../../content/zh/course'
import { zhGlossary } from '../../content/zh/glossary'
import type { Lang } from '@/lib/languages'
import type { Course, GlossaryTerm } from './types'

const COURSES: Partial<Record<Lang, { course: Course; glossary: GlossaryTerm[] }>> = {
  zh: { course: zhCourse, glossary: zhGlossary },
  ru: { course: ruCourse, glossary: ruGlossary },
}

export function getCourse(lang: Lang) {
  return COURSES[lang]
}

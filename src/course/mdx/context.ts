import { createContext, useContext } from 'react'
import type { GlossaryTerm } from '@/course/types'
import type { Lang } from '@/lib/languages'

export type CourseContextValue = { lang: Lang; glossary: GlossaryTerm[] }

export const CourseContext = createContext<CourseContextValue>({ lang: 'zh', glossary: [] })

export function useCourseLang(): Lang {
  return useContext(CourseContext).lang
}

export function useGlossary(): GlossaryTerm[] {
  return useContext(CourseContext).glossary
}

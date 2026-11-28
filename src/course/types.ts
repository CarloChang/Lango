import type { MDXContent } from 'mdx/types'
import type { Lang } from '@/lib/languages'

/**
 * Practice exercises written by hand for each lesson. Syllables use numbered pinyin
 * ('ma3'); their audio lives in /audio/<lang>/syl/ (see scripts/build-lesson-audio.mjs).
 */
export type LessonExercise =
  /** Hear a syllable and pick what was said. */
  | { type: 'listen-choose'; audio: string; options: string[]; answer: number; prompt?: string; explanation?: string }
  /** Hear a word or phrase (by its text) and pick what was said. */
  | { type: 'listen-word'; text: string; options: string[]; answer: number; prompt?: string; explanation?: string }
  /** Plain multiple choice. */
  | { type: 'choice'; prompt: string; options: string[]; answer: number; explanation?: string }
  | { type: 'image-choice'; prompt: string; image: { src: string; alt: string }; options: string[]; answer: number; explanation: string }
  | { type: 'match'; prompt: string; pairs: { left: string; right: string }[]; explanation: string }
  /** Trace a character with its outline shown. */
  | { type: 'stroke'; char: string; prompt?: string }
  /**
   * Type the answer. Any of `answers` is accepted; comparison ignores case, extra spaces,
   * final punctuation and, in Russian, stress marks and ё/е.
   */
  | { type: 'type'; prompt: string; answers: string[]; hint?: string; explanation?: string }
  /** Pinyin answers are stored with numbered tones, including neutral tone. */
  | { type: 'pinyin'; prompt: string; answers: string[]; hint?: string; explanation: string }

export type Lesson = {
  id: string
  title: string
  summary: string
  /** Entry ids introduced in this lesson; they join the review once the lesson is done. */
  words: string[]
  theory: () => Promise<{ default: MDXContent }>
  exercises: LessonExercise[]
}

export type Unit = {
  id: string
  title: string
  description: string
  lessons: Lesson[]
  test?: {
    id: string
    summary: string
    exercises: (LessonExercise & { topic: string })[]
  }
}

export type Course = {
  lang: Lang
  units: Unit[]
}

export type GlossaryTerm = {
  id: string
  term: string
  /** One or two sentences, shown when tapping the term in a lesson. */
  short: string
}

export const PASS_SCORE = 0.8

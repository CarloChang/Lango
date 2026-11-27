import type { ComponentType } from 'react'
import type { CardRow } from '@/lib/db'
import type { Entry } from '@/lib/entry'
import type { Lang } from '@/lib/languages'
import type { Grade } from '@/lib/srs'

export type NewCard<E extends Entry = Entry> = { entry: E; exercise: string }

export type StudyMode<E extends Entry = Entry> = {
  /** URL slug, e.g. 'tarjetas'. */
  id: string
  lang: Lang
  title: string
  description: string
  /** Exercise ids whose cards belong to this mode. */
  exercises: string[]
  /** New cards per day, counted on `limitedExercise`. */
  newPerDay: number
  limitedExercise: string
  /** Shown when there is nothing new to start and nothing due. */
  emptyHint?: string
  /**
   * New cards this mode could start now, in study order. `limit` applies to
   * `limitedExercise`; other exercises (e.g. reverse cards for learned words) are not capped.
   */
  pickNew: (entries: E[], cards: Map<string, CardRow>, limit: number) => NewCard<E>[]
}

export type ExerciseProps<E extends Entry = Entry> = {
  entry: E
  card: CardRow
  onAnswer: (grade: Grade) => void
  /** Leave the card for another session without grading it (e.g. offline). */
  onSkip: () => void
}

export type ExerciseComponent<E extends Entry = Entry> = ComponentType<ExerciseProps<E>>

export type LanguageAdapter<E extends Entry = Entry> = {
  lang: Lang
  entries: E[]
  modes: StudyMode<E>[]
  exercises: Record<string, ExerciseComponent<E>>
  /** Data sources to credit (required by CC BY-SA). */
  credits?: string
}

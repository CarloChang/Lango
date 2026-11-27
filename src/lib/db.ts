import Dexie, { type EntityTable, type Table } from 'dexie'
import type { Lang } from './languages'

/** Local copy of a row of public.cards. Dates are ISO strings, as in Supabase. */
export type CardRow = {
  user_id: string
  entry_id: string
  exercise: string
  lang: Lang
  due: string
  stability: number
  difficulty: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number
  last_review: string | null
  created_at: string
  updated_at: string
  /** 1 while the change has not been pushed to Supabase. Local only. */
  dirty: 0 | 1
}

/** Local copy of a row of public.lesson_progress. */
export type LessonProgressRow = {
  user_id: string
  lesson_id: string
  lang: Lang
  best_score: number
  last_score: number
  attempts: number
  completed_at: string | null
  updated_at: string
  dirty: 0 | 1
}

type MetaRow = { key: string; value: string }

class LangoDb extends Dexie {
  cards!: Table<CardRow, [string, string, string]>
  lessonProgress!: Table<LessonProgressRow, [string, string]>
  meta!: EntityTable<MetaRow, 'key'>

  constructor() {
    super('lango')
    this.version(1).stores({
      cards: '[user_id+entry_id+exercise], [user_id+lang], [user_id+lang+exercise], dirty',
      meta: 'key',
    })
    this.version(2).stores({
      lessonProgress: '[user_id+lesson_id], [user_id+lang], dirty',
    })
  }
}

export const db = new LangoDb()

export function cardKey(entryId: string, exercise: string) {
  return `${entryId}|${exercise}`
}

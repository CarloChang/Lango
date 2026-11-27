import { createEmptyCard, fsrs, Rating, type Card, type Grade, type State as FsrsState } from 'ts-fsrs'
import type { CardRow } from './db'
import type { Lang } from './languages'

export { Rating, State } from 'ts-fsrs'
export type { Grade }

const scheduler = fsrs({ enable_fuzz: true })

export const GRADES: Grade[] = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]

function toFsrsCard(row: CardRow): Card {
  return {
    due: new Date(row.due),
    stability: row.stability,
    difficulty: row.difficulty,
    scheduled_days: row.scheduled_days,
    learning_steps: row.learning_steps,
    reps: row.reps,
    lapses: row.lapses,
    state: row.state as FsrsState,
    last_review: row.last_review ? new Date(row.last_review) : undefined,
  }
}

export function newCardRow(userId: string, lang: Lang, entryId: string, exercise: string, now = new Date()): CardRow {
  const card = createEmptyCard(now)
  return {
    user_id: userId,
    entry_id: entryId,
    exercise,
    lang,
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: null,
    created_at: now.toISOString(),
    updated_at: now.toISOString(),
    dirty: 1,
  }
}

export function reviewCard(row: CardRow, grade: Grade, now = new Date()): CardRow {
  const { card } = scheduler.next(toFsrsCard(row), now, grade)
  return {
    ...row,
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review?.toISOString() ?? now.toISOString(),
    updated_at: now.toISOString(),
    dirty: 1,
  }
}

/** Next due date for each grade, to label the answer buttons. */
export function previewDue(row: CardRow, now = new Date()): Record<Grade, Date> {
  const preview = scheduler.repeat(toFsrsCard(row), now)
  return {
    [Rating.Again]: preview[Rating.Again].card.due,
    [Rating.Hard]: preview[Rating.Hard].card.due,
    [Rating.Good]: preview[Rating.Good].card.due,
    [Rating.Easy]: preview[Rating.Easy].card.due,
  } as Record<Grade, Date>
}

/** Short Spanish label for an interval: '1 min', '10 min', '3 h', '2 d', '1 mes'. */
export function formatInterval(due: Date, now = new Date()): string {
  const minutes = Math.max(1, Math.round((due.getTime() - now.getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} d`
  const months = Math.round(days / 30)
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`
  const years = Math.round(days / 365)
  return `${years} ${years === 1 ? 'año' : 'años'}`
}

/** Interval label for each grade, e.g. { Again: '1 min', Good: '10 min', ... }. */
export function previewIntervals(row: CardRow, now = new Date()): Record<Grade, string> {
  const due = previewDue(row, now)
  return Object.fromEntries(GRADES.map((g) => [g, formatInterval(due[g], now)])) as Record<Grade, string>
}

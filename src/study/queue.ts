import { cardKey, type CardRow } from '@/lib/db'
import type { Entry } from '@/lib/entry'
import { newCardRow } from '@/lib/srs'
import type { StudyMode } from './types'

export type QueueItem<E extends Entry = Entry> = { entry: E; card: CardRow; isNew: boolean }

/** How often a new card is slotted between due reviews. */
const NEW_EVERY = 3

export function startOfToday(now = new Date()): Date {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d
}

export function cardMap(cards: CardRow[]): Map<string, CardRow> {
  return new Map(cards.map((c) => [cardKey(c.entry_id, c.exercise), c]))
}

export function newStartedToday<E extends Entry>(mode: StudyMode<E>, cards: CardRow[], now = new Date()): number {
  const today = startOfToday(now).getTime()
  return cards.filter((c) => c.exercise === mode.limitedExercise && new Date(c.created_at).getTime() >= today).length
}

export function dueCards<E extends Entry>(mode: StudyMode<E>, entries: Map<string, E>, cards: CardRow[], now = new Date()) {
  const exercises = new Set(mode.exercises)
  return cards
    .filter((c) => exercises.has(c.exercise) && entries.has(c.entry_id) && new Date(c.due) <= now)
    .sort((a, b) => a.due.localeCompare(b.due))
}

export function availableNew<E extends Entry>(mode: StudyMode<E>, entries: E[], cards: CardRow[], now = new Date()) {
  const remaining = Math.max(0, mode.newPerDay - newStartedToday(mode, cards, now))
  return mode.pickNew(entries, cardMap(cards), remaining)
}

export function buildQueue<E extends Entry>(
  mode: StudyMode<E>,
  entries: E[],
  cards: CardRow[],
  userId: string,
  now = new Date(),
): QueueItem<E>[] {
  const byId = new Map(entries.map((e) => [e.id, e]))
  const due: QueueItem<E>[] = dueCards(mode, byId, cards, now).map((card) => ({
    entry: byId.get(card.entry_id)!,
    card,
    isNew: false,
  }))
  const fresh: QueueItem<E>[] = availableNew(mode, entries, cards, now).map(({ entry, exercise }) => ({
    entry,
    card: newCardRow(userId, mode.lang, entry.id, exercise, now),
    isNew: true,
  }))

  // Interleave so a session never starts with a wall of new words or of reviews.
  const queue: QueueItem<E>[] = []
  while (due.length > 0 || fresh.length > 0) {
    for (let i = 0; i < NEW_EVERY - 1 && due.length > 0; i++) queue.push(due.shift()!)
    if (fresh.length > 0) queue.push(fresh.shift()!)
    else if (due.length > 0) queue.push(due.shift()!)
  }
  return queue
}

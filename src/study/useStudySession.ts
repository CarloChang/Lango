import { useCallback, useEffect, useRef, useState } from 'react'
import { db, type CardRow } from '@/lib/db'
import type { Entry } from '@/lib/entry'
import { reviewCard, type Grade } from '@/lib/srs'
import { syncUserData } from '@/lib/sync'
import { buildQueue, type QueueItem } from './queue'
import type { StudyMode } from './types'

/** Cards due again within this window come back in the same session (learning steps). */
const REQUEUE_WINDOW_MS = 20 * 60 * 1000

export type StudySession<E extends Entry> = {
  loading: boolean
  current: QueueItem<E> | null
  reviewed: number
  /** Cards left now, plus those waiting for their learning step. */
  remaining: number
  /** When nothing is due right now but a learning card comes back later in this session. */
  nextDue: Date | null
  answer: (grade: Grade) => Promise<void>
  skip: () => void
}

/** The newer of two copies of a card (sync may have brought a fresher one during the session). */
function newest(a: CardRow, b: CardRow | undefined): CardRow {
  if (!b) return a
  return (b.last_review ?? '') > (a.last_review ?? '') ? b : a
}

export function useStudySession<E extends Entry>(mode: StudyMode<E>, entries: E[], userId: string): StudySession<E> {
  const [queue, setQueue] = useState<QueueItem<E>[] | null>(null)
  // Learning cards that come back in this session, kept until their due time.
  const [waiting, setWaiting] = useState<QueueItem<E>[]>([])
  const [reviewed, setReviewed] = useState(0)
  const busy = useRef(false)

  // The queue is built once per session from a snapshot, so it doesn't reshuffle while studying.
  useEffect(() => {
    let cancelled = false
    db.cards
      .where('[user_id+lang]')
      .equals([userId, mode.lang])
      .toArray()
      .then((cards) => {
        if (!cancelled) setQueue(buildQueue(mode, entries, cards, userId))
      })
    return () => {
      cancelled = true
    }
  }, [mode, entries, userId])

  // Move waiting cards into the queue when they fall due.
  useEffect(() => {
    if (waiting.length === 0) return
    const wait = Math.max(0, new Date(waiting[0].card.due).getTime() - Date.now())
    const timer = window.setTimeout(() => {
      const now = Date.now()
      const ready = waiting.filter((w) => new Date(w.card.due).getTime() <= now)
      setWaiting((w) => w.filter((x) => !ready.includes(x)))
      // Right after the card being answered, so they come back promptly.
      setQueue((q) => (q && q.length > 0 ? [q[0], ...ready, ...q.slice(1)] : ready))
    }, wait)
    return () => window.clearTimeout(timer)
  }, [waiting])

  const answer = useCallback(
    async (grade: Grade) => {
      if (!queue || queue.length === 0 || busy.current) return
      busy.current = true
      try {
        const [item] = queue
        const now = new Date()
        const stored = await db.cards.get([item.card.user_id, item.card.entry_id, item.card.exercise])
        const base = item.isNew && !stored
          ? { ...item.card, created_at: now.toISOString() } // a new card starts when first answered
          : newest(item.card, stored)
        const updated = reviewCard(base, grade, now)
        await db.cards.put(updated)
        void syncUserData(userId)

        const comesBack = new Date(updated.due).getTime() - now.getTime() < REQUEUE_WINDOW_MS
        if (comesBack) {
          const back = { ...item, card: updated, isNew: false }
          setWaiting((w) => [...w, back].sort((a, b) => a.card.due.localeCompare(b.card.due)))
        }
        setQueue((current) => current && current.slice(1))
        setReviewed((n) => n + 1)
      } finally {
        busy.current = false
      }
    },
    [queue, userId],
  )

  const skip = useCallback(() => {
    if (busy.current) return
    setQueue((q) => (q ? q.slice(1) : q))
  }, [])

  const current = queue?.[0] ?? null
  return {
    loading: queue === null,
    current,
    reviewed,
    remaining: (queue?.length ?? 0) + waiting.length,
    nextDue: !current && waiting.length > 0 ? new Date(waiting[0].card.due) : null,
    answer,
    skip,
  }
}

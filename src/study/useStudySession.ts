import { useCallback, useEffect, useRef, useState } from 'react'
import { db } from '@/lib/db'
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
  remaining: number
  answer: (grade: Grade) => Promise<void>
  skip: () => void
}

export function useStudySession<E extends Entry>(mode: StudyMode<E>, entries: E[], userId: string): StudySession<E> {
  const [queue, setQueue] = useState<QueueItem<E>[] | null>(null)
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

  const answer = useCallback(
    async (grade: Grade) => {
      if (!queue || queue.length === 0 || busy.current) return
      busy.current = true
      try {
        const [item, ...rest] = queue
        const now = new Date()
        const updated = reviewCard(item.card, grade, now)
        await db.cards.put(updated)
        void syncUserData(userId)

        const comesBack = new Date(updated.due).getTime() - now.getTime() < REQUEUE_WINDOW_MS
        setQueue(comesBack ? [...rest, { ...item, card: updated, isNew: false }] : rest)
        setReviewed((n) => n + 1)
      } finally {
        busy.current = false
      }
    },
    [queue, userId],
  )

  const skip = useCallback(() => {
    setQueue((q) => (q ? q.slice(1) : q))
  }, [])

  return {
    loading: queue === null,
    current: queue?.[0] ?? null,
    reviewed,
    remaining: queue?.length ?? 0,
    answer,
    skip,
  }
}

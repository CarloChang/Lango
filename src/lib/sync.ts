// Two-way sync between IndexedDB (Dexie) and Supabase for the per-user tables.
// Local unsynced changes (dirty = 1) are never overwritten by a pull. Conflicts are resolved by
// triggers on the server (newest review wins for cards, best score is kept for lessons), and the
// server stamps updated_at, so pulls only depend on the server clock.

import type { Table } from 'dexie'
import { db, type CardRow, type LessonProgressRow, type PendingLessonUpdate } from './db'
import type { Lang } from './languages'
import { supabase } from './supabase'

const PAGE_SIZE = 500
/** Re-read this much before the last pull: covers rows committed late with an earlier timestamp. */
const OVERLAP_MS = 2 * 60 * 1000

type SyncedRow = { user_id: string; updated_at: string; dirty: 0 | 1; lang: Lang }

type SyncSpec<Row extends SyncedRow, Key> = {
  table: 'cards' | 'lesson_progress'
  local: Table<Row, Key>
  conflict: string
  key: (row: Row) => Key
  /** Primary key columns besides user_id, used as a tiebreaker in the pull cursor. */
  keyColumns: string[]
}

const cardsSpec: SyncSpec<CardRow, [string, string, string]> = {
  table: 'cards',
  local: db.cards,
  conflict: 'user_id,entry_id,exercise',
  key: (r) => [r.user_id, r.entry_id, r.exercise],
  keyColumns: ['entry_id', 'exercise'],
}

const lessonProgressSpec: SyncSpec<LessonProgressRow, [string, string]> = {
  table: 'lesson_progress',
  local: db.lessonProgress,
  conflict: 'user_id,lesson_id',
  key: (r) => [r.user_id, r.lesson_id],
  keyColumns: ['lesson_id'],
}

function lastPullKey(table: string, userId: string) {
  // v2: cursors from before the server stamped inserts may have skipped rows; start over once.
  return `lastPull:v2:${table}:${userId}`
}

/** PostgREST filter value, quoted so ':' ',' '.' in timestamps and ids are taken literally. */
const q = (value: string) => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

/** Rows strictly after (updated_at, ...keys) in (updated_at, ...keyColumns) order. */
function afterCursor(updatedAt: string, columns: string[], values: string[]): string {
  const clauses = [`updated_at.gt.${q(updatedAt)}`]
  columns.forEach((column, i) => {
    const equal = [`updated_at.eq.${q(updatedAt)}`, ...columns.slice(0, i).map((c, j) => `${c}.eq.${q(values[j])}`)]
    clauses.push(`and(${[...equal, `${column}.gt.${q(values[i])}`].join(',')})`)
  })
  return clauses.join(',')
}

async function pushCards(userId: string) {
  const spec = cardsSpec
  const dirty = await spec.local.where('dirty').equals(1).filter((r) => r.user_id === userId).toArray()
  if (dirty.length === 0) return

  const rows = dirty.map(({ dirty: _dirty, ...row }) => row)
  const { error } = await supabase.from('cards').upsert(rows, { onConflict: spec.conflict })
  if (error) throw error

  // Only clear the flag on rows that did not change again while the request was in flight.
  await db.transaction('rw', spec.local, async () => {
    for (const sent of dirty) {
      const current = await spec.local.get(spec.key(sent))
      if (current && current.updated_at === sent.updated_at) {
        await spec.local.update(spec.key(sent), { dirty: 0 })
      }
    }
  })
}

async function acknowledgeLessonUpdates(userId: string, updates: PendingLessonUpdate[]) {
  const lessonIds = [...new Set(updates.map((update) => update.lesson_id))]
  const { data, error } = await supabase.from('lesson_progress').select('*').eq('user_id', userId).in('lesson_id', lessonIds)
  if (error) throw error
  const progress = new Map(data.map((row) => [row.lesson_id, row]))
  if (progress.size !== lessonIds.length) throw new Error('Missing lesson progress after upload')

  await db.transaction('rw', db.pendingLessonUpdates, db.lessonProgress, async () => {
    await db.pendingLessonUpdates.bulkDelete(updates.map((update) => update.id))
    for (const lessonId of lessonIds) {
      const key: [string, string] = [userId, lessonId]
      const local = await db.lessonProgress.get(key)
      const pending = await db.pendingLessonUpdates.where('[user_id+lesson_id]').equals(key).first()
      if (local?.dirty && !pending) {
        await db.lessonProgress.put({ ...progress.get(lessonId)!, lang: local.lang, dirty: 0 })
      }
    }
  })
}

async function pushLessonUpdates(userId: string) {
  const pending = await db.pendingLessonUpdates.where('user_id').equals(userId).toArray()
  const legacy = pending.filter((update) => update.kind === 'legacy')
  if (legacy.length > 0) {
    const { error } = await supabase.from('lesson_progress').upsert(
      legacy.map((update) => update.progress),
      { onConflict: lessonProgressSpec.conflict },
    )
    if (error) throw error
    await acknowledgeLessonUpdates(userId, legacy)
  }

  const attempts = pending.filter((update) => update.kind === 'attempt')
    .sort((a, b) => a.lesson_id.localeCompare(b.lesson_id) || a.attempted_at.localeCompare(b.attempted_at))
  const batchSize = 100
  for (let offset = 0; offset < attempts.length; offset += batchSize) {
    const batch = attempts.slice(offset, offset + batchSize)
    const { error } = await supabase.from('lesson_attempts').upsert(
      batch.map(({ kind: _kind, ...attempt }) => attempt),
      { onConflict: 'user_id,id', ignoreDuplicates: true },
    )
    if (error) throw error
    await acknowledgeLessonUpdates(userId, batch)
  }
}

async function pull<Row extends SyncedRow, Key>(spec: SyncSpec<Row, Key>, userId: string) {
  const metaKey = lastPullKey(spec.table, userId)
  const last = (await db.meta.get(metaKey))?.value
  const since = last ? new Date(new Date(last).getTime() - OVERLAP_MS).toISOString() : '1970-01-01T00:00:00Z'
  let newest = last ?? since
  // Keyset pagination: rows that change while paging can't shift others out of view.
  let cursor: { updatedAt: string; keys: string[] } | null = null

  for (;;) {
    let query = supabase.from(spec.table).select('*').eq('user_id', userId)
    query = cursor
      ? query.or(afterCursor(cursor.updatedAt, spec.keyColumns, cursor.keys))
      : query.gte('updated_at', since)
    query = query.order('updated_at')
    for (const column of spec.keyColumns) query = query.order(column)
    const { data, error } = await query.limit(PAGE_SIZE)
    if (error) throw error
    if (!data || data.length === 0) break

    await db.transaction('rw', spec.local, async () => {
      for (const remote of data as unknown as Omit<Row, 'dirty'>[]) {
        const row = { ...remote, dirty: 0 } as Row
        const local = await spec.local.get(spec.key(row))
        if (local?.dirty) continue
        await spec.local.put(row)
      }
    })
    const lastRow = data[data.length - 1] as unknown as Record<string, string>
    cursor = { updatedAt: lastRow.updated_at, keys: spec.keyColumns.map((c) => lastRow[c]) }
    if (lastRow.updated_at > newest) newest = lastRow.updated_at
    if (data.length < PAGE_SIZE) break
  }

  await db.meta.put({ key: metaKey, value: newest })
}

const running = new Map<string, { requested: boolean; done: Promise<void> }>()

/** Serialize syncs per account. A request during a sync schedules another pass for that account. */
export function syncUserData(userId: string): Promise<void> {
  const active = running.get(userId)
  if (active) {
    active.requested = true
    return active.done
  }

  const run = { requested: true, done: Promise.resolve() }
  run.done = Promise.resolve().then(async () => {
    while (run.requested) {
      run.requested = false
      try {
        await pushCards(userId)
        await pull(cardsSpec, userId)
        await pushLessonUpdates(userId)
        await pull(lessonProgressSpec, userId)
      } catch (error) {
        console.warn('Sync failed; will retry later', error)
      }
    }
    running.delete(userId)
  })
  running.set(userId, run)
  return run.done
}

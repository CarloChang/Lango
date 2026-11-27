// Two-way sync between IndexedDB (Dexie) and Supabase for the per-user tables.
// Local unsynced changes (dirty = 1) are never overwritten by a pull. Conflicts are resolved by
// triggers on the server (newest review wins for cards, best score is kept for lessons), and the
// server stamps updated_at, so pulls only depend on the server clock.

import type { Table } from 'dexie'
import { db, type CardRow, type LessonProgressRow } from './db'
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

async function push<Row extends SyncedRow, Key>(spec: SyncSpec<Row, Key>, userId: string) {
  const dirty = await spec.local.where('dirty').equals(1).filter((r) => r.user_id === userId).toArray()
  if (dirty.length === 0) return

  const rows = dirty.map(({ dirty: _dirty, ...row }) => row)
  const { error } = await supabase.from(spec.table).upsert(rows as never, { onConflict: spec.conflict })
  if (error) throw error

  // Only clear the flag on rows that did not change again while the request was in flight.
  await db.transaction('rw', spec.local, async () => {
    for (const sent of dirty) {
      const current = await spec.local.get(spec.key(sent))
      if (current && current.updated_at === sent.updated_at) {
        await spec.local.update(spec.key(sent), { dirty: 0 } as never)
      }
    }
  })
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

let running: Promise<void> | null = null

/** Push local changes, then pull remote ones, for every synced table. Concurrent calls share one run. */
export function syncUserData(userId: string): Promise<void> {
  if (!running) {
    running = (async () => {
      try {
        await push(cardsSpec, userId)
        await pull(cardsSpec, userId)
        await push(lessonProgressSpec, userId)
        await pull(lessonProgressSpec, userId)
      } catch (error) {
        console.warn('Sync failed; will retry later', error)
      } finally {
        running = null
      }
    })()
  }
  return running
}

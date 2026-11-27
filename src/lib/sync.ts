// Two-way sync between IndexedDB (Dexie) and Supabase for the per-user tables.
// Last write wins per row; local unsynced changes (dirty = 1) are never overwritten by a pull.

import type { Table } from 'dexie'
import { db, type CardRow, type LessonProgressRow } from './db'
import type { Lang } from './languages'
import { supabase } from './supabase'

const PAGE_SIZE = 1000

type SyncedRow = { user_id: string; updated_at: string; dirty: 0 | 1; lang: Lang }

type SyncSpec<Row extends SyncedRow, Key> = {
  table: 'cards' | 'lesson_progress'
  local: Table<Row, Key>
  conflict: string
  key: (row: Row) => Key
}

const cardsSpec: SyncSpec<CardRow, [string, string, string]> = {
  table: 'cards',
  local: db.cards,
  conflict: 'user_id,entry_id,exercise',
  key: (r) => [r.user_id, r.entry_id, r.exercise],
}

const lessonProgressSpec: SyncSpec<LessonProgressRow, [string, string]> = {
  table: 'lesson_progress',
  local: db.lessonProgress,
  conflict: 'user_id,lesson_id',
  key: (r) => [r.user_id, r.lesson_id],
}

function lastPullKey(table: string, userId: string) {
  // Cards keep the original key so existing installs don't re-download everything.
  return table === 'cards' ? `lastPull:${userId}` : `lastPull:${table}:${userId}`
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
  const since = (await db.meta.get(metaKey))?.value ?? '1970-01-01T00:00:00Z'
  let newest = since

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(spec.table)
      .select('*')
      .eq('user_id', userId)
      .gt('updated_at', since)
      .order('updated_at')
      .range(from, from + PAGE_SIZE - 1)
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
    newest = data[data.length - 1].updated_at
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

// Two-way sync between IndexedDB (Dexie) and public.cards. Last write wins per card;
// local unsynced changes (dirty = 1) are never overwritten by a pull.

import { db, type CardRow } from './db'
import type { Lang } from './languages'
import { supabase } from './supabase'

const PAGE_SIZE = 1000

function lastPullKey(userId: string) {
  return `lastPull:${userId}`
}

export async function pushCards(userId: string): Promise<void> {
  const dirty = await db.cards.where('dirty').equals(1).filter((c) => c.user_id === userId).toArray()
  if (dirty.length === 0) return

  const rows = dirty.map(({ dirty: _dirty, ...row }) => row)
  const { error } = await supabase.from('cards').upsert(rows, { onConflict: 'user_id,entry_id,exercise' })
  if (error) throw error

  // Only clear the flag on rows that did not change again while the request was in flight.
  await db.transaction('rw', db.cards, async () => {
    for (const sent of dirty) {
      const current = await db.cards.get([sent.user_id, sent.entry_id, sent.exercise])
      if (current && current.updated_at === sent.updated_at) {
        await db.cards.update([sent.user_id, sent.entry_id, sent.exercise], { dirty: 0 })
      }
    }
  })
}

export async function pullCards(userId: string): Promise<void> {
  const since = (await db.meta.get(lastPullKey(userId)))?.value ?? '1970-01-01T00:00:00Z'
  let newest = since

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('user_id', userId)
      .gt('updated_at', since)
      .order('updated_at')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    if (!data || data.length === 0) break

    await db.transaction('rw', db.cards, async () => {
      for (const remote of data) {
        const key = [remote.user_id, remote.entry_id, remote.exercise] as const
        const local = await db.cards.get(key)
        if (local?.dirty) continue
        await db.cards.put({ ...remote, lang: remote.lang as Lang, dirty: 0 } satisfies CardRow)
      }
    })
    newest = data[data.length - 1].updated_at
    if (data.length < PAGE_SIZE) break
  }

  await db.meta.put({ key: lastPullKey(userId), value: newest })
}

let running: Promise<void> | null = null

/** Push local changes, then pull remote ones. Concurrent calls share one run. */
export function syncCards(userId: string): Promise<void> {
  if (!running) {
    running = (async () => {
      try {
        await pushCards(userId)
        await pullCards(userId)
      } catch (error) {
        console.warn('Card sync failed; will retry later', error)
      } finally {
        running = null
      }
    })()
  }
  return running
}

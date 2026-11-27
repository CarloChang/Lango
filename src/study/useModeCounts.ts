import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'
import type { Entry } from '@/lib/entry'
import { availableNew, dueCards } from './queue'
import type { LanguageAdapter } from './types'

export type ModeCounts = { due: number; new: number }

/** Due and new-today counts per mode; updates live as cards change in IndexedDB. */
export function useModeCounts<E extends Entry>(adapter: LanguageAdapter<E>, userId: string) {
  return useLiveQuery(async () => {
    const cards = await db.cards.where('[user_id+lang]').equals([userId, adapter.lang]).toArray()
    const byId = new Map(adapter.entries.map((e) => [e.id, e]))
    const now = new Date()
    const counts: Record<string, ModeCounts> = {}
    for (const mode of adapter.modes) {
      counts[mode.id] = {
        due: dueCards(mode, byId, cards, now).length,
        new: availableNew(mode, adapter.entries, cards, now).length,
      }
    }
    return counts
  }, [adapter, userId])
}

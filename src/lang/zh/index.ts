import seed from '../../../data/seed/seed-zh-hsk1.json'
import { cardKey, type CardRow } from '@/lib/db'
import type { ZhEntry } from '@/lib/entry'
import { State } from '@/lib/srs'
import type { LanguageAdapter, NewCard, StudyMode } from '@/study/types'
import { CharMeaningExercise, MeaningCharExercise } from './exercises/Flashcard'
import { ToneExercise } from './exercises/ToneExercise'
import { WritingExercise } from './exercises/WritingExercise'

export const ZH_EXERCISES = {
  charMeaning: 'zh-char-meaning',
  meaningChar: 'zh-meaning-char',
  tone: 'zh-tone',
  writing: 'zh-writing',
} as const

// Seed order is by word frequency, so new cards come most common first.
const entries = seed as unknown as ZhEntry[]

const has = (cards: Map<string, CardRow>, entry: ZhEntry, exercise: string) => cards.has(cardKey(entry.id, exercise))

/** Words already started in the flashcards; tones and writing only practise those. */
function startedInFlashcards(cards: Map<string, CardRow>, entry: ZhEntry) {
  return has(cards, entry, ZH_EXERCISES.charMeaning)
}

/** New cards for `exercise`, taken from entries that pass `eligible`, up to `limit`. */
function pickFrom(
  all: ZhEntry[],
  cards: Map<string, CardRow>,
  exercise: string,
  limit: number,
  eligible: (entry: ZhEntry) => boolean = () => true,
): NewCard<ZhEntry>[] {
  const picked: NewCard<ZhEntry>[] = []
  for (const entry of all) {
    if (picked.length >= limit) break
    if (!has(cards, entry, exercise) && eligible(entry)) picked.push({ entry, exercise })
  }
  return picked
}

const flashcards: StudyMode<ZhEntry> = {
  id: 'tarjetas',
  lang: 'zh',
  title: 'Tarjetas',
  description: 'Carácter → pinyin y significado, y al revés cuando ya lo conoces.',
  exercises: [ZH_EXERCISES.charMeaning, ZH_EXERCISES.meaningChar],
  newPerDay: 10,
  limitedExercise: ZH_EXERCISES.charMeaning,
  pickNew: (all, cards, limit) => {
    const fresh = pickFrom(all, cards, ZH_EXERCISES.charMeaning, limit)
    // Reverse cards appear once the forward card has graduated to review.
    const reverse = pickFrom(all, cards, ZH_EXERCISES.meaningChar, Infinity, (entry) => {
      const forward = cards.get(cardKey(entry.id, ZH_EXERCISES.charMeaning))
      return forward?.state === State.Review
    })
    return [...fresh, ...reverse]
  },
}

const tones: StudyMode<ZhEntry> = {
  id: 'tonos',
  lang: 'zh',
  title: 'Tonos',
  description: 'Escucha la palabra y elige el tono de cada sílaba.',
  exercises: [ZH_EXERCISES.tone],
  newPerDay: 10,
  limitedExercise: ZH_EXERCISES.tone,
  emptyHint: 'Usa las palabras que ya has empezado en Tarjetas.',
  pickNew: (all, cards, limit) =>
    pickFrom(all, cards, ZH_EXERCISES.tone, limit, (entry) => startedInFlashcards(cards, entry)),
}

const writing: StudyMode<ZhEntry> = {
  id: 'escritura',
  lang: 'zh',
  title: 'Escritura',
  description: 'Escribe el carácter trazo a trazo.',
  exercises: [ZH_EXERCISES.writing],
  newPerDay: 5,
  limitedExercise: ZH_EXERCISES.writing,
  emptyHint: 'Usa las palabras que ya has empezado en Tarjetas.',
  pickNew: (all, cards, limit) =>
    pickFrom(all, cards, ZH_EXERCISES.writing, limit, (entry) => startedInFlashcards(cards, entry)),
}

export const zhAdapter: LanguageAdapter<ZhEntry> = {
  lang: 'zh',
  entries,
  modes: [flashcards, tones, writing],
  exercises: {
    [ZH_EXERCISES.charMeaning]: CharMeaningExercise,
    [ZH_EXERCISES.meaningChar]: MeaningCharExercise,
    [ZH_EXERCISES.tone]: ToneExercise,
    [ZH_EXERCISES.writing]: WritingExercise,
  },
  credits:
    'Diccionario: CC-CEDICT (CC BY-SA 4.0), vía complete-hsk-vocabulary; significados traducidos al español a partir de él. Trazos: Make Me a Hanzi / hanzi-writer-data (Arphic Public License).',
}

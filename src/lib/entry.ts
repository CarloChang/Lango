import type { Lang } from './languages'

type BaseEntry = {
  id: string // 'lang:lemma:pos'
  lang: Lang
  lemma: string
  level: string
  topic: string | null
  pos: string
  /** Meanings shown to the learner, in Spanish (the interface language). */
  glosses: string[]
  /** Original dictionary meanings in English, when the source is English. */
  glossesEn?: string[]
  audio: string[]
  image?: string
}

export type ZhEntry = BaseEntry & {
  lang: 'zh'
  simplified: string
  traditional: string
  pinyin: string // with tone marks, syllables separated by spaces
  pinyinNumbered: string // 'ni3 hao3'
  tones: number[] // 1-4, 5 = neutral
  strokeCount?: number
}

export type InflectedEntry = BaseEntry & {
  lang: 'ru' | 'de'
  stressed: string
  gender?: string
  animate?: boolean
  aspect?: string
  aspectPartner?: string
  forms: { form: string; tags: string[] }[]
}

export type Entry = ZhEntry | InflectedEntry

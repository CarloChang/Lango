import type { Lang } from '@/lib/languages'
import type { LanguageAdapter } from '@/study/types'
import { zhAdapter } from './zh'

// Languages without an adapter yet show an empty home page.
const ADAPTERS: Partial<Record<Lang, LanguageAdapter>> = {
  zh: zhAdapter as unknown as LanguageAdapter,
}

export function getAdapter(lang: Lang): LanguageAdapter | undefined {
  return ADAPTERS[lang]
}

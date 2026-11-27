export type Lang = 'zh' | 'ru' | 'de'

export type LanguageInfo = {
  code: Lang
  name: string
  native: string
  available: boolean
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'zh', name: 'Chino mandarín', native: '中文', available: true },
  { code: 'ru', name: 'Ruso', native: 'Русский', available: true },
  { code: 'de', name: 'Alemán', native: 'Deutsch', available: false },
]

export function isLang(value: string | undefined): value is Lang {
  return LANGUAGES.some((l) => l.code === value)
}

export function getLanguage(code: Lang): LanguageInfo {
  return LANGUAGES.find((l) => l.code === code)!
}

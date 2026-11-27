import type { Lang } from '@/lib/languages'

/**
 * Removes only the combining acute accent used to mark Russian stress (кни́га → книга).
 * Other combining marks must stay, or ё and й would break (CLAUDE.md).
 */
export function stripStress(s: string): string {
  return s.normalize('NFD').replace(/́/g, '').normalize('NFC')
}

/** Canonical form of a typed answer for comparison. */
export function normalizeAnswer(lang: Lang, s: string): string {
  let out = s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?¿¡,;:]+$/u, '')
  if (lang === 'ru') out = stripStress(out).replace(/ё/g, 'е') // many Russians write е for ё
  return out
}

export function answerMatches(lang: Lang, given: string, accepted: string[]): boolean {
  const g = normalizeAnswer(lang, given)
  return g !== '' && accepted.some((a) => normalizeAnswer(lang, a) === g)
}

// Must match scripts/build-lesson-audio.mjs and scripts/lib/audio-path.mjs.

import type { Lang } from '@/lib/languages'

/** 'nü3' -> '/audio/zh/syl/nv3.mp3' (ü as v keeps file names ASCII). */
export function syllableAudioUrl(lang: Lang, syllable: string): string {
  return `/audio/${lang}/syl/${syllable.toLowerCase().replace(/ü|u:/g, 'v')}.mp3`
}

/** Audio for a word or phrase by its text: '你好' -> '/audio/zh/4f60-597d.mp3'. */
export function textAudioUrl(lang: Lang, text: string): string {
  return `/audio/${lang}/${Array.from(text, (ch) => ch.codePointAt(0)!.toString(16)).join('-')}.mp3`
}

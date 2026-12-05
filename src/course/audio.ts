import { syllableAudioFileName } from '../../scripts/lib/audio-path.mjs'
import type { Lang } from '@/lib/languages'

export { audioUrl as textAudioUrl } from '../../scripts/lib/audio-path.mjs'

/** 'nü3' -> '/audio/zh/syl/nv3.mp3' (ü as v keeps file names ASCII). */
export function syllableAudioUrl(lang: Lang, syllable: string): string {
  return `/audio/${lang}/syl/${syllableAudioFileName(syllable)}`
}

// Pinyin helpers. Answers are accepted with tone numbers (ni3 hao3) or tone marks (nǐ hǎo),
// with or without spaces; neutral tone may be written as 5, 0 or left unmarked.

const TONE_MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

// Combining marks for tones 1-4 (the diaeresis on ü is kept).
const TONE_COMBINING = /[̄́̌̀]/g

function markSyllable(letters: string, tone: number): string {
  if (tone < 1 || tone > 4) return letters
  // Standard placement: a or e takes the mark; in "ou" the o does; otherwise the last vowel.
  let index = letters.search(/[ae]/)
  if (index === -1) index = letters.indexOf('ou')
  if (index === -1) {
    for (let i = letters.length - 1; i >= 0; i--) {
      if ('iouü'.includes(letters[i])) {
        index = i
        break
      }
    }
  }
  if (index === -1) return letters
  const vowel = letters[index]
  return letters.slice(0, index) + TONE_MARKS[vowel][tone - 1] + letters.slice(index + 1)
}

/** 'ni3 hao3' -> 'nǐ hǎo'. Also handles 'v' and 'u:' for ü. */
export function numberedToMarked(input: string): string {
  return input
    .toLowerCase()
    .replace(/u:|v/g, 'ü')
    .replace(/([a-zü]+)([0-5])/g, (_, letters: string, tone: string) => markSyllable(letters, Number(tone)))
}

/** 'nǐ hǎo' -> 'ni hao' */
export function stripTones(pinyin: string): string {
  return pinyin.normalize('NFD').replace(TONE_COMBINING, '').normalize('NFC')
}

/** Canonical form used to compare answers: lowercase, tone marks, no spaces or apostrophes. */
export function canonicalPinyin(input: string): string {
  return numberedToMarked(input.normalize('NFC').trim())
    .replace(/[\s'’-]+/g, '')
    .normalize('NFC')
}

export function pinyinMatches(answer: string, expected: string): boolean {
  return answer.trim() !== '' && canonicalPinyin(answer) === canonicalPinyin(expected)
}

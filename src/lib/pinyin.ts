// Pinyin helpers. Answers are accepted with tone numbers (ni3 hao3) or tone marks (nǐ hǎo),
// with or without spaces; neutral tone may be written as 5, 0 or left unmarked; ü as ü, v or u:.

const TONE_MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

// Combining marks for tones 1-4 (the diaeresis on ü is not a tone).
const TONE_COMBINING: Record<string, number> = { '̄': 1, '́': 2, '̌': 3, '̀': 4 }
const TONE_COMBINING_RE = /[̄́̌̀]/g
const DIAERESIS = '̈'
const NEUTRAL = 5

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
  return pinyin.normalize('NFD').replace(TONE_COMBINING_RE, '').normalize('NFC')
}

export type Syllable = { letters: string; tone: number }

/** 'xie4 xie5' -> [{ letters: 'xie', tone: 4 }, { letters: 'xie', tone: 5 }] */
export function parseNumbered(numbered: string): Syllable[] {
  return numbered
    .trim()
    .toLowerCase()
    .replace(/u:|v/g, 'ü')
    .split(/\s+/)
    .map((s) => {
      const digit = /[0-5]$/.test(s) ? Number(s.at(-1)) : NEUTRAL
      return { letters: s.replace(/[0-5]$/, ''), tone: digit === 0 ? NEUTRAL : digit }
    })
}

type ParsedAnswer = { letters: string; marks: Map<number, number>; digits: Map<number, number> } | null

/** Splits an answer into its letters, tone marks (by letter index) and tone digits (by position). */
function parseAnswer(answer: string): ParsedAnswer {
  const s = answer
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/u:|v/g, 'ü')
    .replace(/[\s'’-]+/g, '')
    .normalize('NFD')
  let letters = ''
  const marks = new Map<number, number>()
  const digits = new Map<number, number>()
  for (const ch of s) {
    if (/[a-z]/.test(ch)) letters += ch
    else if (ch === DIAERESIS && letters.endsWith('u')) letters = letters.slice(0, -1) + 'ü'
    else if (ch in TONE_COMBINING && letters.length > 0) {
      if (marks.has(letters.length - 1)) return null
      marks.set(letters.length - 1, TONE_COMBINING[ch])
    } else if (/[0-5]/.test(ch) && letters.length > 0) {
      if (digits.has(letters.length)) return null
      digits.set(letters.length, ch === '0' ? NEUTRAL : Number(ch))
    } else return null
  }
  return { letters, marks, digits }
}

function matchesSyllables(parsed: NonNullable<ParsedAnswer>, expected: Syllable[]): boolean {
  if (parsed.letters !== expected.map((s) => s.letters).join('')) return false

  // Every digit must sit right after a syllable of the expected word.
  const ends = new Set<number>()
  let start = 0
  for (const { letters, tone } of expected) {
    const end = start + letters.length
    ends.add(end)
    const tones = new Set<number>()
    for (const [index, t] of parsed.marks) if (index >= start && index < end) tones.add(t)
    const digit = parsed.digits.get(end)
    if (digit !== undefined) tones.add(digit)
    // Erhua: "na3r" is as natural to type as "nar3".
    const erhua = letters.length > 1 && letters !== 'er' && letters.endsWith('r')
    const beforeR = erhua ? parsed.digits.get(end - 1) : undefined
    if (beforeR !== undefined) {
      tones.add(beforeR)
      ends.add(end - 1)
    }
    if (tones.size > 1) return false
    const given = tones.size === 1 ? [...tones][0] : NEUTRAL
    if (given !== tone) return false
    start = end
  }
  return [...parsed.digits.keys()].every((position) => ends.has(position))
}

/**
 * Whether `answer` spells the expected syllables with the right tone on each one.
 * `expected` is numbered pinyin ('xie4 xie5'); pass several to accept any of them.
 */
export function pinyinMatches(answer: string, expected: string | string[]): boolean {
  const parsed = parseAnswer(answer)
  if (!parsed || parsed.letters === '') return false
  return (Array.isArray(expected) ? expected : [expected]).some((e) => matchesSyllables(parsed, parseNumbered(e)))
}

/**
 * Tones as a word is actually pronounced on its own, after the regular tone changes:
 * 3 + 3 → 2 + 3; 不 before a 4th tone → 2nd; 一 before a 4th → 2nd, before 1st/2nd/3rd → 4th.
 * `chars` are the word's characters, one per syllable (erhua 儿 already dropped).
 */
export function spokenTones(chars: string[], tones: number[]): number[] {
  return tones.map((tone, i) => {
    const next = tones[i + 1]
    if (next === undefined) return tone
    if (chars[i] === '一' && tone === 1) {
      if (next === 4) return 2
      if (next >= 1 && next <= 3) return 4
      return tone
    }
    if (chars[i] === '不' && tone === 4 && next === 4) return 2
    if (tone === 3 && next === 3) return 2
    return tone
  })
}

/** Characters of a word aligned with its syllables: drops erhua 儿 merged into the previous syllable. */
export function syllableChars(word: string, syllableCount: number): string[] {
  const chars = Array.from(word)
  if (chars.length === syllableCount) return chars
  const aligned = chars.filter((ch, i) => !(ch === '儿' && i > 0))
  return aligned.length === syllableCount ? aligned : chars.slice(0, syllableCount)
}

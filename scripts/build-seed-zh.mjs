#!/usr/bin/env node
// Builds data/seed/seed-zh-hsk1.json from the HSK 3.0 band 1 list of
// drkameleon/complete-hsk-vocabulary (MIT; pinyin and meanings come from CC-CEDICT, CC BY-SA).
// No dependencies. Usage: node scripts/build-seed-zh.mjs [path/to/1.json]
// If the input file is missing it is downloaded into data/raw/.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioFileName, audioUrl } from './lib/audio-path.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE_URL =
  'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive/new/1.json'
const inputPath = resolve(process.argv[2] ?? `${root}/data/raw/wordlists_exclusive_new_1.json`)
const outputPath = `${root}/data/seed/seed-zh-hsk1.json`
// Spanish glosses, keyed by the simplified form. Translated by hand (with AI help) from the
// CC-CEDICT senses that matter at HSK 1; the English ones are kept in `glossesEn`.
const spanishPath = `${root}/data/i18n/zh-hsk1.es.json`
const MAX_GLOSSES = 4

// Manual picks for polyphonic words where the heuristic below chooses the wrong reading.
// `match` selects the form whose meanings contain that text when several share a pinyin.
const OVERRIDES = {
  吧: { pinyin: 'ba' },
  多少: { pinyin: 'duō shao' },
  告诉: { pinyin: 'gào su' },
  教: { pinyin: 'jiāo' },
  了: { pinyin: 'le' },
  吗: { pinyin: 'ma' },
  没: { pinyin: 'méi' },
  哪: { pinyin: 'nǎ' },
  那: { pinyin: 'nà' },
  年: { pinyin: 'nián', match: 'year' },
  起来: { pinyin: 'qǐ lai' },
  雨: { pinyin: 'yǔ' },
  着: { pinyin: 'zhe' },
  重: { pinyin: 'zhòng' },
  岁: { pinyin: 'suì', match: 'classifier' },
}

// Hand-picked glosses where the dictionary order hides the sense an HSK 1 learner needs.
const GLOSS_OVERRIDES = {
  一块儿: ['together; in the same place', 'a piece; a chunk'],
  点: ["o'clock", 'a little; a bit', 'point; dot', 'to order (food); to tick'],
}

// Meanings that are never what an HSK 1 learner needs.
const JUNK =
  /^(surname |(old |archaic |unofficial |erhua )?variant of|see |used in|\(onom\.\)|euphemistic|abbr\. for|\(archaic\)|Japanese variant)/i

async function loadSource() {
  if (!existsSync(inputPath)) {
    console.log(`Downloading ${SOURCE_URL}`)
    const res = await fetch(SOURCE_URL)
    if (!res.ok) throw new Error(`Download failed: ${res.status}`)
    mkdirSync(dirname(inputPath), { recursive: true })
    writeFileSync(inputPath, await res.text())
  }
  return JSON.parse(readFileSync(inputPath, 'utf8'))
}

function usefulMeanings(form) {
  return form.meanings.filter((m) => !JUNK.test(m))
}

function pickForm(word) {
  const override = OVERRIDES[word.simplified]
  if (override) {
    const candidates = word.forms.filter((f) => f.transcriptions.pinyin === override.pinyin)
    const form = override.match
      ? candidates.find((f) => f.meanings.some((m) => m.includes(override.match)))
      : candidates.sort((a, b) => usefulMeanings(b).length - usefulMeanings(a).length)[0]
    if (!form) throw new Error(`Override for ${word.simplified} matches no form`)
    return form
  }
  // Lowercase pinyin (capitalised ones are proper nouns) with at least one useful meaning;
  // among those, the reading with the most meanings is usually the common one.
  const candidates = word.forms.filter(
    (f) => /^[a-zü]/.test(f.transcriptions.pinyin) && usefulMeanings(f).length > 0,
  )
  candidates.sort((a, b) => usefulMeanings(b).length - usefulMeanings(a).length)
  return candidates[0] ?? word.forms[0]
}

// The source sometimes omits the 5 on neutral-tone syllables ("zhen1 de").
function normalizeNumeric(numeric) {
  return numeric
    .trim()
    .split(/\s+/)
    .map((syllable) => (/[1-5]$/.test(syllable) ? syllable : `${syllable}5`))
    .join(' ')
}

// Erhua: the source writes the retroflex suffix as its own neutral syllable ("nǎ r", "na3 r5"),
// but it is part of the previous syllable: nǎr / nar3. (女儿 nǚ ér is a real second syllable.)
function mergeErhua(pinyin, numeric) {
  const marked = pinyin.trim().split(/\s+/)
  const numbered = numeric.split(' ')
  if (marked.length !== numbered.length) throw new Error(`Syllable count mismatch: ${pinyin} / ${numeric}`)
  const outMarked = []
  const outNumbered = []
  numbered.forEach((syllable, i) => {
    if (syllable === 'r5' && i > 0) {
      outMarked[outMarked.length - 1] += 'r'
      const prev = outNumbered[outNumbered.length - 1]
      outNumbered[outNumbered.length - 1] = `${prev.slice(0, -1)}r${prev.at(-1)}`
    } else {
      outMarked.push(marked[i])
      outNumbered.push(syllable)
    }
  })
  return { pinyin: outMarked.join(' '), numeric: outNumbered.join(' ') }
}

function tonesFromNumeric(numeric) {
  return numeric.split(/\s+/).map((syllable) => {
    const tone = Number(syllable.at(-1))
    return tone >= 1 && tone <= 4 ? tone : 5 // 5 = neutral tone
  })
}

const spanish = existsSync(spanishPath) ? JSON.parse(readFileSync(spanishPath, 'utf8')) : {}
const words = await loadSource()
words.sort((a, b) => a.frequency - b.frequency)

const seen = new Set()
const entries = []
for (const word of words) {
  const form = pickForm(word)
  const pos = word.pos[0] ?? 'x'
  let id = `zh:${word.simplified}:${pos}`
  if (seen.has(id)) id = `${id}:${entries.length}`
  seen.add(id)

  const meanings = GLOSS_OVERRIDES[word.simplified] ?? usefulMeanings(form)
  const { pinyin, numeric } = mergeErhua(form.transcriptions.pinyin, normalizeNumeric(form.transcriptions.numeric))
  entries.push({
    id,
    lang: 'zh',
    lemma: word.simplified,
    level: 'hsk1',
    topic: null,
    pos,
    glosses: spanish[word.simplified] ?? (meanings.length > 0 ? meanings : form.meanings).slice(0, MAX_GLOSSES),
    glossesEn: (meanings.length > 0 ? meanings : form.meanings).slice(0, MAX_GLOSSES),
    // Filled when scripts/build-audio.mjs has generated the file.
    audio: existsSync(`${root}/public/audio/zh/${audioFileName(word.simplified)}`) ? [audioUrl('zh', word.simplified)] : [],
    simplified: word.simplified,
    traditional: form.traditional,
    pinyin,
    pinyinNumbered: numeric,
    tones: tonesFromNumeric(numeric),
  })
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(entries, null, 1) + '\n')
console.log(`Wrote ${entries.length} entries to ${outputPath}`)
const untranslated = entries.filter((e) => !spanish[e.simplified]).map((e) => e.simplified)
if (untranslated.length) console.warn(`No Spanish gloss (English used): ${untranslated.join(' ')} — add them to ${spanishPath}`)
const unused = Object.keys(spanish).filter((w) => !entries.some((e) => e.simplified === w))
if (unused.length) console.warn(`Spanish glosses for words not in the list: ${unused.join(' ')}`)

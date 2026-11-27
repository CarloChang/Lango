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

// Meanings that are never what an HSK 1 learner needs.
const JUNK =
  /^(surname |(old |archaic |unofficial )?variant of|see |used in|\(onom\.\)|euphemistic|abbr\. for|\(archaic\)|Japanese variant)/i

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

function tonesFromNumeric(numeric) {
  return numeric.split(/\s+/).map((syllable) => {
    const tone = Number(syllable.at(-1))
    return tone >= 1 && tone <= 4 ? tone : 5 // 5 = neutral tone
  })
}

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

  const meanings = usefulMeanings(form)
  const numeric = normalizeNumeric(form.transcriptions.numeric)
  entries.push({
    id,
    lang: 'zh',
    lemma: word.simplified,
    level: 'hsk1',
    topic: null,
    pos,
    glosses: (meanings.length > 0 ? meanings : form.meanings).slice(0, MAX_GLOSSES),
    // Filled when scripts/build-audio.mjs has generated the file.
    audio: existsSync(`${root}/public/audio/zh/${audioFileName(word.simplified)}`) ? [audioUrl('zh', word.simplified)] : [],
    simplified: word.simplified,
    traditional: form.traditional,
    pinyin: form.transcriptions.pinyin,
    pinyinNumbered: numeric,
    tones: tonesFromNumeric(numeric),
  })
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, JSON.stringify(entries, null, 1) + '\n')
console.log(`Wrote ${entries.length} entries to ${outputPath}`)

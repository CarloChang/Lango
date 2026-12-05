#!/usr/bin/env node
// Generates the audio the lessons in content/<lang>/ refer to:
//  - Syllables (<Say p="ma3" />, <SayRow items="…" />, listen('ma3', …), audio: 'ma3')
//    -> public/audio/<lang>/syl/ma3.mp3. TTS reads characters, not pinyin, so each syllable
//    is voiced through a character that is only ever read that way (from data/raw/complete.json).
//    Polyphonic characters are used only when listed in POLYPHONIC_OK after checking that the
//    voice reads them with that reading when they stand alone.
//  - Words and phrases (<SayWord w="你好" />, text: '你好') -> public/audio/<lang>/<hex>.mp3.
// Existing files are skipped unless the character chosen for a syllable changed (tracked in
// syl/_chars.json). Usage: node scripts/build-lesson-audio.mjs [lang] [--dry]
// --dry prints the full syllable -> character table, flagging polyphonic characters.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioFileName, syllableAudioFileName } from './lib/audio-path.mjs'
import { synthesizeAll, VOICES } from './lib/tts.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Russian stress marks (combining acute) must not reach the TTS. */
const stripStress = (s) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC')
const args = process.argv.slice(2)
const dry = args.includes('--dry')
const lang = args.find((a) => !a.startsWith('--')) ?? 'zh'
if (!VOICES[lang]) throw new Error(`No voice configured for "${lang}" in scripts/lib/tts.mjs`)
// Single syllables are a Chinese-only thing (pinyin drills); other languages only need words.
const withSyllables = lang === 'zh'

const contentDir = join(root, 'content', lang)
const outDir = join(root, 'public', 'audio', lang)
const sylDir = join(outDir, 'syl')
mkdirSync(withSyllables ? sylDir : outDir, { recursive: true })

const HSK_URL = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json'
const hskPath = join(root, 'data', 'raw', 'complete.json')

// Syllables whose character is picked by hand (single reading, or a better-known one).
const SYLLABLE_OVERRIDES = {
  ma5: '吗',
  nu3: '努',
}

// Syllables with no single-reading character in the HSK lists. Each character here has another
// reading (shown by --dry), but its dictionary citation reading when it stands alone is the one
// listed. Not yet verified by ear: if a clip sounds wrong, replace the character here.
const POLYPHONIC_OK = {
  nü3: '女', // also rǔ (archaic)
  he1: '喝', // also hè (to shout)
  da4: '大', // also dài (大夫)
  ta4: '踏', // also tā (踏实)
  hao3: '好', // also hào (to like)
  yuan3: '远', // also yuàn (literary)
}

// Always needed by components (ToneChart plays ma1–ma4).
const ALWAYS = ['ma1', 'ma2', 'ma3', 'ma4']

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : /\.(mdx|ts)$/.test(d.name) ? [join(dir, d.name)] : [],
  )
}

function collect() {
  const syllables = new Set(ALWAYS)
  const texts = new Set()
  for (const file of walk(contentDir)) {
    const src = readFileSync(file, 'utf8')
    for (const [, p] of src.matchAll(/<Say p="([^"]+)"/g)) syllables.add(p)
    for (const [, items] of src.matchAll(/<SayRow items="([^"]+)"/g)) items.split(/\s+/).forEach((p) => syllables.add(p))
    for (const [, p] of src.matchAll(/listen\('([^']+)'/g)) syllables.add(p)
    for (const [, p] of src.matchAll(/\baudio: '([^']+)'/g)) syllables.add(p)
    for (const [, w] of src.matchAll(/<(?:SayWord|VisualExample) w="([^"]+)"/g)) texts.add(w)
    for (const [, w] of src.matchAll(/\btext: '([^']+)'/g)) texts.add(w)
  }
  return { syllables: [...syllables].map((s) => s.toLowerCase().replace(/u:|v/g, 'ü')), texts: [...texts] }
}

async function syllableCharacters() {
  if (!existsSync(hskPath)) {
    console.log(`Downloading ${HSK_URL}`)
    const res = await fetch(HSK_URL)
    if (!res.ok) throw new Error(`Download failed: ${res.status}`)
    mkdirSync(dirname(hskPath), { recursive: true })
    writeFileSync(hskPath, await res.text())
  }
  const words = JSON.parse(readFileSync(hskPath, 'utf8'))
  const reading = (form) => form.transcriptions.numeric.toLowerCase().replace(/u:/g, 'ü').replace(/^([a-zü]+)$/, '$15')
  const singles = words.filter((w) => Array.from(w.simplified).length === 1).sort((a, b) => a.frequency - b.frequency)

  const readingsOf = new Map(singles.map((w) => [w.simplified, [...new Set(w.forms.map(reading))]]))
  /** @type {Map<string, { char: string, others: string[] }>} */
  const map = new Map()
  const set = (syllable, char) => {
    const others = (readingsOf.get(char) ?? []).filter((r) => r !== syllable)
    map.set(syllable, { char, others })
  }
  for (const [s, c] of Object.entries(SYLLABLE_OVERRIDES)) set(s, c)
  // Characters with a single reading, most frequent first.
  for (const w of singles) {
    const readings = readingsOf.get(w.simplified)
    if (readings.length === 1 && !map.has(readings[0])) set(readings[0], w.simplified)
  }
  for (const [s, c] of Object.entries(POLYPHONIC_OK)) if (!map.has(s)) set(s, c)
  return map
}

const { syllables, texts } = collect()
const chars = withSyllables ? await syllableCharacters() : new Map()
if (!withSyllables && syllables.length > ALWAYS.length) console.warn('Syllable audio is only generated for zh')
if (!withSyllables) syllables.length = 0

const sylFile = (s) => join(sylDir, syllableAudioFileName(s))
const manifestPath = join(sylDir, '_chars.json')
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {}

const missing = syllables.filter((s) => !chars.has(s))
const sylJobs = syllables
  .filter((s) => chars.has(s))
  .map((s) => ({ text: chars.get(s).char, out: sylFile(s), label: s }))
  // Regenerate when the file is missing or was made from a different character.
  .filter((job) => !existsSync(job.out) || manifest[job.label] !== job.text)
// The file name keeps stress marks (кни́га), as the app asks for it; the voice gets plain text.
const textJobs = texts
  .map((text) => ({ text: stripStress(text), out: join(outDir, audioFileName(text)), label: text }))
  .filter((job) => !existsSync(job.out))
const jobs = [...sylJobs, ...textJobs]

console.log(`${syllables.length} syllables, ${texts.length} words/phrases; ${jobs.length} to generate`)
if (dry) {
  for (const s of [...syllables].sort()) {
    const entry = chars.get(s)
    if (!entry) continue
    const flag = entry.others.length ? `  POLYPHONIC (also ${entry.others.join(', ')})` : ''
    const todo = sylJobs.some((j) => j.label === s) ? '  [to generate]' : ''
    console.log(`  ${s.padEnd(8)} ${entry.char}${flag}${todo}`)
  }
  if (missing.length) console.warn(`No single-reading character for: ${missing.join(', ')}`)
  process.exit(0)
}

const failed = await synthesizeAll(jobs, { voice: VOICES[lang] })

for (const job of sylJobs) if (!failed.includes(job)) manifest[job.label] = job.text
for (const s of syllables) if (chars.has(s) && existsSync(sylFile(s)) && !manifest[s]) manifest[s] = chars.get(s).char
if (withSyllables) writeFileSync(manifestPath, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1) + '\n')

if (missing.length) console.warn(`No character for: ${missing.join(', ')} (add a checked one to POLYPHONIC_OK)`)
if (failed.length) {
  console.warn(`${failed.length} failed; re-run to retry`)
  process.exitCode = 1
}
if (missing.length) process.exitCode = 1

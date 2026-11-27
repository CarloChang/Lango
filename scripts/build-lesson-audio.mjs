#!/usr/bin/env node
// Generates the audio the lessons in content/<lang>/ refer to:
//  - Syllables (<Say p="ma3" />, <SayRow items="…" />, listen('ma3', …), audio: 'ma3')
//    -> public/audio/<lang>/syl/ma3.mp3. TTS reads characters, not pinyin, so each syllable
//    is voiced through a character that is only ever read that way (from data/raw/complete.json).
//  - Words and phrases (<SayWord w="你好" />, text: '你好') -> public/audio/<lang>/<hex>.mp3.
// Existing files are skipped. Usage: node scripts/build-lesson-audio.mjs [lang] [--dry]

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioFileName } from './lib/audio-path.mjs'
import { synthesizeAll, VOICES } from './lib/tts.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const dry = args.includes('--dry')
const lang = args.find((a) => !a.startsWith('--')) ?? 'zh'
if (lang !== 'zh') throw new Error('Only zh lessons have audio for now')

const contentDir = join(root, 'content', lang)
const outDir = join(root, 'public', 'audio', lang)
const sylDir = join(outDir, 'syl')
mkdirSync(sylDir, { recursive: true })

const HSK_URL = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json'
const hskPath = join(root, 'data', 'raw', 'complete.json')

// Syllables with no unambiguous character, or where the TTS needs a nudge.
const SYLLABLE_OVERRIDES = {
  ma5: '吗',
  nü3: '女',
  nu3: '努',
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
    for (const [, w] of src.matchAll(/<SayWord w="([^"]+)"/g)) texts.add(w)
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

  const map = new Map(Object.entries(SYLLABLE_OVERRIDES))
  // First choice: characters with a single reading, most frequent first.
  for (const w of singles) {
    const readings = new Set(w.forms.map(reading))
    if (readings.size === 1) {
      const r = [...readings][0]
      if (!map.has(r)) map.set(r, w.simplified)
    }
  }
  // Fallback: the reading of a polyphonic character's main form (the one with most meanings).
  for (const w of singles) {
    const main = [...w.forms].sort((a, b) => b.meanings.length - a.meanings.length)[0]
    const r = reading(main)
    if (!map.has(r)) map.set(r, w.simplified)
  }
  return map
}

const { syllables, texts } = collect()
const chars = await syllableCharacters()

const sylFile = (s) => join(sylDir, `${s.replace(/ü/g, 'v')}.mp3`)
const missing = syllables.filter((s) => !chars.has(s))
const jobs = [
  ...syllables.filter((s) => chars.has(s)).map((s) => ({ text: chars.get(s), out: sylFile(s), label: s })),
  ...texts.map((text) => ({ text, out: join(outDir, audioFileName(text)), label: text })),
].filter((job) => !existsSync(job.out))

console.log(`${syllables.length} syllables, ${texts.length} words/phrases; ${jobs.length} to generate`)
for (const job of jobs.filter((j) => j.out.startsWith(sylDir))) console.log(`  ${job.label} -> ${job.text}`)

if (dry) {
  if (missing.length) console.warn(`No character for: ${missing.join(', ')}`)
  process.exit(0)
}

const failed = await synthesizeAll(jobs, { voice: VOICES[lang] })

if (missing.length) console.warn(`No character for: ${missing.join(', ')} (add them to SYLLABLE_OVERRIDES)`)
if (failed.length) {
  console.warn(`${failed.length} failed; re-run to retry`)
  process.exitCode = 1
}
if (missing.length) process.exitCode = 1

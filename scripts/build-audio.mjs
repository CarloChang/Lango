#!/usr/bin/env node
// Pre-generates one MP3 per seed entry with Microsoft Edge's neural voices (msedge-tts),
// so playback doesn't depend on the voices installed on each device.
// Usage: node scripts/build-audio.mjs [lang]   (default: zh)
// Existing files are skipped, so re-running only fills in what is missing.
// Afterwards the seed's `audio` field points at every file that exists.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { audioFileName, audioUrl } from './lib/audio-path.mjs'
import { synthesizeAll, VOICES } from './lib/tts.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const CONFIG = {
  zh: {
    seed: 'data/seed/seed-zh-hsk1.json',
    text: (entry) => entry.simplified,
  },
}

const lang = process.argv[2] ?? 'zh'
const config = CONFIG[lang]
if (!config) throw new Error(`No audio config for "${lang}". Known: ${Object.keys(CONFIG).join(', ')}`)

const seedPath = join(root, config.seed)
const outDir = join(root, 'public', 'audio', lang)
mkdirSync(outDir, { recursive: true })

const entries = JSON.parse(readFileSync(seedPath, 'utf8'))
const texts = [...new Set(entries.map(config.text))]
const jobs = texts
  .map((text) => ({ text, out: join(outDir, audioFileName(text)) }))
  .filter((job) => !existsSync(job.out))
console.log(`${texts.length} words, ${jobs.length} without audio`)

const failed = await synthesizeAll(jobs, { voice: VOICES[lang] })

// Point each entry at its audio file when it exists.
let withAudio = 0
for (const entry of entries) {
  const text = config.text(entry)
  const has = existsSync(join(outDir, audioFileName(text)))
  entry.audio = has ? [audioUrl(lang, text)] : []
  if (has) withAudio++
}
writeFileSync(seedPath, JSON.stringify(entries, null, 1) + '\n')

console.log(`${withAudio}/${entries.length} entries have audio${failed.length ? `; ${failed.length} failed, re-run to retry` : ''}`)
if (failed.length) process.exitCode = 1

#!/usr/bin/env node
// Pre-generates one MP3 per seed entry with Microsoft Edge's neural voices (msedge-tts),
// so playback doesn't depend on the voices installed on each device.
// Usage: node scripts/build-audio.mjs [lang]   (default: zh)
// Existing files are skipped, so re-running only fills in what is missing.
// Afterwards the seed's `audio` field points at every file that exists.

import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'
import { audioFileName, audioUrl } from './lib/audio-path.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const CONFIG = {
  zh: {
    seed: 'data/seed/seed-zh-hsk1.json',
    voice: 'zh-CN-XiaoxiaoNeural',
    text: (entry) => entry.simplified,
  },
}

const lang = process.argv[2] ?? 'zh'
const config = CONFIG[lang]
if (!config) throw new Error(`No audio config for "${lang}". Known: ${Object.keys(CONFIG).join(', ')}`)

const seedPath = join(root, config.seed)
const outDir = join(root, 'public', 'audio', lang)
const CONCURRENCY = 4
const RETRIES = 3
const RATE = '-10%' // slightly slower than default: these are for learners

mkdirSync(outDir, { recursive: true })
const entries = JSON.parse(readFileSync(seedPath, 'utf8'))
const texts = [...new Set(entries.map(config.text))]
const missing = texts.filter((t) => !existsSync(join(outDir, audioFileName(t))))
console.log(`${texts.length} words, ${missing.length} without audio`)

async function synthesize(tts, text) {
  // msedge-tts writes "audio.mp3" into a directory; use a scratch dir per word, then move it.
  const scratch = await mkdtemp(join(tmpdir(), 'lango-tts-'))
  try {
    const { audioFilePath } = await tts.toFile(scratch, text, { rate: RATE })
    renameSync(audioFilePath, join(outDir, audioFileName(text)))
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}

async function worker(queue, failed) {
  let tts = null
  for (let text = queue.shift(); text !== undefined; text = queue.shift()) {
    for (let attempt = 1; ; attempt++) {
      try {
        if (!tts) {
          tts = new MsEdgeTTS()
          await tts.setMetadata(config.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
        }
        await synthesize(tts, text)
        process.stdout.write('.')
        break
      } catch (error) {
        tts?.close()
        tts = null // reconnect on the next attempt
        if (attempt >= RETRIES) {
          failed.push(text)
          console.error(`\nFailed: ${text} (${error?.message ?? error})`)
          break
        }
        await new Promise((r) => setTimeout(r, 1000 * attempt))
      }
    }
  }
  tts?.close()
}

const queue = [...missing]
const failed = []
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue, failed)))
if (missing.length > 0) process.stdout.write('\n')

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

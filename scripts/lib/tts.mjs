// Text-to-speech with Microsoft Edge's neural voices (msedge-tts). No account needed.

import { renameSync, rmSync } from 'node:fs'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

export const VOICES = { zh: 'zh-CN-XiaoxiaoNeural', ru: 'ru-RU-SvetlanaNeural' }

const CONCURRENCY = 4
const RETRIES = 3

/**
 * Synthesizes each job's text to its output path. Returns the jobs that failed.
 * @param {{ text: string, out: string }[]} jobs
 * @param {{ voice: string, rate?: string }} options
 */
export async function synthesizeAll(jobs, { voice, rate = '-10%' }) {
  const queue = [...jobs]
  const failed = []

  async function synthesize(tts, { text, out }) {
    // msedge-tts writes "audio.mp3" into a directory; use a scratch dir per job, then move it.
    const scratch = await mkdtemp(join(tmpdir(), 'lango-tts-'))
    try {
      const { audioFilePath } = await tts.toFile(scratch, text, { rate })
      renameSync(audioFilePath, out)
    } finally {
      rmSync(scratch, { recursive: true, force: true })
    }
  }

  async function worker() {
    let tts = null
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
      for (let attempt = 1; ; attempt++) {
        try {
          if (!tts) {
            tts = new MsEdgeTTS()
            await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
          }
          await synthesize(tts, job)
          process.stdout.write('.')
          break
        } catch (error) {
          tts?.close()
          tts = null // reconnect on the next attempt
          if (attempt >= RETRIES) {
            failed.push(job)
            console.error(`\nFailed: ${job.text} (${error?.message ?? error})`)
            break
          }
          await new Promise((r) => setTimeout(r, 1000 * attempt))
        }
      }
    }
    tts?.close()
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  if (jobs.length > 0) process.stdout.write('\n')
  return failed
}

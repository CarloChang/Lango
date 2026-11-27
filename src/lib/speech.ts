import { useEffect, useState } from 'react'

export const SPEECH_LOCALES = { zh: 'zh-CN', ru: 'ru-RU', de: 'de-DE' } as const
export type SpeechLang = keyof typeof SPEECH_LOCALES

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

function findVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const locale = SPEECH_LOCALES[lang]
  const prefix = locale.split('-')[0]
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang.replace('_', '-') === locale) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  )
}

/**
 * Resolves once the browser has loaded its voice list. Chrome and Edge load it
 * asynchronously; speaking before that falls back to the default (usually English)
 * voice, which stays silent on Chinese characters.
 */
function voicesReady(): Promise<void> {
  const synth = window.speechSynthesis
  if (synth.getVoices().length > 0) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener('voiceschanged', done)
      window.clearTimeout(timeout)
      resolve()
    }
    const timeout = window.setTimeout(done, 1500)
    synth.addEventListener('voiceschanged', done)
  })
}

// One shared element: on iOS, once it has played inside a tap it may play again
// without one (e.g. auto-playing the next card).
let player: HTMLAudioElement | null = null

export async function playFile(url: string): Promise<boolean> {
  if (supported) window.speechSynthesis.cancel()
  player ??= new Audio()
  player.pause()
  player.src = url
  try {
    await player.play()
    return true
  } catch (error) {
    // NotAllowedError (autoplay) or a missing/failed file.
    console.warn('Audio file failed', url, error)
    return false
  }
}

/**
 * Plays the pre-generated recording when there is one, otherwise the device voice.
 * Returns false when neither could play.
 */
export async function say(text: string, lang: SpeechLang, audioUrl?: string): Promise<boolean> {
  if (audioUrl && (await playFile(audioUrl))) return true
  return speak(text, lang)
}

// Keeps the current utterance referenced: Chrome may garbage-collect it mid-speech.
let current: SpeechSynthesisUtterance | null = null

/**
 * Speaks `text` with a voice for `lang`. Returns false when the device has no such voice:
 * the default voice would play silence (e.g. a Spanish voice reading Chinese characters).
 */
export async function speak(text: string, lang: SpeechLang, rate = 0.85): Promise<boolean> {
  if (!supported) return false
  player?.pause()
  const synth = window.speechSynthesis
  await voicesReady()

  const voice = findVoice(lang)
  if (!voice) return false

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = SPEECH_LOCALES[lang]
  utterance.voice = voice
  utterance.rate = rate
  current = utterance

  // Resolves true only once speech actually starts; blocked or failing synthesis resolves false.
  const started = new Promise<boolean>((resolve) => {
    const timeout = window.setTimeout(() => resolve(false), SPEECH_START_TIMEOUT_MS)
    utterance.onstart = () => {
      window.clearTimeout(timeout)
      resolve(true)
    }
    utterance.onerror = (e) => {
      window.clearTimeout(timeout)
      if (e.error !== 'interrupted' && e.error !== 'canceled') console.warn('Speech failed', e.error)
      resolve(false)
    }
  })

  // Chrome drops an utterance queued in the same tick as cancel(), so wait a moment.
  if (synth.speaking || synth.pending) {
    synth.cancel()
    await new Promise((r) => window.setTimeout(r, 60))
  }
  synth.resume() // Chrome can get stuck in a paused state after a tab switch.
  if (current !== utterance) return false
  synth.speak(utterance)
  return started
}

const SPEECH_START_TIMEOUT_MS = 4000

/** Whether the device has a voice for the language. Voices load asynchronously on some browsers. */
export function useHasVoice(lang: SpeechLang): boolean | null {
  const [hasVoice, setHasVoice] = useState<boolean | null>(() =>
    supported && window.speechSynthesis.getVoices().length > 0 ? Boolean(findVoice(lang)) : null,
  )

  useEffect(() => {
    if (!supported) return
    const update = () => {
      if (window.speechSynthesis.getVoices().length > 0) setHasVoice(Boolean(findVoice(lang)))
    }
    window.speechSynthesis.addEventListener('voiceschanged', update)
    const timeout = window.setTimeout(() => {
      update()
      setHasVoice((current) => current ?? false)
    }, 1500)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', update)
      window.clearTimeout(timeout)
    }
  }, [lang])

  return supported ? hasVoice : false
}

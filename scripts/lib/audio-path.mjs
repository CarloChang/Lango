// Shared by the app and the generators so they agree on the public audio paths.
// File names use hex code points ("的" -> "7684.mp3", "你好" -> "4f60-597d.mp3") to stay ASCII-only.

export function audioFileName(text) {
  return `${Array.from(text, (ch) => ch.codePointAt(0).toString(16)).join('-')}.mp3`
}

/** Public URL path, as stored in Entry.audio. */
export function audioUrl(lang, text) {
  return `/audio/${lang}/${audioFileName(text)}`
}

export function syllableAudioFileName(syllable) {
  return `${syllable.toLowerCase().replace(/ü|u:/g, 'v')}.mp3`
}

import type { ReactNode } from 'react'
import { Volume2 } from 'lucide-react'
import { toast } from 'sonner'
import { useCourseLang } from '@/course/mdx/context'
import { syllableAudioUrl, textAudioUrl } from '@/course/audio'
import { numberedToMarked } from '@/lib/pinyin'
import { playFile, say } from '@/lib/speech'
import { cn } from '@/lib/utils'

const pill = cn(
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-background px-3 py-1 align-middle font-medium no-underline',
  'transition-colors hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
)

async function playOrWarn(play: () => Promise<boolean>) {
  if (!(await play())) toast.error('No se pudo reproducir el audio', { id: 'audio-failed' })
}

/** A syllable with its audio: <Say p="ma3" /> shows "mǎ". */
export function Say({ p, children }: { p: string; children?: ReactNode }) {
  const lang = useCourseLang()
  return (
    <button
      type="button"
      className={cn(pill, 'mx-0.5')}
      onClick={() => playOrWarn(() => playFile(syllableAudioUrl(lang, p)))}
    >
      <Volume2 className="size-4 text-muted-foreground" aria-hidden />
      <span>{children ?? numberedToMarked(p)}</span>
    </button>
  )
}

/** Several syllables in a row: <SayRow items="ma1 ma2 ma3 ma4" />. */
export function SayRow({ items }: { items: string }) {
  return (
    <span className="not-prose my-3 flex flex-wrap gap-2">
      {items.split(/\s+/).map((p) => (
        <Say key={p} p={p} />
      ))}
    </span>
  )
}

/** A word or phrase with its audio: <SayWord w="你好" p="nǐ hǎo" t="hola" />. */
export function SayWord({ w, p, t }: { w: string; p?: string; t?: string }) {
  const lang = useCourseLang()
  return (
    <button
      type="button"
      className={cn(pill, 'mx-0.5 h-auto max-w-full flex-wrap rounded-2xl py-1.5 text-left')}
      onClick={() => playOrWarn(() => say(w, lang, textAudioUrl(lang, w)))}
    >
      <Volume2 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <span lang={lang === 'zh' ? 'zh-CN' : lang} className={cn(lang === 'zh' && 'font-hanzi text-lg')}>
        {w}
      </span>
      {p && <span className="text-sm">{p}</span>}
      {t && <span className="text-sm font-normal text-muted-foreground">· {t}</span>}
    </button>
  )
}

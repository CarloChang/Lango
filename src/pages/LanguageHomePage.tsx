import { ChevronRight } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { CoursePath } from '@/course/CoursePath'
import { getCourse } from '@/course/registry'
import { getAdapter } from '@/lang/registry'
import { getLanguage, isLang } from '@/lib/languages'
import { useHasVoice } from '@/lib/speech'
import { cn } from '@/lib/utils'
import type { LanguageAdapter } from '@/study/types'
import { useModeCounts } from '@/study/useModeCounts'

function ModeList({ adapter, userId }: { adapter: LanguageAdapter; userId: string }) {
  const counts = useModeCounts(adapter, userId)

  return (
    <ul className="flex flex-col gap-3">
      {adapter.modes.map((mode) => {
        const c = counts?.[mode.id]
        const pending = c ? c.due + c.new : 0
        return (
          <li key={mode.id}>
            <Link
              to={mode.id}
              className={cn(
                'flex min-h-20 items-center gap-4 rounded-xl border p-4 transition-colors',
                'hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-medium">{mode.title}</span>
                <span className="text-sm text-muted-foreground">{mode.description}</span>
                {c && (
                  <span className="text-sm">
                    {pending === 0 ? (
                      <span className="text-muted-foreground">Al día</span>
                    ) : (
                      <>
                        <span className="font-medium text-sky-700">{c.due} para repasar</span>
                        <span className="text-muted-foreground"> · </span>
                        <span className="font-medium text-emerald-700">{c.new} nuevas</span>
                      </>
                    )}
                  </span>
                )}
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function VoiceWarning({ lang }: { lang: 'zh' | 'ru' | 'de' }) {
  const hasVoice = useHasVoice(lang)
  if (hasVoice !== false) return null
  return (
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      Este dispositivo no tiene una voz para {getLanguage(lang).name.toLowerCase()}, así que el audio puede no sonar o
      sonar con acento. En Android: Ajustes → Texto a voz; en iPhone: Ajustes → Accesibilidad → Contenido leído → Voces.
    </p>
  )
}

export function LanguageHomePage() {
  const { lang } = useParams()
  const { session } = useAuth()
  if (!isLang(lang) || !getLanguage(lang).available) return <Navigate to="/" replace />
  const info = getLanguage(lang)
  const adapter = getAdapter(lang)
  const course = getCourse(lang)?.course

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4 rounded-2xl border bg-accent px-5 py-5 text-accent-foreground sm:px-7">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{info.name}</h1>
        <span lang={lang === 'zh' ? 'zh-CN' : lang} className={cn('shrink-0 text-lg font-medium', lang === 'zh' && 'font-hanzi')}>
          {info.native}
        </span>
      </header>
      {/* Only matters when some words fall back to the device voice. */}
      {adapter && adapter.entries.some((e) => e.audio.length === 0) && <VoiceWarning lang={lang} />}

      {course && session && <CoursePath course={course} userId={session.user.id} />}

      {adapter && session && (
        <section aria-labelledby="review-title" className="flex flex-col gap-3">
          <header>
            <h2 id="review-title" className="text-lg font-semibold">
              Repaso
            </h2>
            <p className="text-sm text-muted-foreground">
              Las 506 palabras de HSK 1 con repetición espaciada: vuelven justo antes de que se te olviden.
            </p>
          </header>
          <ModeList adapter={adapter} userId={session.user.id} />
        </section>
      )}

      {!course && !adapter && <p className="text-muted-foreground">Todavía no hay contenido para este idioma.</p>}
      {adapter?.credits && <p className="text-xs text-muted-foreground">{adapter.credits}</p>}
    </div>
  )
}

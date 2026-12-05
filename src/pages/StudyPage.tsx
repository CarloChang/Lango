import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { getAdapter } from '@/lang/registry'
import { isLang } from '@/lib/languages'
import type { LanguageAdapter, StudyMode } from '@/study/types'
import { useStudySession } from '@/study/useStudySession'

function Session({ adapter, mode, userId }: { adapter: LanguageAdapter; mode: StudyMode; userId: string }) {
  const session = useStudySession(mode, adapter.entries, userId)

  if (session.loading) return <p className="py-8 text-center text-muted-foreground">Cargando…</p>

  if (!session.current && session.nextDue) {
    const time = session.nextDue.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
        <p className="text-2xl font-semibold">Un momento</p>
        <p className="max-w-sm text-muted-foreground">
          Te quedan tarjetas que acabas de aprender. Para que se fijen, vuelven a las <strong>{time}</strong>. Puedes
          esperar aquí (aparecerán solas) o volver más tarde.
        </p>
        <Button asChild size="lg" variant="outline">
          <Link to=".." relative="path">Volver</Link>
        </Button>
      </div>
    )
  }

  if (!session.current) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-12 text-center">
        <p className="text-2xl font-semibold">{session.reviewed > 0 ? '¡Hecho por hoy!' : 'Nada pendiente'}</p>
        <p className="max-w-sm text-muted-foreground">
          {session.reviewed > 0
            ? `Has repasado ${session.reviewed} tarjeta${session.reviewed === 1 ? '' : 's'}.`
            : (mode.emptyHint ?? 'No hay tarjetas para repasar ni nuevas por hoy.')}
        </p>
        <Button asChild size="lg">
          <Link to=".." relative="path">Volver</Link>
        </Button>
      </div>
    )
  }

  const { entry, card, isNew } = session.current
  const Exercise = adapter.exercises[card.exercise]
  const total = session.reviewed + session.remaining

  return (
    <>
      <div className="flex items-center gap-3 pb-2">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Progreso de la sesión"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={session.reviewed}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width]"
            style={{ width: `${total ? (session.reviewed / total) * 100 : 0}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">{session.remaining}</span>
      </div>
      {isNew && <p className="text-center text-xs font-medium text-emerald-700">Nueva</p>}
      {/* Keyed so each card starts with fresh exercise state. */}
      <Exercise
        key={`${card.entry_id}|${card.exercise}|${session.reviewed}`}
        entry={entry}
        card={card}
        onAnswer={session.answer}
        onSkip={session.skip}
      />
    </>
  )
}

export function StudyPage() {
  const { lang, mode: modeId } = useParams()
  const { session } = useAuth()
  const adapter = isLang(lang) ? getAdapter(lang) : undefined
  const mode = adapter?.modes.find((m) => m.id === modeId)
  if (!adapter || !mode || !session) return <Navigate to=".." relative="path" replace />

  return (
    <div className="flex min-h-[calc(100dvh-7.5rem)] flex-col">
      <div className="flex items-center gap-1 pb-2">
        <Button asChild variant="ghost" size="icon" aria-label="Volver">
          <Link to=".." relative="path">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="font-semibold">{mode.title}</h1>
      </div>
      <Session key={`${session.user.id}:${adapter.lang}:${mode.id}`} adapter={adapter} mode={mode} userId={session.user.id} />
    </div>
  )
}

import { RefreshCw, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'
import { PASS_SCORE } from '@/course/types'
import type { Database } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import { syncUserData } from '@/lib/sync'
import { cn } from '@/lib/utils'

const filters = [
  { value: 'all', label: 'General' },
  { value: 'zh', label: 'Chino' },
  { value: 'ru', label: 'Ruso' },
] as const

type Scope = (typeof filters)[number]['value']
type Scores = Database['public']['Functions']['get_leaderboard']['Returns']
type RankingState = { key: string; scope: Scope; rows: Scores | null }

function Ranking({ rows }: { rows: Scores }) {
  if (rows.length === 0) {
    return <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">Aún no hay participantes.</p>
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <table className="w-full table-fixed text-left">
        <caption className="sr-only">Clasificación por puntos</caption>
        <thead className="bg-muted text-xs font-medium text-muted-foreground">
          <tr>
            <th scope="col" className="w-16 px-3 py-3 text-center sm:w-20">Puesto</th>
            <th scope="col" className="px-3 py-3">Estudiante</th>
            <th scope="col" className="w-19 px-3 py-3 text-right sm:w-28">Puntos</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row, index) => (
            <tr key={index} className={cn(row.is_self && 'bg-primary/5')}>
              <td className="px-3 py-4 text-center align-top font-semibold tabular-nums">{row.place}</td>
              <th scope="row" className="px-3 py-4 align-top font-medium">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="wrap-anywhere">{row.display_name}</span>
                  {row.is_self && <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">Tú</span>}
                </div>
                <div className="mt-1 text-xs font-normal text-muted-foreground">
                  {row.lessons_passed} {row.lessons_passed === 1 ? 'lección' : 'lecciones'} · {row.tests_passed} {row.tests_passed === 1 ? 'test' : 'tests'}
                </div>
              </th>
              <td className="px-3 py-4 text-right align-top text-lg font-semibold text-primary tabular-nums">{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Leaderboard({ userId }: { userId: string }) {
  const [params, setParams] = useSearchParams()
  const scope = filters.find(({ value }) => value === params.get('idioma'))?.value ?? 'all'
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<RankingState>()
  const key = `${scope}:${attempt}`
  const loading = state?.key !== key
  const rows = state?.scope === scope ? state.rows : null
  const refresh = () => setAttempt((previous) => previous + 1)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        await syncUserData(userId)
        if (controller.signal.aborted) return
        const { data, error } = await supabase.rpc('get_leaderboard', { course_lang: scope })
          .order('place')
          .order('display_name')
          .abortSignal(controller.signal)
        if (error) throw error
        if (!controller.signal.aborted) setState({ key, scope, rows: data })
      } catch (error) {
        if (controller.signal.aborted) return
        console.warn('Failed to load leaderboard', error)
        setState({ key, scope, rows: null })
      }
    }

    void load()
    return () => controller.abort()
  }, [key, scope, userId])

  function selectScope(value: Scope) {
    if (value === scope) return
    setParams(value === 'all' ? {} : { idioma: value })
  }

  return (
    <section className="mx-auto w-full max-w-xl space-y-5" aria-labelledby="leaderboard-title">
      <header className="rounded-2xl border bg-accent p-5 text-accent-foreground sm:p-6">
        <div className="flex items-center gap-3">
          <Trophy className="size-6 shrink-0 text-primary" aria-hidden />
          <h1 id="leaderboard-title" className="text-2xl font-semibold tracking-tight">Clasificación</h1>
        </div>
        <p className="mt-2 text-sm leading-relaxed">
          Cada lección o test superado con al menos el {Math.round(PASS_SCORE * 100)} % suma un punto. En caso de empate, se comparte puesto.
        </p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por idioma">
          {filters.map(({ value, label }) => (
            <Button
              key={value}
              variant={scope === value ? 'default' : 'outline'}
              className="min-h-11"
              aria-pressed={scope === value}
              onClick={() => selectScope(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          className="size-11"
          aria-label="Actualizar clasificación"
          title="Actualizar clasificación"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw aria-hidden />
        </Button>
      </div>
      <div className="min-h-6 space-y-3" aria-busy={loading}>
        {loading && <p role="status" className="text-sm text-muted-foreground">Actualizando clasificación…</p>}
        {rows !== null && <Ranking rows={rows} />}
        {rows === null && !loading && (
          <div className="space-y-3 rounded-xl border bg-card p-4">
            <p role="alert" className="text-sm">No se pudo cargar la clasificación.</p>
            <Button variant="outline" className="min-h-11" onClick={refresh}>Reintentar</Button>
          </div>
        )}
      </div>
    </section>
  )
}

export function LeaderboardPage() {
  const { session } = useAuth()
  return session ? <Leaderboard key={session.user.id} userId={session.user.id} /> : null
}

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { LANGUAGES, type Lang } from '@/lib/languages'
import { cn } from '@/lib/utils'

export function LanguageSelectPage() {
  const { profile, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  async function choose(code: Lang) {
    setError(null)
    try {
      if (profile?.current_lang !== code) await updateProfile({ current_lang: code })
      navigate(`/${code}`)
    } catch {
      setError('No se pudo guardar el idioma. Inténtalo otra vez.')
    }
  }

  return (
    <section className="flex flex-col gap-4 sm:gap-6">
      <h1 className="text-xl font-semibold sm:text-2xl">¿Qué quieres estudiar hoy?</h1>
      {/* Phone: full-width rows that are easy to tap. From sm up: three cards side by side. */}
      <div className="grid gap-3 sm:grid-cols-3">
        {LANGUAGES.map((lang) => {
          const current = profile?.current_lang === lang.code
          return (
            <button
              key={lang.code}
              type="button"
              disabled={!lang.available}
              onClick={() => choose(lang.code)}
              aria-current={current || undefined}
              className={cn(
                'flex min-h-16 items-center gap-4 rounded-xl border p-4 text-left transition-colors',
                'sm:flex-col sm:items-start sm:gap-1',
                'hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent',
                current && 'border-primary',
              )}
            >
              <span className="w-28 shrink-0 text-2xl sm:w-auto">{lang.native}</span>
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{lang.name}</span>
                {(current || !lang.available) && (
                  <span className="text-sm text-muted-foreground">
                    {lang.available ? 'Tu idioma actual' : 'Próximamente'}
                  </span>
                )}
              </span>
            </button>
          )
        })}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}

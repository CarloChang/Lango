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
    <section className="flex flex-col gap-4 py-6">
      <h1 className="text-2xl font-semibold">¿Qué quieres estudiar hoy?</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {LANGUAGES.map((lang) => {
          const current = profile?.current_lang === lang.code
          return (
            <button
              key={lang.code}
              type="button"
              disabled={!lang.available}
              onClick={() => choose(lang.code)}
              className={cn(
                'flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors',
                'hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent',
                current && 'border-primary',
              )}
            >
              <span className="text-2xl">{lang.native}</span>
              <span className="font-medium">{lang.name}</span>
              <span className="text-sm text-muted-foreground">
                {!lang.available ? 'Próximamente' : current ? 'Tu idioma actual' : ' '}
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

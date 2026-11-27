import { Navigate, useParams } from 'react-router'
import { getLanguage, isLang } from '@/lib/languages'

export function LanguageHomePage() {
  const { lang } = useParams()
  if (!isLang(lang) || !getLanguage(lang).available) return <Navigate to="/" replace />
  const info = getLanguage(lang)

  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold sm:text-2xl">
        {info.name} <span className="text-muted-foreground">{info.native}</span>
      </h1>
      {/* MVP step 2: flashcards go here. */}
      <p className="text-muted-foreground">Todavía no hay ejercicios. Las tarjetas llegan en el siguiente paso.</p>
    </section>
  )
}

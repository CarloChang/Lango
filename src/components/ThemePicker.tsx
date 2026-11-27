import { Palette } from 'lucide-react'
import { useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const themes = [
  { id: 'auto', label: 'Según el idioma', color: 'bg-current' },
  { id: 'original', label: 'Original', color: 'bg-neutral-800' },
  { id: 'zh', label: 'Chino · rojo', color: 'bg-[#a42635]' },
  { id: 'ru', label: 'Ruso · azul', color: 'bg-[#255181]' },
] as const

type ThemePreference = (typeof themes)[number]['id']
const preferenceKey = 'lango:theme'

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(preferenceKey)
    return themes.find((theme) => theme.id === stored)?.id ?? 'auto'
  } catch {
    return 'auto'
  }
}

export function ThemePicker() {
  const [preference, setPreference] = useState(readPreference)
  const { pathname } = useLocation()
  const language = pathname.split('/')[1]
  const automatic = language === 'zh' || language === 'ru' ? language : 'original'
  const theme = preference === 'auto' ? automatic : preference

  useLayoutEffect(() => {
    document.documentElement.dataset.courseTheme = theme
    return () => {
      delete document.documentElement.dataset.courseTheme
    }
  }, [theme])

  function selectTheme(value: ThemePreference) {
    setPreference(value)
    try {
      localStorage.setItem(preferenceKey, value)
    } catch {
      // The current tab can still use the selection.
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="min-h-11 shrink-0 gap-2" aria-label="Tema visual">
          <Palette aria-hidden />
          Tema
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 motion-reduce:animate-none">
        <fieldset className="grid gap-1">
          <legend className="px-2 pb-1 font-semibold">Tema visual</legend>
          {themes.map(({ id, label, color }) => (
            <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-accent has-[:checked]:bg-accent">
              <input
                type="radio"
                name="course-theme"
                value={id}
                checked={preference === id}
                onChange={() => selectTheme(id)}
                className="size-4 accent-primary"
              />
              <span className={`size-3 shrink-0 rounded-full ${color}`} aria-hidden />
              {label}
            </label>
          ))}
        </fieldset>
      </PopoverContent>
    </Popover>
  )
}

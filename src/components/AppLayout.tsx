import { LogOut, Trophy } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { ThemePicker } from '@/components/ThemePicker'
import { Button } from '@/components/ui/button'
import { useCardSync } from '@/study/useCardSync'

export function AppLayout() {
  const { session, profile, signOut } = useAuth()
  const name = profile?.display_name || session?.user.email
  useCardSync(session?.user.id)

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Compact sticky header; safe-area padding keeps it clear of the notch. */}
      <header className="sticky top-0 z-10 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:px-6">
          <Link to="/" className="-ml-2 flex h-11 shrink-0 items-center px-2 text-lg font-semibold text-primary">
            Lango
          </Link>
          <div className="flex min-w-0 items-center gap-1 sm:gap-3">
            <span className="truncate text-sm text-muted-foreground">{name}</span>
            <Button asChild variant="ghost" className="size-11 shrink-0 aria-[current=page]:bg-accent aria-[current=page]:text-primary sm:w-auto" aria-label="Clasificación">
              <NavLink to="/clasificacion">
                <Trophy aria-hidden />
                <span className="hidden sm:inline">Clasificación</span>
              </NavLink>
            </Button>
            <ThemePicker />
            <Button variant="ghost" onClick={signOut} aria-label="Cerrar sesión">
              <LogOut />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8">
        <Outlet />
      </main>
    </div>
  )
}

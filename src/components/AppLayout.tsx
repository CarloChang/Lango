import { Link, Outlet } from 'react-router'
import { useAuth } from '@/auth/auth-context'
import { Button } from '@/components/ui/button'

export function AppLayout() {
  const { session, profile, signOut } = useAuth()
  const name = profile?.display_name || session?.user.email

  return (
    <div className="min-h-svh">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <Link to="/" className="text-lg font-semibold">
          Lango
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{name}</span>
          <Button variant="outline" size="sm" onClick={signOut}>
            Salir
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4">
        <Outlet />
      </main>
    </div>
  )
}

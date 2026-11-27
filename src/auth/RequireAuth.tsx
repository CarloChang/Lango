import { Navigate, Outlet } from 'react-router'
import { useAuth } from './auth-context'

export function RequireAuth() {
  const { session, loading } = useAuth()
  if (loading) return <p className="p-8 text-center text-muted-foreground">Cargando…</p>
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}

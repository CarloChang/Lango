import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './auth-context'

export function RequireAuth() {
  const { session, loading } = useAuth()
  const { pathname, search, hash } = useLocation()
  if (loading) return <p className="p-8 text-center text-muted-foreground">Cargando…</p>
  if (!session) return <Navigate to="/login" state={{ returnTo: pathname + search + hash }} replace />
  return <Outlet />
}

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type ProtectedRouteProps = {
  children: React.ReactNode
  adminOnly?: boolean
  requireVerified?: boolean
}

export default function ProtectedRoute({
  children,
  adminOnly = false,
  requireVerified = false,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <section className="auth-section">
        <div className="container">
          <p className="auth-loading">Checking your session…</p>
        </div>
      </section>
    )
  }

  if (!user) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  if (
    requireVerified &&
    user.role !== 'admin' &&
    !user.isEmailVerified &&
    location.pathname !== '/verify-email'
  ) {
    return <Navigate to="/verify-email" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

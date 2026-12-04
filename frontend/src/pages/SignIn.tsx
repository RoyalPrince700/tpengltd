import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import { homeForUser } from '../lib/authRoutes'

export default function SignIn() {
  const { user, signin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/dashboard'

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={homeForUser(user, from)} replace />
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    setSubmitting(true)
    setError('')

    try {
      const { user: nextUser } = await signin(
        String(data.get('email') || ''),
        String(data.get('password') || ''),
      )
      navigate(homeForUser(nextUser, from), { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-section">
      <div className="container auth-wrap">
        <Reveal>
          <form className="contact-form auth-form" onSubmit={handleSubmit}>
            <span className="kicker">Account</span>
            <h2>Welcome back</h2>
            <p>Sign in to book consultations and manage your service requests.</p>

            <div className="field">
              <label htmlFor="email">Email Address</label>
              <input id="email" name="email" type="email" placeholder="you@company.com" required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Your password"
                required
                minLength={8}
              />
            </div>

            <p className="auth-switch" style={{ marginTop: 0, marginBottom: 14 }}>
              <Link to="/forgot-password">Forgot password?</Link>
            </p>

            <button type="submit" className="btn btn-gold" disabled={submitting}>
              {submitting ? 'Signing in…' : (
                <>Sign In <span className="arrow">→</span></>
              )}
            </button>

            {error && <p className="form-status form-status-error">{error}</p>}

            <p className="auth-switch">
              New here?{' '}
              <Link to="/signup" state={{ from }}>
                Create an account
              </Link>
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import { homeForUser } from '../lib/authRoutes'

export default function SignUp() {
  const { user, signup } = useAuth()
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
    const password = String(data.get('password') || '')
    const confirm = String(data.get('confirm') || '')

    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const { user: nextUser } = await signup({
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        phone: String(data.get('phone') || '').trim() || undefined,
        password,
      })
      navigate(homeForUser(nextUser, from), { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create account')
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
            <h2>Create your account</h2>
            <p>Register to book consultations and our oil &amp; gas services.</p>

            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" type="text" placeholder="Your name" required />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone Number</label>
                <input id="phone" name="phone" type="tel" placeholder="+234 ..." />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 8 characters"
                  required
                  minLength={8}
                />
              </div>
              <div className="field">
                <label htmlFor="confirm">Confirm Password</label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  placeholder="Repeat password"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-gold" disabled={submitting}>
              {submitting ? 'Creating account…' : (
                <>Create Account <span className="arrow">→</span></>
              )}
            </button>

            {error && <p className="form-status form-status-error">{error}</p>}

            <p className="auth-switch">
              Already registered?{' '}
              <Link to="/signin" state={{ from }}>
                Sign in
              </Link>
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

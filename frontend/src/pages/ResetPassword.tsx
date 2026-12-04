import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Reveal from '../components/Reveal'
import { api, ApiError } from '../lib/api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const password = String(data.get('password') || '')
    const confirm = String(data.get('confirm') || '')

    if (!token) {
      setError('Missing reset token.')
      return
    }

    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      await api<{ success: boolean; message?: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      })
      navigate('/signin', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner title="Reset Password" crumb="Reset Password" image="/images/hero-refinery.jpg" />

      <section className="auth-section">
        <div className="container auth-wrap">
          <Reveal>
            <form className="contact-form auth-form" onSubmit={handleSubmit}>
              <span className="kicker">Account</span>
              <h2>Choose a new password</h2>
              <p>Enter a new password for your TPENG account.</p>

              <div className="field">
                <label htmlFor="password">New Password</label>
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

              <button type="submit" className="btn btn-gold" disabled={submitting || !token}>
                {submitting ? 'Updating…' : (
                  <>Update Password <span className="arrow">→</span></>
                )}
              </button>

              {error && <p className="form-status form-status-error">{error}</p>}

              <p className="auth-switch">
                <Link to="/signin">Back to Sign In</Link>
              </p>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  )
}

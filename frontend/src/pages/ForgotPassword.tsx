import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Reveal from '../components/Reveal'
import { api, ApiError } from '../lib/api'

export default function ForgotPassword() {
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const email = String(new FormData(form).get('email') || '').trim()

    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      const result = await api<{ success: boolean; message?: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      })
      setMessage(result.message || 'If that email exists, a reset link has been sent.')
      form.reset()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send reset email')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner title="Forgot Password" crumb="Forgot Password" image="/images/hero-refinery.jpg" />

      <section className="auth-section">
        <div className="container auth-wrap">
          <Reveal>
            <form className="contact-form auth-form" onSubmit={handleSubmit}>
              <span className="kicker">Account</span>
              <h2>Reset your password</h2>
              <p>Enter your account email and we&rsquo;ll send a reset link via Mailtrap.</p>

              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input id="email" name="email" type="email" placeholder="you@company.com" required />
              </div>

              <button type="submit" className="btn btn-gold" disabled={submitting}>
                {submitting ? 'Sending…' : (
                  <>Send Reset Link <span className="arrow">→</span></>
                )}
              </button>

              {message && <p className="form-status">{message}</p>}
              {error && <p className="form-status form-status-error">{error}</p>}

              <p className="auth-switch">
                Remembered it? <Link to="/signin">Sign in</Link>
              </p>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  )
}

import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Reveal from '../components/Reveal'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { hasBookingDraft } from '../lib/bookingDraft'
import { homeForUser } from '../lib/authRoutes'

export default function VerifyEmail() {
  const { user, token, refreshUser, signout } = useAuth()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [checking, setChecking] = useState(false)

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  if (user.isEmailVerified) {
    return <Navigate to={homeForUser(user, hasBookingDraft() ? '/booking' : '/dashboard')} replace />
  }

  const resend = async () => {
    if (!token) return
    setSending(true)
    setError('')
    setMessage('')

    try {
      const result = await api<{ success: boolean; message?: string }>('/api/auth/resend-confirm', {
        method: 'POST',
        token,
      })
      setMessage(result.message || 'Confirmation email sent. Check your inbox.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not resend confirmation email')
    } finally {
      setSending(false)
    }
  }

  const checkStatus = async () => {
    setChecking(true)
    setError('')
    try {
      const refreshed = await refreshUser()
      if (!refreshed?.isEmailVerified) {
        setMessage('Email not confirmed yet. Open the link in your inbox, then try again.')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not refresh account status')
    } finally {
      setChecking(false)
    }
  }

  return (
    <>
      <PageBanner title="Confirm Your Email" crumb="Verify Email" image="/images/hero-refinery.jpg" />

      <section className="auth-section">
        <div className="container auth-wrap">
          <Reveal>
            <div className="contact-form auth-form">
              <span className="kicker">Almost there</span>
              <h2>Confirm your email to continue</h2>
              <p>
                We sent a confirmation link to <strong>{user.email}</strong>. Please confirm your
                email before we can submit your booking or open your dashboard.
              </p>

              <ol className="verify-steps">
                <li>Open your inbox (and spam folder if needed)</li>
                <li>Click the confirmation link in the TPENG email</li>
                <li>
                  {hasBookingDraft()
                    ? 'Come back here and continue — your booking details are saved'
                    : 'Return here and continue to your dashboard'}
                </li>
              </ol>

              <div className="verify-actions">
                <button type="button" className="btn btn-gold" onClick={checkStatus} disabled={checking}>
                  {checking ? 'Checking…' : (
                    <>I&rsquo;ve Confirmed <span className="arrow">→</span></>
                  )}
                </button>
                <button type="button" className="btn btn-outline" onClick={resend} disabled={sending}>
                  {sending ? 'Sending…' : 'Resend Email'}
                </button>
              </div>

              {message && <p className="form-status">{message}</p>}
              {error && <p className="form-status form-status-error">{error}</p>}

              <p className="auth-switch">
                Wrong account?{' '}
                <button type="button" className="linkish" onClick={signout}>
                  Sign out
                </button>
                {' · '}
                <Link to="/">Back home</Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

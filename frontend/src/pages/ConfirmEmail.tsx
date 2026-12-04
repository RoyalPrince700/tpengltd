import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Reveal from '../components/Reveal'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { hasBookingDraft } from '../lib/bookingDraft'
import { homeForUser } from '../lib/authRoutes'

type Status = 'idle' | 'working' | 'done' | 'error'

export default function ConfirmEmail() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const { user, refreshUser } = useAuth()
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Missing confirmation token.')
      return
    }

    let active = true
    setStatus('working')

    api<{ success: boolean; message?: string }>('/api/auth/confirm-email', {
      method: 'POST',
      body: { token },
    })
      .then(async (result) => {
        if (!active) return
        try {
          await refreshUser()
        } catch {
          // Confirmation succeeded even if session refresh fails
        }
        setStatus('done')
        setMessage(result.message || 'Email confirmed successfully.')
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setMessage(err instanceof ApiError ? err.message : 'Could not confirm email')
      })

    return () => {
      active = false
    }
    // Only run once for this token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const nextPath = user
    ? homeForUser(user, hasBookingDraft() ? '/booking' : '/dashboard')
    : hasBookingDraft()
      ? '/booking'
      : '/signin'

  return (
    <>
      <PageBanner title="Confirm Email" crumb="Confirm Email" image="/images/hero-refinery.jpg" />

      <section className="auth-section">
        <div className="container auth-wrap">
          <Reveal>
            <div className="contact-form auth-form">
              <span className="kicker">Account</span>
              <h2>Email confirmation</h2>
              {status === 'working' && <p>Confirming your email…</p>}
              {status === 'done' && <p className="form-status">{message}</p>}
              {status === 'error' && <p className="form-status form-status-error">{message}</p>}

              {status === 'done' && (
                <p className="auth-switch">
                  <Link to={nextPath} className="btn btn-gold">
                    {hasBookingDraft()
                      ? 'Continue booking'
                      : user
                        ? 'Go to Dashboard'
                        : 'Sign In'}{' '}
                    <span className="arrow">→</span>
                  </Link>
                </p>
              )}

              {status === 'error' && (
                <p className="auth-switch">
                  <Link to="/verify-email">Request a new confirmation email</Link>
                  {' · '}
                  <Link to="/signin">Sign In</Link>
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

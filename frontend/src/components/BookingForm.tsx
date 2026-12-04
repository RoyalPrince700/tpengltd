import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, type BookableService, type Booking } from '../lib/api'
import {
  clearBookingDraft,
  readBookingDraft,
  saveBookingDraft,
  type BookingDraft,
} from '../lib/bookingDraft'

type BookingFormProps = {
  embedded?: boolean
  onCreated?: (booking: Booking) => void
}

type AuthMode = 'signup' | 'signin'

function draftFromForm(data: FormData): BookingDraft {
  return {
    serviceId: String(data.get('serviceId') || ''),
    preferredDate: String(data.get('preferredDate') || ''),
    preferredTime: String(data.get('preferredTime') || ''),
    companyName: String(data.get('companyName') || ''),
    phone: String(data.get('phone') || ''),
    notes: String(data.get('notes') || ''),
  }
}

export default function BookingForm({ embedded = false, onCreated }: BookingFormProps) {
  const { user, token, signup, signin } = useAuth()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const [services, setServices] = useState<BookableService[]>([])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [lastBooking, setLastBooking] = useState<Booking | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('signup')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [draft, setDraft] = useState<BookingDraft | null>(() =>
    embedded ? null : readBookingDraft(),
  )
  const autoSubmitRef = useRef(false)

  useEffect(() => {
    api<{ success: boolean; services: BookableService[] }>('/api/bookings/services')
      .then((result) => setServices(result.services))
      .catch(() => setServices([]))
  }, [])

  const consultation = services.filter((service) => service.id === 'consultation')
  const others = services.filter((service) => service.id !== 'consultation')
  const today = new Date().toISOString().slice(0, 10)

  const submitBooking = async (payload: BookingDraft, authToken: string) => {
    setSending(true)
    setError('')
    setLastBooking(null)

    try {
      const result = await api<{ success: boolean; booking: Booking }>('/api/bookings', {
        method: 'POST',
        token: authToken,
        body: payload,
      })

      clearBookingDraft()
      setDraft(null)
      setAuthOpen(false)
      setLastBooking(result.booking)
      onCreated?.(result.booking)
      formRef.current?.reset()
      return result.booking
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit booking')
      throw err
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    if (embedded || autoSubmitRef.current) return
    if (!user || !token || !user.isEmailVerified) return

    const pending = draft || readBookingDraft()
    if (!pending) return

    autoSubmitRef.current = true
    setDraft(pending)
    submitBooking(pending, token).catch(() => {
      autoSubmitRef.current = false
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embedded, user, token, draft])

  const continueAfterAuth = async (nextUser: typeof user, nextToken: string | null) => {
    if (!nextUser || !nextToken) return

    if (!nextUser.isEmailVerified) {
      navigate('/verify-email', { replace: true })
      return
    }

    const pending = draft || readBookingDraft()
    if (!pending) {
      setAuthOpen(false)
      return
    }

    try {
      await submitBooking(pending, nextToken)
    } catch {
      // error already set
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const nextDraft = draftFromForm(new FormData(form))

    if (!nextDraft.serviceId || !nextDraft.preferredDate || !nextDraft.preferredTime || !nextDraft.phone) {
      setError('Please complete the required booking fields')
      return
    }

    setError('')
    setLastBooking(null)

    if (!user || !token) {
      saveBookingDraft(nextDraft)
      setDraft(nextDraft)
      setAuthMode('signup')
      setAuthError('')
      setAuthOpen(true)
      return
    }

    if (!user.isEmailVerified && user.role !== 'admin') {
      saveBookingDraft(nextDraft)
      setDraft(nextDraft)
      navigate('/verify-email')
      return
    }

    try {
      await submitBooking(nextDraft, token)
    } catch {
      // error already set
    }
  }

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const password = String(data.get('password') || '')
    const confirm = String(data.get('confirm') || '')

    if (password !== confirm) {
      setAuthError('Passwords do not match')
      return
    }

    setAuthBusy(true)
    setAuthError('')

    try {
      if (draft) saveBookingDraft(draft)
      const { user: nextUser, token: nextToken } = await signup({
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        phone: String(data.get('phone') || draft?.phone || '').trim() || undefined,
        password,
      })
      await continueAfterAuth(nextUser, nextToken)
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Could not create account')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSignin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    setAuthBusy(true)
    setAuthError('')

    try {
      if (draft) saveBookingDraft(draft)
      const { user: nextUser, token: nextToken } = await signin(
        String(data.get('email') || ''),
        String(data.get('password') || ''),
      )
      await continueAfterAuth(nextUser, nextToken)
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Could not sign in')
    } finally {
      setAuthBusy(false)
    }
  }

  return (
    <>
      <form
        ref={formRef}
        id={embedded ? 'new-booking' : undefined}
        className={embedded ? 'dash-form' : 'contact-form'}
        onSubmit={handleSubmit}
      >
        <h2>{embedded ? 'Book a consultation or service' : 'New booking'}</h2>
        <p>
          {embedded
            ? 'Choose a consultation or any other service and a preferred time. TPENG will confirm the appointment by email.'
            : 'Consultation, site assessment, supply and more. Create an account only when you submit.'}
        </p>

        <div className="field">
          <label htmlFor="serviceId">Service</label>
          <select
            id="serviceId"
            name="serviceId"
            required
            defaultValue={draft?.serviceId || ''}
            key={`service-${draft?.serviceId || 'empty'}`}
          >
            <option value="" disabled>
              Select a service
            </option>
            {consultation.length > 0 && (
              <optgroup label="Consultation">
                {consultation.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </optgroup>
            )}
            {others.length > 0 && (
              <optgroup label="Other services">
                {others.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="preferredDate">Preferred Date</label>
            <input
              id="preferredDate"
              name="preferredDate"
              type="date"
              min={today}
              required
              defaultValue={draft?.preferredDate || ''}
            />
          </div>
          <div className="field">
            <label htmlFor="preferredTime">Preferred Time</label>
            <input
              id="preferredTime"
              name="preferredTime"
              type="time"
              required
              defaultValue={draft?.preferredTime || ''}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="companyName">Company (optional)</label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              placeholder="Organisation name"
              defaultValue={draft?.companyName || ''}
            />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+234 ..."
              defaultValue={draft?.phone || user?.phone || ''}
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            placeholder="Tell us briefly what you need"
            defaultValue={draft?.notes || ''}
          />
        </div>

        <button type="submit" className="btn btn-gold" disabled={sending}>
          {sending ? 'Submitting…' : (
            <>Submit Booking <span className="arrow">→</span></>
          )}
        </button>

        {lastBooking && (
          <p className="form-status">
            Booking submitted for {lastBooking.serviceTitle}. Check your email
            {embedded ? ', and find it in the list below.' : (
              <>
                , or view it on your <Link to="/dashboard/bookings">bookings</Link>.
              </>
            )}
          </p>
        )}
        {error && <p className="form-status form-status-error">{error}</p>}
      </form>

      {authOpen && (
        <div className="booking-auth-overlay" role="dialog" aria-modal="true" aria-labelledby="booking-auth-title">
          <div className="booking-auth-card">
            <button
              type="button"
              className="booking-auth-close"
              aria-label="Close"
              onClick={() => setAuthOpen(false)}
            >
              ×
            </button>

            <span className="kicker">Almost done</span>
            <h2 id="booking-auth-title">
              {authMode === 'signup' ? 'Create an account to submit' : 'Sign in to submit'}
            </h2>
            <p>
              Your booking details are saved. Finish with an account so we can confirm the
              appointment and email you updates.
            </p>

            <div className="booking-auth-tabs">
              <button
                type="button"
                className={authMode === 'signup' ? 'active' : ''}
                onClick={() => {
                  setAuthMode('signup')
                  setAuthError('')
                }}
              >
                Sign up
              </button>
              <button
                type="button"
                className={authMode === 'signin' ? 'active' : ''}
                onClick={() => {
                  setAuthMode('signin')
                  setAuthError('')
                }}
              >
                Sign in
              </button>
            </div>

            {authMode === 'signup' ? (
              <form className="dash-form" onSubmit={handleSignup}>
                <div className="field">
                  <label htmlFor="booking-auth-name">Full Name</label>
                  <input id="booking-auth-name" name="name" type="text" required />
                </div>
                <div className="field">
                  <label htmlFor="booking-auth-email">Email Address</label>
                  <input id="booking-auth-email" name="email" type="email" required />
                </div>
                <div className="field">
                  <label htmlFor="booking-auth-phone">Phone Number</label>
                  <input
                    id="booking-auth-phone"
                    name="phone"
                    type="tel"
                    defaultValue={draft?.phone || ''}
                  />
                </div>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="booking-auth-password">Password</label>
                    <input
                      id="booking-auth-password"
                      name="password"
                      type="password"
                      required
                      minLength={8}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="booking-auth-confirm">Confirm Password</label>
                    <input
                      id="booking-auth-confirm"
                      name="confirm"
                      type="password"
                      required
                      minLength={8}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-gold" disabled={authBusy || sending}>
                  {authBusy || sending ? 'Working…' : (
                    <>Create account &amp; submit <span className="arrow">→</span></>
                  )}
                </button>
              </form>
            ) : (
              <form className="dash-form" onSubmit={handleSignin}>
                <div className="field">
                  <label htmlFor="booking-signin-email">Email Address</label>
                  <input id="booking-signin-email" name="email" type="email" required />
                </div>
                <div className="field">
                  <label htmlFor="booking-signin-password">Password</label>
                  <input
                    id="booking-signin-password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                  />
                </div>
                <button type="submit" className="btn btn-gold" disabled={authBusy || sending}>
                  {authBusy || sending ? 'Working…' : (
                    <>Sign in &amp; submit <span className="arrow">→</span></>
                  )}
                </button>
              </form>
            )}

            {authError && <p className="form-status form-status-error">{authError}</p>}
          </div>
        </div>
      )}
    </>
  )
}

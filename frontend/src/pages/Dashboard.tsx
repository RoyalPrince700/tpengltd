import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  CalendarCheck2,
  CheckCircle2,
  CircleDashed,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  Settings,
} from 'lucide-react'
import BookingForm from '../components/BookingForm'
import DashboardShell from '../components/DashboardShell'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, formatBookingDate, type Booking } from '../lib/api'

type Section = 'overview' | 'bookings' | 'settings'

const sections: Section[] = ['overview', 'bookings', 'settings']

export default function Dashboard() {
  const { tab } = useParams()
  const { user, token, setUser } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const section: Section | 'invalid' =
    !tab ? 'overview' : sections.includes(tab as Section) ? (tab as Section) : 'invalid'

  useEffect(() => {
    if (!token) return
    setLoadingBookings(true)
    api<{ success: boolean; bookings: Booking[] }>('/api/bookings/mine', { token })
      .then((result) => setBookings(result.bookings))
      .catch(() => setBookings([]))
      .finally(() => setLoadingBookings(false))
  }, [token])

  useEffect(() => {
    if (section !== 'bookings' || window.location.hash !== '#new-booking') return
    document.getElementById('new-booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [section])

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'pending').length
    const confirmed = bookings.filter((b) => b.status === 'confirmed').length
    const completed = bookings.filter((b) => b.status === 'completed').length
    return { total: bookings.length, pending, confirmed, completed }
  }, [bookings])

  const notices = useMemo(
    () => bookings.filter((booking) => booking.notificationUnread),
    [bookings],
  )
  const recent = bookings.slice(0, 4)

  const markRead = async (ids: string[]) => {
    if (!token || ids.length === 0) return
    await Promise.all(
      ids.map((id) =>
        api(`/api/bookings/${id}/notification`, { method: 'PATCH', token }).catch(() => null),
      ),
    )
    setBookings((prev) =>
      prev.map((booking) =>
        ids.includes(booking._id) ? { ...booking, notificationUnread: false } : booking,
      ),
    )
  }

  if (section === 'invalid') {
    return <Navigate to="/dashboard" replace />
  }

  const titles: Record<Section, { title: string; subtitle: string }> = {
    overview: {
      title: `Welcome back, ${user?.name?.split(' ')[0] || 'there'}`,
      subtitle: 'Your bookings and account at a glance.',
    },
    bookings: {
      title: 'My Bookings',
      subtitle: 'Book a consultation or another service, and track each request.',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Manage your profile and password.',
    },
  }

  const saveProfile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    const data = new FormData(e.currentTarget)
    setSavingProfile(true)
    setProfileMessage('')
    setProfileError('')

    try {
      const result = await api<{ success: boolean; user: typeof user; message?: string }>(
        '/api/auth/profile',
        {
          method: 'PATCH',
          token,
          body: {
            name: String(data.get('name') || '').trim(),
            phone: String(data.get('phone') || '').trim(),
          },
        },
      )
      if (result.user) setUser(result.user)
      setProfileMessage(result.message || 'Profile updated')
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : 'Could not update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    const form = e.currentTarget
    const data = new FormData(form)
    const newPassword = String(data.get('newPassword') || '')
    const confirm = String(data.get('confirm') || '')

    if (newPassword !== confirm) {
      setPasswordError('New passwords do not match')
      return
    }

    setSavingPassword(true)
    setPasswordMessage('')
    setPasswordError('')

    try {
      const result = await api<{ success: boolean; message?: string }>('/api/auth/change-password', {
        method: 'POST',
        token,
        body: {
          currentPassword: String(data.get('currentPassword') || ''),
          newPassword,
        },
      })
      setPasswordMessage(result.message || 'Password updated')
      form.reset()
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : 'Could not change password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <DashboardShell
      variant="client"
      items={[
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, to: '/dashboard', end: true },
        {
          id: 'bookings',
          label: 'Bookings',
          icon: ClipboardList,
          to: '/dashboard/bookings',
          badge: notices.length,
        },
        { id: 'settings', label: 'Settings', icon: Settings, to: '/dashboard/settings' },
      ]}
      title={titles[section].title}
      subtitle={titles[section].subtitle}
      action={
        section === 'bookings' ? undefined : (
          <Link to="/dashboard/bookings#new-booking" className="btn btn-gold">
            New Booking
          </Link>
        )
      }
    >
      {notices.length > 0 && (
        <div className="dash-notices" style={{ marginBottom: 16 }}>
          {notices.map((booking) => (
            <article key={booking._id} className="dash-notice">
              <div>
                <strong>
                  {booking.serviceTitle} · {booking.status}
                </strong>
                <p>
                  {booking.scheduledDate && booking.scheduledTime
                    ? `Confirmed for ${formatBookingDate(booking.scheduledDate)} at ${booking.scheduledTime}.`
                    : 'TPENG updated this booking.'}
                  {section !== 'bookings' && (
                    <>
                      {' '}
                      <Link to="/dashboard/bookings">View booking</Link>
                    </>
                  )}
                </p>
                {booking.adminReply && <p>{booking.adminReply}</p>}
              </div>
              <button type="button" className="btn btn-outline" onClick={() => markRead([booking._id])}>
                Dismiss
              </button>
            </article>
          ))}
        </div>
      )}

      {section === 'overview' && (
        <div className="dash-stack">
          <div className="dash-cards">
            <article className="dash-card">
              <div className="dash-card-icon">
                <CalendarCheck2 size={20} />
              </div>
              <p>Total bookings</p>
              <strong>{stats.total}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-gold">
                <Clock3 size={20} />
              </div>
              <p>Pending</p>
              <strong>{stats.pending}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-green">
                <CheckCircle2 size={20} />
              </div>
              <p>Confirmed</p>
              <strong>{stats.confirmed}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-mist">
                <CircleDashed size={20} />
              </div>
              <p>Completed</p>
              <strong>{stats.completed}</strong>
            </article>
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-head">
                <h2>Recent bookings</h2>
                <Link to="/dashboard/bookings" className="linkish">
                  View all
                </Link>
              </div>

              {loadingBookings ? (
                <p className="dash-muted">Loading bookings…</p>
              ) : recent.length === 0 ? (
                <div className="dash-empty">
                  <p>No bookings yet.</p>
                  <Link to="/dashboard/bookings#new-booking" className="btn btn-gold">
                    Book a service
                  </Link>
                </div>
              ) : (
                <ul className="dash-booking-list">
                  {recent.map((booking) => (
                    <li key={booking._id} className="dash-booking-row">
                      <div>
                        <strong>{booking.serviceTitle}</strong>
                        <p>
                          {booking.scheduledDate && booking.scheduledTime
                            ? `Confirmed ${formatBookingDate(booking.scheduledDate)} · ${booking.scheduledTime}`
                            : `Requested ${formatBookingDate(booking.preferredDate)} · ${booking.preferredTime}`}
                        </p>
                      </div>
                      <span className={`status-pill status-${booking.status}`}>
                        {booking.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-head">
                <h2>Account</h2>
                <Link to="/dashboard/settings" className="linkish">
                  Edit
                </Link>
              </div>
              <div className="dash-account-card">
                <span className="dash-avatar lg">{(user?.name || 'U').slice(0, 1).toUpperCase()}</span>
                <div>
                  <strong>{user?.name}</strong>
                  <p>{user?.email}</p>
                  <p>{user?.phone || 'No phone on file'}</p>
                </div>
              </div>
              <div className="dash-quick-actions">
                <Link to="/dashboard/bookings#new-booking" className="dash-quick">
                  Book consultation
                </Link>
                <Link to="/dashboard/settings" className="dash-quick">
                  Change password
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}

      {section === 'bookings' && (
        <div className="dash-stack">
          <section className="dash-panel">
            <BookingForm
              embedded
              onCreated={(booking) => setBookings((prev) => [booking, ...prev])}
            />
          </section>

          <section className="dash-panel">
            <div className="dash-panel-head">
              <h2>All bookings</h2>
              <span className="dash-muted" style={{ margin: 0 }}>
                {bookings.length} total
              </span>
            </div>

            {loadingBookings ? (
              <p className="dash-muted">Loading bookings…</p>
            ) : bookings.length === 0 ? (
              <p className="dash-muted">No bookings yet. Use the form above to request a consultation or another service.</p>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Requested</th>
                      <th>Confirmed</th>
                      <th>Status</th>
                      <th>Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td data-label="Service">
                          <strong>{booking.serviceTitle}</strong>
                          {booking.companyName && <small>{booking.companyName}</small>}
                        </td>
                        <td data-label="Requested">
                          {formatBookingDate(booking.preferredDate)}
                          <small>{booking.preferredTime}</small>
                        </td>
                        <td data-label="Confirmed">
                          {booking.scheduledDate && booking.scheduledTime ? (
                            <>
                              {formatBookingDate(booking.scheduledDate)}
                              <small>{booking.scheduledTime}</small>
                            </>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td data-label="Status">
                          <span className={`status-pill status-${booking.status}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td data-label="Message">{booking.adminReply || booking.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {section === 'settings' && (
        <div className="dash-settings">
          <form className="dash-panel dash-form" onSubmit={saveProfile}>
            <h2>Profile</h2>
            <p className="dash-muted">Update your display name and phone number.</p>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={user?.email || ''} disabled />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Full Name</label>
                <input id="name" name="name" type="text" defaultValue={user?.name || ''} required />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={user?.phone || ''}
                  placeholder="+234 ..."
                />
              </div>
            </div>

            <button type="submit" className="btn btn-gold" disabled={savingProfile}>
              {savingProfile ? 'Saving…' : 'Save Profile'}
            </button>
            {profileMessage && <p className="form-status">{profileMessage}</p>}
            {profileError && <p className="form-status form-status-error">{profileError}</p>}
          </form>

          <form className="dash-panel dash-form" onSubmit={changePassword}>
            <h2>Password</h2>
            <p className="dash-muted">Choose a new password for your account.</p>

            <div className="field">
              <label htmlFor="currentPassword">Current Password</label>
              <input id="currentPassword" name="currentPassword" type="password" required minLength={8} />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="newPassword">New Password</label>
                <input id="newPassword" name="newPassword" type="password" required minLength={8} />
              </div>
              <div className="field">
                <label htmlFor="confirm">Confirm New Password</label>
                <input id="confirm" name="confirm" type="password" required minLength={8} />
              </div>
            </div>

            <button type="submit" className="btn btn-green" disabled={savingPassword}>
              {savingPassword ? 'Updating…' : 'Update Password'}
            </button>
            {passwordMessage && <p className="form-status">{passwordMessage}</p>}
            {passwordError && <p className="form-status form-status-error">{passwordError}</p>}
          </form>
        </div>
      )}
    </DashboardShell>
  )
}

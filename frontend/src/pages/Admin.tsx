import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { useAuth } from '../context/AuthContext'
import { api, ApiError, formatBookingDate, type AuthUser, type Booking } from '../lib/api'

type Stats = {
  users: number
  bookings: number
  pending: number
  confirmed: number
}

type Section = 'overview' | 'bookings' | 'users'

const sections: Section[] = ['overview', 'bookings', 'users']
const statuses: Booking['status'][] = ['pending', 'confirmed', 'completed', 'cancelled']
const roles: AuthUser['role'][] = ['user', 'admin']

function clientOf(booking: Booking) {
  return typeof booking.user === 'object' && booking.user ? booking.user : null
}

function AdminBookingCard({
  booking,
  token,
  onUpdated,
}: {
  booking: Booking
  token: string
  onUpdated: (booking: Booking) => void
}) {
  const client = clientOf(booking)
  const [status, setStatus] = useState<Booking['status']>(booking.status)
  const [scheduledDate, setScheduledDate] = useState(booking.scheduledDate?.slice(0, 10) || '')
  const [scheduledTime, setScheduledTime] = useState(booking.scheduledTime || '')
  const [adminReply, setAdminReply] = useState('')
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  useEffect(() => {
    setStatus(booking.status)
    setScheduledDate(booking.scheduledDate?.slice(0, 10) || '')
    setScheduledTime(booking.scheduledTime || '')
    setAdminNotes(booking.adminNotes || '')
  }, [booking])

  const save = async () => {
    if (Boolean(scheduledDate) !== Boolean(scheduledTime)) {
      setError('Set both the confirmed date and time, or leave both empty.')
      return
    }

    const nextStatus = status === 'pending' ? 'confirmed' : status
    const acknowledge = nextStatus === 'confirmed'
    setSaving(true)
    setError('')
    setSaved('')

    try {
      const result = await api<{ success: boolean; booking: Booking }>(
        `/api/admin/bookings/${booking._id}`,
        {
          method: 'PATCH',
          token,
          body: {
            status: nextStatus,
            acknowledge,
            scheduledDate,
            scheduledTime,
            adminReply,
            adminNotes,
            notify: true,
          },
        },
      )
      setAdminReply('')
      setSaved(`Email sent to ${client?.email || 'the client'}.`)
      onUpdated(result.booking)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update booking')
    } finally {
      setSaving(false)
    }
  }

  const buttonLabel =
    status === 'pending' || (status === 'confirmed' && !booking.acknowledgedAt)
      ? 'Acknowledge & email client'
      : 'Save & email client'

  return (
    <article className="dash-booking-card">
      <div className="dash-booking-card-head">
        <div>
          <h3>{booking.serviceTitle}</h3>
          <p className="dash-muted" style={{ margin: '4px 0 0' }}>
            {client?.name || 'Client'}
            {client?.email ? ` · ${client.email}` : ''}
            {booking.companyName ? ` · ${booking.companyName}` : ''}
          </p>
        </div>
        <span className={`status-pill status-${booking.status}`}>{booking.status}</span>
      </div>

      <p className="dash-muted">
        Requested {formatBookingDate(booking.preferredDate)} at {booking.preferredTime}
        {booking.phone ? ` · ${booking.phone}` : ''}
      </p>
      {booking.notes && <p className="dash-muted">Client note: {booking.notes}</p>}
      {booking.scheduledDate && booking.scheduledTime && (
        <p className="dash-muted">
          Confirmed slot: {formatBookingDate(booking.scheduledDate)} at {booking.scheduledTime}
        </p>
      )}
      {booking.adminReply && <p className="dash-muted">Last message: {booking.adminReply}</p>}

      <div className="dash-respond">
        <div className="form-row">
          <div className="field">
            <label htmlFor={`status-${booking._id}`}>Status</label>
            <select
              id={`status-${booking._id}`}
              className="dash-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as Booking['status'])}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`notes-${booking._id}`}>Internal note</label>
            <input
              id={`notes-${booking._id}`}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Only visible to admin"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor={`date-${booking._id}`}>Confirmed date</label>
            <input
              id={`date-${booking._id}`}
              type="date"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`time-${booking._id}`}>Confirmed time</label>
            <input
              id={`time-${booking._id}`}
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor={`reply-${booking._id}`}>Message to client</label>
          <textarea
            id={`reply-${booking._id}`}
            rows={3}
            value={adminReply}
            onChange={(e) => setAdminReply(e.target.value)}
            placeholder="This is emailed to the client with the date and time"
          />
        </div>

        <div className="dash-respond-actions">
          <button type="button" className="btn btn-gold" disabled={saving} onClick={save}>
            {saving ? 'Sending…' : buttonLabel}
          </button>
          {saved && <p className="form-status" style={{ margin: 0 }}>{saved}</p>}
        </div>
        {error && <p className="form-status form-status-error">{error}</p>}
      </div>
    </article>
  )
}

export default function Admin() {
  const { tab } = useParams()
  const { token, user: currentUser } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<AuthUser[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingRoleId, setUpdatingRoleId] = useState('')
  const [userQuery, setUserQuery] = useState('')

  const section: Section | 'invalid' =
    !tab ? 'overview' : sections.includes(tab as Section) ? (tab as Section) : 'invalid'

  const load = useCallback(async () => {
    if (!token) return
    setError('')
    setLoading(true)

    try {
      const [statsRes, usersRes, bookingsRes] = await Promise.all([
        api<{ success: boolean; stats: Stats }>('/api/admin/stats', { token }),
        api<{ success: boolean; users: AuthUser[] }>('/api/admin/users', { token }),
        api<{ success: boolean; bookings: Booking[] }>('/api/admin/bookings', { token }),
      ])

      setStats(statsRes.stats)
      setUsers(usersRes.users)
      setBookings(bookingsRes.bookings)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load admin data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings])
  const completed = useMemo(
    () => bookings.filter((booking) => booking.status === 'completed').length,
    [bookings],
  )
  const pendingCount = stats?.pending ?? bookings.filter((booking) => booking.status === 'pending').length

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q),
    )
  }, [users, userQuery])

  if (section === 'invalid') {
    return <Navigate to="/admin" replace />
  }

  const titles: Record<Section, { title: string; subtitle: string }> = {
    overview: {
      title: 'Admin Overview',
      subtitle: 'Monitor users, bookings, and pending requests.',
    },
    bookings: {
      title: 'All Bookings',
      subtitle: 'Acknowledge a booking, set the date and time, and email the client.',
    },
    users: {
      title: 'Users',
      subtitle: 'Search accounts and manage roles.',
    },
  }

  const updateRole = async (id: string, role: AuthUser['role']) => {
    if (!token) return
    setUpdatingRoleId(id)
    setError('')

    try {
      const result = await api<{ success: boolean; user: AuthUser; message?: string }>(
        `/api/admin/users/${id}`,
        { method: 'PATCH', token, body: { role } },
      )
      setUsers((prev) => prev.map((item) => (item.id === id ? result.user : item)))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update user role')
    } finally {
      setUpdatingRoleId('')
    }
  }

  return (
    <DashboardShell
      variant="admin"
      brandHint="Admin Console"
      storageKey="tpeng_admin_sidebar"
      items={[
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, to: '/admin', end: true },
        {
          id: 'bookings',
          label: 'Bookings',
          icon: ClipboardList,
          to: '/admin/bookings',
          badge: pendingCount,
        },
        { id: 'users', label: 'Users', icon: Users, to: '/admin/users' },
      ]}
      title={titles[section].title}
      subtitle={titles[section].subtitle}
      action={
        <button type="button" className="btn btn-outline dash-refresh" onClick={load}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      }
    >
      {error && <p className="form-status form-status-error dash-inline-error">{error}</p>}

      {section === 'overview' && (
        <div className="dash-stack">
          <div className="dash-cards">
            <article className="dash-card">
              <div className="dash-card-icon">
                <Users size={20} />
              </div>
              <p>Users</p>
              <strong>{loading ? '—' : stats?.users ?? 0}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-mist">
                <ClipboardList size={20} />
              </div>
              <p>Bookings</p>
              <strong>{loading ? '—' : stats?.bookings ?? 0}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-gold">
                <Clock3 size={20} />
              </div>
              <p>Pending</p>
              <strong>{loading ? '—' : stats?.pending ?? 0}</strong>
            </article>
            <article className="dash-card">
              <div className="dash-card-icon is-green">
                <CheckCircle2 size={20} />
              </div>
              <p>Confirmed</p>
              <strong>{loading ? '—' : stats?.confirmed ?? 0}</strong>
            </article>
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-head">
                <h2>Latest bookings</h2>
                <Link to="/admin/bookings" className="linkish">
                  Manage all
                </Link>
              </div>

              {loading ? (
                <p className="dash-muted">Loading bookings…</p>
              ) : recentBookings.length === 0 ? (
                <p className="dash-muted">No bookings yet.</p>
              ) : (
                <ul className="dash-booking-list">
                  {recentBookings.map((booking) => {
                    const client = clientOf(booking)
                    return (
                      <li key={booking._id} className="dash-booking-row">
                        <div>
                          <strong>{booking.serviceTitle}</strong>
                          <p>
                            {client?.name || 'Client'} ·{' '}
                            {formatBookingDate(booking.preferredDate)} · {booking.preferredTime}
                          </p>
                        </div>
                        <span className={`status-pill status-${booking.status}`}>
                          {booking.status}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-head">
                <h2>Operations snapshot</h2>
              </div>
              <div className="dash-quick-actions">
                <div className="dash-quick">
                  Completed bookings: <strong>{completed}</strong>
                </div>
                <div className="dash-quick">
                  Registered users: <strong>{stats?.users ?? 0}</strong>
                </div>
                <Link to="/admin/users" className="dash-quick">
                  Review users
                </Link>
                <Link to="/" className="dash-quick">
                  View public website
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}

      {section === 'bookings' && (
        <section className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2>Booking queue</h2>
              <p className="dash-muted" style={{ margin: '6px 0 0' }}>
                New bookings are emailed to info@tpenglimited.com. Set a confirmed date and time,
                then email the client. Replying to the alert email also reaches the client.
              </p>
            </div>
            <span className="dash-muted" style={{ margin: 0 }}>
              {bookings.length} total
            </span>
          </div>

          {loading ? (
            <p className="dash-muted">Loading bookings…</p>
          ) : bookings.length === 0 ? (
            <p className="dash-muted">No bookings yet.</p>
          ) : token ? (
            <div className="dash-booking-cards">
              {bookings.map((booking) => (
                <AdminBookingCard
                  key={booking._id}
                  booking={booking}
                  token={token}
                  onUpdated={(next) => {
                    setBookings((prev) => prev.map((item) => (item._id === next._id ? next : item)))
                    api<{ success: boolean; stats: Stats }>('/api/admin/stats', { token })
                      .then((result) => setStats(result.stats))
                      .catch(() => undefined)
                  }}
                />
              ))}
            </div>
          ) : null}
        </section>
      )}

      {section === 'users' && (
        <section className="dash-panel">
          <div className="dash-panel-head dash-panel-head-stack">
            <div>
              <h2>Registered users</h2>
              <span className="dash-muted" style={{ margin: 0 }}>
                Showing {filteredUsers.length} of {users.length}
              </span>
            </div>

            <label className="dash-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Search by name or email"
                aria-label="Search users by name or email"
              />
            </label>
          </div>

          {loading ? (
            <p className="dash-muted">Loading users…</p>
          ) : filteredUsers.length === 0 ? (
            <p className="dash-muted">
              {users.length === 0 ? 'No users yet.' : 'No users match your search.'}
            </p>
          ) : (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Name">
                        <div className="dash-user-cell">
                          <span className="dash-avatar">
                            {(item.name || 'U').slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{item.name}</strong>
                        </div>
                      </td>
                      <td data-label="Email">{item.email}</td>
                      <td data-label="Phone">{item.phone || '—'}</td>
                      <td data-label="Role">
                        <select
                          className="dash-status-select"
                          value={item.role}
                          disabled={updatingRoleId === item.id || item.id === currentUser?.id}
                          onChange={(e) => updateRole(item.id, e.target.value as AuthUser['role'])}
                          title={
                            item.id === currentUser?.id
                              ? 'You cannot change your own role here'
                              : 'Change user role'
                          }
                        >
                          {roles.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Verified">
                        <span className={`status-pill status-${item.isEmailVerified ? 'confirmed' : 'pending'}`}>
                          {item.isEmailVerified ? 'verified' : 'pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </DashboardShell>
  )
}

import { useEffect, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { companyInfo } from '../data/services'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/booking', label: 'Booking' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, signout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-group">
            {companyInfo.phones.map((p) => (
              <a key={p.href} href={p.href}><Phone size={14} aria-hidden="true" /> {p.display}</a>
            ))}
            <a href={companyInfo.emailHref}><Mail size={14} aria-hidden="true" /> {companyInfo.email}</a>
          </div>
          <span className="topbar-note">Upstream · Midstream · Downstream</span>
        </div>
      </div>

      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <img src="/images/logo.png" alt="Tulolag Petroleum Energy Ltd logo" />
            <span className="brand-name">
              Tulolag Petroleum
              <small>Gas &amp; Energy Ltd</small>
            </span>
          </Link>

          <nav className={`nav-links ${open ? 'open' : ''}`}>
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}

            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setOpen(false)}
              >
                Admin
              </NavLink>
            )}

            {user && user.role !== 'admin' && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={() => setOpen(false)}
              >
                Dashboard
              </NavLink>
            )}

            {user ? (
              <>
                <button
                  type="button"
                  className="btn btn-outline nav-cta"
                  onClick={() => {
                    setOpen(false)
                    signout()
                  }}
                >
                  Sign Out
                </button>
                <Link
                  to={
                    user.role === 'admin'
                      ? '/admin/bookings'
                      : user.isEmailVerified
                        ? '/dashboard/bookings'
                        : '/verify-email'
                  }
                  className="btn btn-gold nav-cta"
                  onClick={() => setOpen(false)}
                >
                  Book Now
                </Link>
              </>
            ) : (
              <>
                <Link to="/signin" className="btn btn-outline nav-cta" onClick={() => setOpen(false)}>
                  Sign In
                </Link>
                <Link to="/booking" className="btn btn-gold nav-cta" onClick={() => setOpen(false)}>
                  Book Now
                </Link>
              </>
            )}
          </nav>

          <button
            className={`nav-toggle ${open ? 'open' : ''}`}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  )
}

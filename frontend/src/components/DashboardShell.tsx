import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export type ShellNavItem = {
  id: string
  label: string
  icon: LucideIcon
  to: string
  end?: boolean
  badge?: number
}

type DashboardShellProps = {
  title: string
  subtitle?: string
  brandLabel?: string
  brandHint?: string
  items: ShellNavItem[]
  children: ReactNode
  action?: ReactNode
  extraNav?: ReactNode
  storageKey?: string
  variant?: 'client' | 'admin'
}

export default function DashboardShell({
  title,
  subtitle,
  brandLabel = 'TPENG',
  brandHint = 'Client Portal',
  items,
  children,
  action,
  extraNav,
  storageKey = 'tpeng_dash_sidebar',
  variant = 'client',
}: DashboardShellProps) {
  const { user, signout } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(storageKey) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(storageKey, collapsed ? '1' : '0')
  }, [collapsed, storageKey])

  useEffect(() => {
    document.documentElement.classList.add('dash-html')
    document.body.classList.add('dash-body')
    return () => {
      document.documentElement.classList.remove('dash-html')
      document.body.classList.remove('dash-body')
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <div
      className={`dash-app dash-${variant} ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
    >
      <button
        type="button"
        className="dash-backdrop"
        aria-label="Close menu"
        onClick={() => setMobileOpen(false)}
      />

      <aside className="dash-sidebar">
        <div className="dash-sidebar-top">
          <Link to="/" className="dash-brand" onClick={() => setMobileOpen(false)}>
            <img src="/images/logo.png" alt="" />
            <span className="dash-brand-text">
              {brandLabel}
              <small>{brandHint}</small>
            </span>
          </Link>

          <button
            type="button"
            className="dash-collapse"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <button
            type="button"
            className="dash-mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="dash-nav">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge ? <span className="dash-nav-badge">{item.badge}</span> : null}
              </NavLink>
            )
          })}
          {extraNav}
        </nav>

        <div className="dash-sidebar-foot">
          <div className="dash-user-chip">
            <span className="dash-avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</span>
            <div className="dash-user-meta">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <button type="button" className="dash-nav-item dash-signout" onClick={signout}>
            <LogOut size={18} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <button
            type="button"
            className="dash-mobile-toggle"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>

          {action && <div className="dash-topbar-action">{action}</div>}
        </header>

        <div className="dash-content">{children}</div>
      </div>
    </div>
  )
}

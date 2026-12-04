import type { AuthUser } from './api'
import { hasBookingDraft } from './bookingDraft'

export function homeForUser(user: AuthUser, fallback = '/dashboard') {
  if (user.role === 'admin') return '/admin'
  if (!user.isEmailVerified) return '/verify-email'
  if (hasBookingDraft()) return '/booking'
  if (fallback === '/booking' || fallback.startsWith('/dashboard') || fallback.startsWith('/admin')) {
    return fallback
  }
  return '/dashboard'
}

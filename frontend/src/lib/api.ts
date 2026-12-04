const API_BASE = import.meta.env.VITE_API_URL || ''

export type AuthUser = {
  id: string
  name: string
  email: string
  phone?: string
  role: 'user' | 'admin'
  isEmailVerified?: boolean
}

export type BookableService = {
  id: string
  title: string
  description: string
}

export type Booking = {
  _id: string
  serviceId: string
  serviceTitle: string
  preferredDate: string
  preferredTime: string
  companyName?: string
  phone: string
  notes?: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  adminNotes?: string
  adminReply?: string
  scheduledDate?: string
  scheduledTime?: string
  acknowledgedAt?: string
  notificationUnread?: boolean
  createdAt: string
  user?: AuthUser | string
}

export function formatBookingDate(value?: string | null) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return value
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

type ApiOptions = {
  method?: string
  body?: unknown
  token?: string | null
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const data = (await res.json().catch(() => null)) as (T & { message?: string }) | null

  if (!res.ok) {
    throw new ApiError(data?.message || 'Request failed', res.status)
  }

  return data as T
}

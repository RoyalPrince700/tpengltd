import nodemailer from 'nodemailer'
import { MailtrapClient } from 'mailtrap'

export type MailFrom = {
  name: string
  email: string
}

export function getMailFrom(): MailFrom {
  return {
    name: process.env.MAIL_FROM_NAME || 'Tulolag Petroleum Energy Ltd',
    email: process.env.MAIL_FROM_EMAIL || 'noreply@tpenglimited.com',
  }
}

export function getAdminNotifyEmail(): string {
  const configured = (process.env.MAIL_NOTIFY_TO || '').trim()
  return configured || 'info@tpenglimited.com'
}

/**
 * Public frontend origin used in email links and CORS.
 * Set CLIENT_URL (or FRONTEND_URL / APP_URL) in .env — never hardcode production hosts.
 */
export function getClientUrl(): string {
  const raw = (
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    process.env.APP_URL ||
    ''
  ).trim()

  if (!raw) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'CLIENT_URL must be set in production so email links do not fall back to localhost',
      )
    }
    console.warn(
      'CLIENT_URL is not set — email links will use http://localhost:5173. Set CLIENT_URL for production.',
    )
    return 'http://localhost:5173'
  }

  return raw.replace(/\/$/, '')
}

export function clientPath(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${getClientUrl()}${normalized}`
}

export function createMailtrapClient(): MailtrapClient | null {
  const token = process.env.MAILTRAP_API_TOKEN
  if (!token) return null
  return new MailtrapClient({ token })
}

export function createMailtrapTransport() {
  const host = process.env.MAILTRAP_HOST || 'sandbox.smtp.mailtrap.io'
  const port = Number(process.env.MAILTRAP_PORT || 2525)
  const user = process.env.MAILTRAP_USER
  const pass = process.env.MAILTRAP_PASS

  if (!user || !pass) {
    console.warn('Mailtrap SMTP credentials missing — emails will be logged only')
    return null
  }

  return nodemailer.createTransport({
    host,
    port,
    auth: { user, pass },
  })
}

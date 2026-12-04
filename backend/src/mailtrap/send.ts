import type { IBooking } from '../models/Booking'
import type { IUser } from '../models/User'
import {
  clientPath,
  createMailtrapClient,
  createMailtrapTransport,
  getAdminNotifyEmail,
  getMailFrom,
} from './config'
import {
  bookingAdminTemplate,
  bookingStatusTemplate,
  bookingUserTemplate,
  confirmEmailTemplate,
  forgotPasswordTemplate,
  welcomeTemplate,
} from './templates'

type SendPayload = {
  to: string
  subject: string
  text: string
  html: string
  replyTo?: { email: string; name?: string }
}

function mailDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function sendMailtrapEmail(payload: SendPayload): Promise<void> {
  const from = getMailFrom()
  const client = createMailtrapClient()

  if (client) {
    await client.send({
      from,
      to: [{ email: payload.to }],
      reply_to: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    })
    return
  }

  const transport = createMailtrapTransport()
  if (!transport) {
    console.info('[mailtrap:dev]', payload.subject, '→', payload.to)
    console.info(payload.text)
    return
  }

  await transport.sendMail({
    from: `"${from.name}" <${from.email}>`,
    to: payload.to,
    replyTo: payload.replyTo
      ? payload.replyTo.name
        ? `"${payload.replyTo.name}" <${payload.replyTo.email}>`
        : payload.replyTo.email
      : undefined,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  })
}

export async function sendWelcomeEmail(user: Pick<IUser, 'name' | 'email'>) {
  const content = welcomeTemplate(user.name, clientPath('/dashboard'))
  await sendMailtrapEmail({ to: user.email, ...content })
}

export async function sendConfirmEmail(
  user: Pick<IUser, 'name' | 'email'>,
  confirmToken: string,
) {
  const confirmUrl = clientPath(`/confirm-email?token=${encodeURIComponent(confirmToken)}`)
  const content = confirmEmailTemplate(user.name, confirmUrl)
  await sendMailtrapEmail({ to: user.email, ...content })
}

export async function sendForgotPasswordEmail(
  user: Pick<IUser, 'name' | 'email'>,
  resetToken: string,
) {
  const resetUrl = clientPath(`/reset-password?token=${encodeURIComponent(resetToken)}`)
  const content = forgotPasswordTemplate(user.name, resetUrl)
  await sendMailtrapEmail({ to: user.email, ...content })
}

export async function sendBookingAdminEmail(
  user: Pick<IUser, 'name' | 'email'>,
  booking: IBooking,
) {
  const notifyTo = getAdminNotifyEmail()

  const content = bookingAdminTemplate({
    clientName: user.name,
    clientEmail: user.email,
    serviceTitle: booking.serviceTitle,
    preferredDate: mailDate(booking.preferredDate),
    preferredTime: booking.preferredTime,
    phone: booking.phone,
    companyName: booking.companyName,
    notes: booking.notes,
    adminUrl: clientPath('/admin/bookings'),
  })

  await sendMailtrapEmail({
    to: notifyTo,
    replyTo: { email: user.email, name: user.name },
    ...content,
  })
}

export async function sendBookingConfirmationEmail(
  user: Pick<IUser, 'name' | 'email'>,
  booking: IBooking,
) {
  const content = bookingUserTemplate({
    name: user.name,
    serviceTitle: booking.serviceTitle,
    preferredDate: mailDate(booking.preferredDate),
    preferredTime: booking.preferredTime,
    status: booking.status,
    dashboardUrl: clientPath('/dashboard/bookings'),
  })
  await sendMailtrapEmail({ to: user.email, ...content })
}

export async function sendBookingStatusEmail(
  user: Pick<IUser, 'name' | 'email'>,
  booking: IBooking,
  message?: string,
) {
  const content = bookingStatusTemplate({
    name: user.name,
    serviceTitle: booking.serviceTitle,
    preferredDate: mailDate(booking.preferredDate),
    preferredTime: booking.preferredTime,
    scheduledDate: booking.scheduledDate ? mailDate(booking.scheduledDate) : undefined,
    scheduledTime: booking.scheduledTime,
    status: booking.status,
    message,
    dashboardUrl: clientPath('/dashboard/bookings'),
  })
  await sendMailtrapEmail({ to: user.email, ...content })
}

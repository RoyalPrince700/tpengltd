const {
  clientPath,
  createMailtrapClient,
  createMailtrapTransport,
  getAdminNotifyEmail,
  getMailFrom,
} = require('./config')
const {
  bookingAdminTemplate,
  bookingStatusTemplate,
  bookingUserTemplate,
  confirmEmailTemplate,
  contactEnquiryTemplate,
  forgotPasswordTemplate,
  welcomeTemplate,
} = require('./templates')

function mailDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

async function sendMailtrapEmail(payload) {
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

async function sendWelcomeEmail(user) {
  const content = welcomeTemplate(user.name, clientPath('/dashboard'))
  await sendMailtrapEmail({ to: user.email, ...content })
}

async function sendConfirmEmail(user, confirmToken) {
  const confirmUrl = clientPath(`/confirm-email?token=${encodeURIComponent(confirmToken)}`)
  const content = confirmEmailTemplate(user.name, confirmUrl)
  await sendMailtrapEmail({ to: user.email, ...content })
}

async function sendForgotPasswordEmail(user, resetToken) {
  const resetUrl = clientPath(`/reset-password?token=${encodeURIComponent(resetToken)}`)
  const content = forgotPasswordTemplate(user.name, resetUrl)
  await sendMailtrapEmail({ to: user.email, ...content })
}

async function sendBookingAdminEmail(user, booking) {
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

async function sendBookingConfirmationEmail(user, booking) {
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

async function sendBookingStatusEmail(user, booking, message) {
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

async function sendContactEnquiryEmail(enquiry) {
  const content = contactEnquiryTemplate(enquiry)
  await sendMailtrapEmail({
    to: getAdminNotifyEmail(),
    replyTo: { email: enquiry.email, name: enquiry.name },
    ...content,
  })
}

module.exports = {
  sendMailtrapEmail,
  sendWelcomeEmail,
  sendConfirmEmail,
  sendForgotPasswordEmail,
  sendBookingAdminEmail,
  sendBookingConfirmationEmail,
  sendBookingStatusEmail,
  sendContactEnquiryEmail,
}

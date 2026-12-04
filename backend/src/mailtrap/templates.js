function layout(title, bodyHtml) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f3f7f5;font-family:Arial,Helvetica,sans-serif;color:#46554e;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f7f5;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e3eae6;border-radius:14px;overflow:hidden;">
          <tr>
            <td style="background:#04291a;padding:22px 28px;">
              <p style="margin:0;font-size:18px;font-weight:700;color:#ffbe2e;">Tulolag Petroleum Energy Ltd</p>
              <p style="margin:6px 0 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c7d8cf;">Gas &amp; Energy</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background:#f3f7f5;font-size:12px;color:#6b7a73;">
              © ${new Date().getFullYear()} Tulolag Petroleum &amp; Gas and Energy Limited
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim()
}

function esc(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function button(label, url) {
  return `
    <p style="margin:28px 0;">
      <a href="${url}" style="display:inline-block;background:#f2a900;color:#04291a;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px;">
        ${label}
      </a>
    </p>
    <p style="margin:0;font-size:12px;color:#6b7a73;word-break:break-all;">
      Or open this link: ${url}
    </p>
  `
}

function welcomeTemplate(name, dashboardUrl) {
  const subject = 'Welcome to Tulolag Petroleum Energy Ltd'
  const text = [
    `Hi ${name},`,
    '',
    'Welcome to Tulolag Petroleum Energy Ltd.',
    'Your email is confirmed and your account is ready.',
    'You can book consultations and our oil & gas services online.',
    '',
    `Open dashboard: ${dashboardUrl}`,
    '',
    '— TPENG',
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">Welcome, ${name}</h1>
        <p style="margin:0 0 12px;line-height:1.6;">
          Your email is confirmed. You can now open your dashboard and book consultations
          or our upstream, midstream and downstream services.
        </p>
        ${button('Open Dashboard', dashboardUrl)}
      `,
    ),
  }
}

function confirmEmailTemplate(name, confirmUrl) {
  const subject = 'Confirm your TPENG email address'
  const text = [
    `Hi ${name},`,
    '',
    'Please confirm your email address to finish setting up your account.',
    '',
    `Confirm email: ${confirmUrl}`,
    '',
    'This link expires in 24 hours.',
    '',
    '— TPENG',
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">Confirm your email</h1>
        <p style="margin:0 0 12px;line-height:1.6;">
          Hi ${name}, please confirm your email address so we can secure your account
          and send booking updates.
        </p>
        ${button('Confirm Email', confirmUrl)}
        <p style="margin:18px 0 0;font-size:13px;color:#6b7a73;">This link expires in 24 hours.</p>
      `,
    ),
  }
}

function forgotPasswordTemplate(name, resetUrl) {
  const subject = 'Reset your TPENG password'
  const text = [
    `Hi ${name},`,
    '',
    'We received a request to reset your password.',
    '',
    `Reset password: ${resetUrl}`,
    '',
    'This link expires in 1 hour. If you did not request this, you can ignore this email.',
    '',
    '— TPENG',
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">Reset your password</h1>
        <p style="margin:0 0 12px;line-height:1.6;">
          Hi ${name}, we received a request to reset your TPENG account password.
        </p>
        ${button('Reset Password', resetUrl)}
        <p style="margin:18px 0 0;font-size:13px;color:#6b7a73;">
          This link expires in 1 hour. If you did not request a reset, ignore this email.
        </p>
      `,
    ),
  }
}

function bookingAdminTemplate(input) {
  const subject = `New booking: ${input.serviceTitle} — ${input.clientName}`
  const text = [
    'New booking received',
    '',
    `Client: ${input.clientName} (${input.clientEmail})`,
    `Service: ${input.serviceTitle}`,
    `Date: ${input.preferredDate} at ${input.preferredTime}`,
    `Phone: ${input.phone}`,
    `Company: ${input.companyName || 'N/A'}`,
    `Notes: ${input.notes || 'None'}`,
    '',
    `Reply to this email to reach the client, or open bookings: ${input.adminUrl}`,
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">New booking</h1>
        <p style="margin:0 0 16px;line-height:1.6;">A client just submitted a service booking. Reply to this email to write back to them, or acknowledge it in the admin bookings tab.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.7;">
          <tr><td style="padding:4px 0;"><strong>Client:</strong> ${esc(input.clientName)} (${esc(input.clientEmail)})</td></tr>
          <tr><td style="padding:4px 0;"><strong>Service:</strong> ${esc(input.serviceTitle)}</td></tr>
          <tr><td style="padding:4px 0;"><strong>Date:</strong> ${esc(input.preferredDate)} at ${esc(input.preferredTime)}</td></tr>
          <tr><td style="padding:4px 0;"><strong>Phone:</strong> ${esc(input.phone)}</td></tr>
          <tr><td style="padding:4px 0;"><strong>Company:</strong> ${esc(input.companyName || 'N/A')}</td></tr>
          <tr><td style="padding:4px 0;"><strong>Notes:</strong> ${esc(input.notes || 'None')}</td></tr>
        </table>
        ${button('Open bookings', input.adminUrl)}
      `,
    ),
  }
}

function bookingUserTemplate(input) {
  const subject = `Booking received: ${input.serviceTitle}`
  const text = [
    `Hi ${input.name},`,
    '',
    'We received your booking request:',
    `Service: ${input.serviceTitle}`,
    `Preferred date: ${input.preferredDate}`,
    `Preferred time: ${input.preferredTime}`,
    `Status: ${input.status}`,
    '',
    'Our team will confirm the appointment and email you.',
    '',
    `View your bookings: ${input.dashboardUrl}`,
    '',
    '— TPENG',
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">Booking received</h1>
        <p style="margin:0 0 12px;line-height:1.6;">Hi ${esc(input.name)}, we received your booking request.</p>
        <ul style="padding-left:18px;line-height:1.8;">
          <li><strong>Service:</strong> ${esc(input.serviceTitle)}</li>
          <li><strong>Preferred date:</strong> ${esc(input.preferredDate)}</li>
          <li><strong>Preferred time:</strong> ${esc(input.preferredTime)}</li>
          <li><strong>Status:</strong> ${esc(input.status)}</li>
        </ul>
        <p style="margin:16px 0 0;line-height:1.6;">Our team will confirm the appointment and email you.</p>
        ${button('View bookings', input.dashboardUrl)}
      `,
    ),
  }
}

function bookingStatusTemplate(input) {
  const confirmed = input.scheduledDate && input.scheduledTime
    ? `${input.scheduledDate} at ${input.scheduledTime}`
    : ''
  const note = input.message?.trim()
    || (input.status === 'confirmed'
      ? confirmed
        ? `Your booking is confirmed for ${confirmed}.`
        : 'Your booking has been acknowledged. We will confirm the final time with you shortly.'
      : input.status === 'cancelled'
        ? 'This booking has been cancelled. Contact us if you would like another time.'
        : input.status === 'completed'
          ? 'This booking is marked completed. Thank you for working with TPENG.'
          : `Your booking is now ${input.status}.`)

  const subject = confirmed
    ? `Booking ${input.status}: ${input.serviceTitle} — ${confirmed}`
    : `Booking ${input.status}: ${input.serviceTitle}`

  const text = [
    `Hi ${input.name},`,
    '',
    `Your booking for ${input.serviceTitle} is now ${input.status}.`,
    `Requested: ${input.preferredDate} at ${input.preferredTime}`,
    confirmed ? `Confirmed appointment: ${confirmed}` : '',
    '',
    note,
    '',
    `View your bookings: ${input.dashboardUrl}`,
    '',
    '— TPENG',
  ].filter((line) => line !== '').join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">Booking update</h1>
        <p style="margin:0 0 12px;line-height:1.6;">
          Hi ${esc(input.name)}, your booking for <strong>${esc(input.serviceTitle)}</strong>
          is now <strong>${esc(input.status)}</strong>.
        </p>
        <ul style="padding-left:18px;line-height:1.8;">
          <li><strong>Requested:</strong> ${esc(input.preferredDate)} at ${esc(input.preferredTime)}</li>
          ${confirmed ? `<li><strong>Confirmed appointment:</strong> ${esc(confirmed)}</li>` : ''}
        </ul>
        <p style="margin:16px 0 0;line-height:1.6;white-space:pre-wrap;">${esc(note)}</p>
        ${button('View bookings', input.dashboardUrl)}
      `,
    ),
  }
}

function contactEnquiryTemplate(input) {
  const subject = `Website Enquiry: ${input.service} — ${input.name}`
  const text = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Service: ${input.service}`,
    '',
    input.message,
  ].join('\n')

  return {
    subject,
    text,
    html: layout(
      subject,
      `
        <h1 style="margin:0 0 12px;font-size:22px;color:#10201a;">New website enquiry</h1>
        <ul style="padding-left:18px;line-height:1.8;">
          <li><strong>Name:</strong> ${esc(input.name)}</li>
          <li><strong>Email:</strong> ${esc(input.email)}</li>
          <li><strong>Phone:</strong> ${esc(input.phone)}</li>
          <li><strong>Service:</strong> ${esc(input.service)}</li>
        </ul>
        <p style="margin:16px 0 0;line-height:1.6;white-space:pre-wrap;">${esc(input.message)}</p>
      `,
    ),
  }
}

module.exports = {
  welcomeTemplate,
  confirmEmailTemplate,
  forgotPasswordTemplate,
  bookingAdminTemplate,
  bookingUserTemplate,
  bookingStatusTemplate,
  contactEnquiryTemplate,
}

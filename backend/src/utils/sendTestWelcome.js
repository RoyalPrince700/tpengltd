require('dotenv').config()

const { sendWelcomeEmail } = require('../mailtrap/send')

async function main() {
  const to = process.argv[2] || 'finetex700@gmail.com'
  console.info('Sending welcome email via Mailtrap to', to)

  await sendWelcomeEmail({
    name: 'Finetex',
    email: to,
  })

  console.info('Welcome email sent successfully')
}

main().catch((error) => {
  console.error('Failed to send welcome email')
  console.error(error)
  process.exit(1)
})

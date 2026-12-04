const { Router } = require('express')
const { sendContactEnquiryEmail } = require('../mailtrap/send')

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clean(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

router.post('/', async (req, res) => {
  try {
    if (clean(req.body?.website, 100)) {
      return res.json({ success: true })
    }

    const name = clean(req.body?.name, 100)
    const email = clean(req.body?.email, 254)
    const phone = clean(req.body?.phone, 50) || 'Not provided'
    const service = clean(req.body?.service, 150) || 'General Enquiry'
    const message = clean(req.body?.message, 5000)

    if (!name || !emailPattern.test(email) || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid name, email, and message',
      })
    }

    await sendContactEnquiryEmail({ name, email, phone, service, message })
    return res.json({ success: true })
  } catch (error) {
    console.error('Contact form error', error)
    return res.status(500).json({
      success: false,
      message: 'Email could not be sent',
    })
  }
})

module.exports = router

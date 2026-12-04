const { Router } = require('express')
const { Booking } = require('../models/Booking')
const { User } = require('../models/User')
const { bookableServices, isBookableServiceId } = require('../data/services')
const { requireAuth, requireVerifiedEmail } = require('../middleware/auth')
const {
  sendBookingAdminEmail,
  sendBookingConfirmationEmail,
} = require('../mailtrap/send')

const router = Router()

router.get('/services', (_req, res) => {
  return res.json({ success: true, services: bookableServices })
})

router.post('/', requireAuth, requireVerifiedEmail, async (req, res) => {
  try {
    const serviceId = String(req.body.serviceId || '').trim()
    const preferredDate = String(req.body.preferredDate || '').trim()
    const preferredTime = String(req.body.preferredTime || '').trim()
    const companyName = String(req.body.companyName || '').trim()
    const phone = String(req.body.phone || '').trim()
    const notes = String(req.body.notes || '').trim()

    if (!isBookableServiceId(serviceId)) {
      return res.status(400).json({ success: false, message: 'Invalid service selected' })
    }

    if (!preferredDate || !preferredTime || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Preferred date, time, and phone are required',
      })
    }

    const date = new Date(preferredDate)
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid preferred date' })
    }

    const service = bookableServices.find((item) => item.id === serviceId)
    if (!service) {
      return res.status(400).json({ success: false, message: 'Invalid service selected' })
    }

    const booking = await Booking.create({
      user: req.user.id,
      serviceId,
      serviceTitle: service.title,
      preferredDate: date,
      preferredTime,
      companyName: companyName || undefined,
      phone,
      notes: notes || undefined,
      status: 'pending',
    })

    const user = await User.findById(req.user.id)
    if (user) {
      sendBookingConfirmationEmail(user, booking).catch((error) =>
        console.error('Booking confirmation email failed', error),
      )
      sendBookingAdminEmail(user, booking).catch((error) =>
        console.error('Booking admin email failed', error),
      )
    }

    return res.status(201).json({ success: true, booking })
  } catch (error) {
    console.error('Create booking error', error)
    return res.status(500).json({ success: false, message: 'Could not create booking' })
  }
})

router.patch('/:id/notification', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' })
    }

    booking.notificationUnread = false
    await booking.save()
    return res.json({ success: true, booking })
  } catch (error) {
    console.error('Mark booking notification read error', error)
    return res.status(500).json({ success: false, message: 'Could not update notification' })
  }
})

router.get('/mine', requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({ createdAt: -1 })
    return res.json({ success: true, bookings })
  } catch (error) {
    console.error('List my bookings error', error)
    return res.status(500).json({ success: false, message: 'Could not load bookings' })
  }
})

module.exports = router

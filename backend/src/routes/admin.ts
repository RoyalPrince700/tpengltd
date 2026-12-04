import { Router, Response } from 'express'
import { Booking, type BookingStatus } from '../models/Booking'
import { User } from '../models/User'
import { requireAuth, requireAdmin, type AuthRequest } from '../middleware/auth'
import { sendBookingStatusEmail } from '../mailtrap/send'

const router = Router()
const allowedStatuses: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled']

router.use(requireAuth, requireAdmin)

router.get('/stats', async (_req: AuthRequest, res: Response) => {
  try {
    const [users, bookings, pending, confirmed] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
    ])

    return res.json({
      success: true,
      stats: { users, bookings, pending, confirmed },
    })
  } catch (error) {
    console.error('Admin stats error', error)
    return res.status(500).json({ success: false, message: 'Could not load stats' })
  }
})

function serializeUser(user: {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  isEmailVerified?: boolean
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    isEmailVerified: Boolean(user.isEmailVerified),
  }
}

router.get('/users', async (_req: AuthRequest, res: Response) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    return res.json({
      success: true,
      users: users.map((user) => serializeUser(user)),
    })
  } catch (error) {
    console.error('Admin users error', error)
    return res.status(500).json({ success: false, message: 'Could not load users' })
  }
})

router.patch('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const role = String(req.body.role || '').trim()
    if (role !== 'user' && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Role must be user or admin' })
    }

    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    if (user.id === req.user!.id && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own admin role',
      })
    }

    user.role = role
    await user.save()

    return res.json({
      success: true,
      user: serializeUser(user),
      message: `Role updated to ${role}`,
    })
  } catch (error) {
    console.error('Admin update user error', error)
    return res.status(500).json({ success: false, message: 'Could not update user role' })
  }
})

router.get('/bookings', async (_req: AuthRequest, res: Response) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
    return res.json({ success: true, bookings })
  } catch (error) {
    console.error('Admin bookings error', error)
    return res.status(500).json({ success: false, message: 'Could not load bookings' })
  }
})

function parseSlotDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

router.patch('/bookings/:id', async (req: AuthRequest, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' })
    }

    const previousStatus = booking.status
    let reply = ''

    if (req.body.status !== undefined && String(req.body.status).trim()) {
      const status = String(req.body.status).trim() as BookingStatus
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid booking status' })
      }
      booking.status = status
    }

    if (req.body.acknowledge === true) {
      if (booking.status === 'pending') booking.status = 'confirmed'
      if (!booking.acknowledgedAt) booking.acknowledgedAt = new Date()
    }

    if (req.body.adminNotes !== undefined) {
      const notes = String(req.body.adminNotes || '').trim()
      booking.set('adminNotes', notes || undefined)
    }

    if (req.body.adminReply !== undefined) {
      reply = String(req.body.adminReply || '').trim()
      if (reply.length > 2000) {
        return res.status(400).json({ success: false, message: 'Reply must be 2000 characters or fewer' })
      }
      if (reply) booking.adminReply = reply
    }

    if (req.body.scheduledDate !== undefined || req.body.scheduledTime !== undefined) {
      const dateRaw = String(req.body.scheduledDate ?? '').trim()
      const timeRaw = String(req.body.scheduledTime ?? '').trim()

      if (Boolean(dateRaw) !== Boolean(timeRaw)) {
        return res.status(400).json({
          success: false,
          message: 'Set both the confirmed date and time, or leave both empty',
        })
      }

      if (timeRaw && !/^([01]\d|2[0-3]):[0-5]\d$/.test(timeRaw)) {
        return res.status(400).json({ success: false, message: 'Invalid confirmed time' })
      }

      if (!dateRaw) {
        booking.set('scheduledDate', undefined)
        booking.set('scheduledTime', undefined)
      } else {
        const date = parseSlotDate(dateRaw)
        if (!date) {
          return res.status(400).json({ success: false, message: 'Invalid confirmed date' })
        }
        booking.scheduledDate = date
        booking.scheduledTime = timeRaw
      }
    }

    const notify = req.body.notify === true || booking.status !== previousStatus
    if (notify) booking.notificationUnread = true

    if ((booking.status === 'confirmed' || req.body.acknowledge === true) && !booking.acknowledgedAt) {
      booking.acknowledgedAt = new Date()
    }

    await booking.save()

    if (notify) {
      const user = await User.findById(booking.user)
      if (user) {
        sendBookingStatusEmail(user, booking, reply || undefined).catch((error) =>
          console.error('Booking status email failed', error),
        )
      }
    }

    const populated = await Booking.findById(booking.id).populate('user', 'name email phone')
    return res.json({ success: true, booking: populated, notified: notify })
  } catch (error) {
    console.error('Admin update booking error', error)
    return res.status(500).json({ success: false, message: 'Could not update booking' })
  }
})

export default router

const mongoose = require('mongoose')
const { bookableServices } = require('../data/services')

const serviceIds = bookableServices.map((service) => service.id)

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: String, required: true, enum: serviceIds },
    serviceTitle: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, required: true, trim: true },
    companyName: { type: String, trim: true, maxlength: 150 },
    phone: { type: String, required: true, trim: true, maxlength: 50 },
    notes: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    adminNotes: { type: String, trim: true, maxlength: 2000 },
    adminReply: { type: String, trim: true, maxlength: 2000 },
    scheduledDate: { type: Date },
    scheduledTime: { type: String, trim: true, maxlength: 8 },
    acknowledgedAt: { type: Date },
    notificationUnread: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const Booking = mongoose.model('Booking', bookingSchema)

module.exports = { Booking }

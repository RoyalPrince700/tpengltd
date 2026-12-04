import mongoose, { Document, Schema, Types } from 'mongoose'
import { bookableServices, type BookableServiceId } from '../data/services'

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface IBooking extends Document {
  user: Types.ObjectId
  serviceId: BookableServiceId
  serviceTitle: string
  preferredDate: Date
  preferredTime: string
  companyName?: string
  phone: string
  notes?: string
  status: BookingStatus
  adminNotes?: string
  adminReply?: string
  scheduledDate?: Date
  scheduledTime?: string
  acknowledgedAt?: Date
  notificationUnread: boolean
  createdAt: Date
  updatedAt: Date
}

const serviceIds = bookableServices.map((s) => s.id)

const bookingSchema = new Schema<IBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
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

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema)

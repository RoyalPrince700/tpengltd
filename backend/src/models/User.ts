import crypto from 'crypto'
import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export type UserRole = 'user' | 'admin'

export interface IUser extends Document {
  name: string
  email: string
  phone?: string
  password: string
  role: UserRole
  isEmailVerified: boolean
  emailConfirmToken?: string
  emailConfirmExpires?: Date
  passwordResetToken?: string
  passwordResetExpires?: Date
  createdAt: Date
  updatedAt: Date
  comparePassword(candidate: string): Promise<boolean>
  createEmailConfirmToken(): string
  createPasswordResetToken(): string
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: { type: String, trim: true, maxlength: 50 },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isEmailVerified: { type: Boolean, default: false },
    emailConfirmToken: { type: String, select: false },
    emailConfirmExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true },
)

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = function comparePassword(candidate: string) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.createEmailConfirmToken = function createEmailConfirmToken() {
  const token = crypto.randomBytes(32).toString('hex')
  this.emailConfirmToken = crypto.createHash('sha256').update(token).digest('hex')
  this.emailConfirmExpires = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return token
}

userSchema.methods.createPasswordResetToken = function createPasswordResetToken() {
  const token = crypto.randomBytes(32).toString('hex')
  this.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex')
  this.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000)
  return token
}

export const User = mongoose.model<IUser>('User', userSchema)

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

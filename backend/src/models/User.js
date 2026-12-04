const crypto = require('crypto')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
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

userSchema.methods.comparePassword = function comparePassword(candidate) {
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

const User = mongoose.model('User', userSchema)

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

module.exports = { User, hashToken }

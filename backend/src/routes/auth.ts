import { Router, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User, hashToken } from '../models/User'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import {
  sendConfirmEmail,
  sendForgotPasswordEmail,
  sendWelcomeEmail,
} from '../mailtrap/send'

const router = Router()

function signToken(user: { id: string; role: 'user' | 'admin' }) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is not configured')

  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn']
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn })
}

function publicUser(user: {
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

router.post('/signup', async (req, res: Response) => {
  try {
    const name = String(req.body.name || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const phone = String(req.body.phone || '').trim()
    const password = String(req.body.password || '')

    if (!name || !email || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and a password of at least 8 characters are required',
      })
    }

    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email is already registered' })
    }

    const user = new User({ name, email, phone, password, role: 'user', isEmailVerified: false })
    const confirmToken = user.createEmailConfirmToken()
    await user.save()

    const token = signToken({ id: user.id, role: user.role })

    // Welcome mail is sent only after the user confirms their email.
    sendConfirmEmail(user, confirmToken).catch((error) =>
      console.error('Confirm email failed', error),
    )

    return res.status(201).json({
      success: true,
      token,
      user: publicUser(user),
      message: 'Account created. Check your inbox to confirm your email.',
    })
  } catch (error) {
    console.error('Signup error', error)
    return res.status(500).json({ success: false, message: 'Could not create account' })
  }
})

router.post('/signin', async (req, res: Response) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' })
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const token = signToken({ id: user.id, role: user.role })
    return res.json({
      success: true,
      token,
      user: publicUser(user),
    })
  } catch (error) {
    console.error('Signin error', error)
    return res.status(500).json({ success: false, message: 'Could not sign in' })
  }
})

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }
    return res.json({ success: true, user: publicUser(user) })
  } catch (error) {
    console.error('Me error', error)
    return res.status(500).json({ success: false, message: 'Could not load profile' })
  }
})

router.post('/confirm-email', async (req, res: Response) => {
  try {
    const token = String(req.body.token || '').trim()
    if (!token) {
      return res.status(400).json({ success: false, message: 'Confirm token is required' })
    }

    const hashed = hashToken(token)
    const user = await User.findOne({
      emailConfirmToken: hashed,
      emailConfirmExpires: { $gt: new Date() },
    }).select('+emailConfirmToken +emailConfirmExpires')

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired confirmation link',
      })
    }

    const alreadyVerified = user.isEmailVerified

    user.isEmailVerified = true
    user.set('emailConfirmToken', undefined)
    user.set('emailConfirmExpires', undefined)
    await user.save()

    // Only send welcome once (first successful confirmation)
    if (!alreadyVerified) {
      sendWelcomeEmail(user).catch((error) => console.error('Welcome email failed', error))
    }

    return res.json({
      success: true,
      user: publicUser(user),
      message: 'Email confirmed successfully. You can continue to your dashboard.',
    })
  } catch (error) {
    console.error('Confirm email error', error)
    return res.status(500).json({ success: false, message: 'Could not confirm email' })
  }
})

router.post('/resend-confirm', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id).select(
      '+emailConfirmToken +emailConfirmExpires',
    )
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    if (user.isEmailVerified) {
      return res.json({ success: true, message: 'Email is already confirmed' })
    }

    const confirmToken = user.createEmailConfirmToken()
    await user.save()
    await sendConfirmEmail(user, confirmToken)

    return res.json({ success: true, message: 'Confirmation email sent' })
  } catch (error) {
    console.error('Resend confirm error', error)
    return res.status(500).json({ success: false, message: 'Could not resend confirmation email' })
  }
})

router.patch('/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const name = String(req.body.name || '').trim()
    const phone = String(req.body.phone || '').trim()

    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' })
    }

    user.name = name
    user.phone = phone || undefined
    await user.save()

    return res.json({
      success: true,
      user: publicUser(user),
      message: 'Profile updated',
    })
  } catch (error) {
    console.error('Update profile error', error)
    return res.status(500).json({ success: false, message: 'Could not update profile' })
  }
})

router.post('/change-password', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const currentPassword = String(req.body.currentPassword || '')
    const newPassword = String(req.body.newPassword || '')

    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Current password and a new password of at least 8 characters are required',
      })
    }

    const user = await User.findById(req.user!.id).select('+password')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' })
    }

    user.password = newPassword
    await user.save()

    return res.json({ success: true, message: 'Password updated successfully' })
  } catch (error) {
    console.error('Change password error', error)
    return res.status(500).json({ success: false, message: 'Could not change password' })
  }
})

router.post('/forgot-password', async (req, res: Response) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' })
    }

    const user = await User.findOne({ email }).select('+passwordResetToken +passwordResetExpires')

    // Always return success to avoid email enumeration
    if (!user) {
      return res.json({
        success: true,
        message: 'If that email exists, a reset link has been sent.',
      })
    }

    const resetToken = user.createPasswordResetToken()
    await user.save()
    await sendForgotPasswordEmail(user, resetToken)

    return res.json({
      success: true,
      message: 'If that email exists, a reset link has been sent.',
    })
  } catch (error) {
    console.error('Forgot password error', error)
    return res.status(500).json({ success: false, message: 'Could not process password reset' })
  }
})

router.post('/reset-password', async (req, res: Response) => {
  try {
    const token = String(req.body.token || '').trim()
    const password = String(req.body.password || '')

    if (!token || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Valid reset token and a password of at least 8 characters are required',
      })
    }

    const user = await User.findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    }).select('+password +passwordResetToken +passwordResetExpires')

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset link',
      })
    }

    user.password = password
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save()

    return res.json({
      success: true,
      message: 'Password updated. You can now sign in.',
    })
  } catch (error) {
    console.error('Reset password error', error)
    return res.status(500).json({ success: false, message: 'Could not reset password' })
  }
})

export default router

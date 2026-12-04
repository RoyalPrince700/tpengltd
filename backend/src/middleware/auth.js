const jwt = require('jsonwebtoken')
const { User } = require('../models/User')

function getToken(req) {
  const header = req.headers.authorization
  if (header && header.startsWith('Bearer ')) return header.slice(7)
  return null
}

function requireAuth(req, res, next) {
  const token = getToken(req)
  const secret = process.env.JWT_SECRET

  if (!token || !secret) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, secret)
    req.user = payload
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' })
  }
  next()
}

async function requireVerifiedEmail(req, res, next) {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  const user = await User.findById(req.user.id).select('role isEmailVerified')
  if (!user) {
    return res.status(401).json({ success: false, message: 'User no longer exists' })
  }

  if (user.role !== 'admin' && !user.isEmailVerified) {
    return res.status(403).json({
      success: false,
      code: 'EMAIL_NOT_VERIFIED',
      message: 'Please confirm your email before continuing',
    })
  }

  next()
}

async function attachFreshUser(req, res, next) {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  const user = await User.findById(req.user.id).select('_id role email name')
  if (!user) {
    return res.status(401).json({ success: false, message: 'User no longer exists' })
  }

  req.user = { id: user.id, role: user.role }
  next()
}

module.exports = {
  requireAuth,
  requireAdmin,
  requireVerifiedEmail,
  attachFreshUser,
}

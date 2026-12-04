import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { User, type UserRole } from '../models/User'

export interface AuthPayload {
  id: string
  role: UserRole
}

export interface AuthRequest extends Request {
  user?: AuthPayload
}

function getToken(req: Request): string | null {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7)
  return null
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = getToken(req)
  const secret = process.env.JWT_SECRET

  if (!token || !secret) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, secret) as AuthPayload
    req.user = payload
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' })
  }
  next()
}

export async function requireVerifiedEmail(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user?.id) {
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

export async function attachFreshUser(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user?.id) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }

  const user = await User.findById(req.user.id).select('_id role email name')
  if (!user) {
    return res.status(401).json({ success: false, message: 'User no longer exists' })
  }

  req.user = { id: user.id, role: user.role }
  next()
}

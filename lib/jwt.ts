import { createHmac } from 'crypto'
import jwt from 'jsonwebtoken'

// Kept free of next/headers and the database so proxy.ts can import it too

export const AUTH_COOKIE = 'sml_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export type Role = 'admin' | 'user'
export interface SessionPayload {
  sub: string // user id
  role: Role
  name: string
  email: string
}

// Signing key for login sessions. Prefer JWT_SECRET; if it isn't set, derive one from the
// private admin/email passwords in the env (never from anything in this public code).
function secret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  const privateValues = [process.env.ADMIN_PASSWORD, process.env.EMAIL_PASS].filter(Boolean).join('|')
  if (privateValues) return createHmac('sha256', 'sml-session-key').update(privateValues).digest('hex')
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Set JWT_SECRET (or ADMIN_PASSWORD) in the environment')
  }
  return 'dev-only-secret-change-me'
}

export function signSession(payload: SessionPayload) {
  return jwt.sign(payload, secret(), { expiresIn: SESSION_MAX_AGE })
}

export function verifySession(token: string | undefined): SessionPayload | null {
  if (!token) return null
  try {
    const decoded = jwt.verify(token, secret()) as SessionPayload
    return decoded.sub && (decoded.role === 'admin' || decoded.role === 'user') ? decoded : null
  } catch {
    return null
  }
}

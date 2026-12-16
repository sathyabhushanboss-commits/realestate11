import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { createHash, timingSafeEqual } from 'crypto'
import { AUTH_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type Role, type SessionPayload } from './jwt'

export type { Role, SessionPayload }

export async function startSession(user: { id: string; role: Role; name: string; email: string }) {
  const token = signSession({ sub: user.id, role: user.role, name: user.name, email: user.email })
  const cookieStore = await cookies()
  cookieStore.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export async function endSession() {
  const cookieStore = await cookies()
  cookieStore.delete(AUTH_COOKIE)
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  return verifySession(cookieStore.get(AUTH_COOKIE)?.value)
}

// ---------- For pages (redirect on failure) ----------

export async function requirePageSession(role?: Role) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (role === 'admin' && session.role !== 'admin') redirect('/login')
  return session
}

// ---------- For API routes (JSON error on failure) ----------

type Guard = { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }

export async function requireApiSession(role?: Role): Promise<Guard> {
  const session = await getSession()
  if (!session) {
    return { error: NextResponse.json({ error: 'Please log in' }, { status: 401 }) }
  }
  if (role === 'admin' && session.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Admins only' }, { status: 403 }) }
  }
  return { session }
}

// ---------- Fixed admin login ----------
// The main admin signs in with a fixed email and password (ADMIN_EMAIL / ADMIN_PASSWORD env vars)
// and is the only account: there are no customer logins. It never touches the database.
// The password lives only in the env, never in this (public) code.
const DEFAULT_ADMIN_EMAIL = 'hello@srimeghalakshmigroup.in'
export const FIXED_ADMIN_ID = 'admin'

// Values pasted into a hosting dashboard often pick up spaces or surrounding quotes
function cleanEnv(value: string | undefined) {
  return (value ?? '').trim().replace(/^(["'])(.*)\1$/, '$2').trim()
}

export function isAdminPasswordSet() {
  return cleanEnv(process.env.ADMIN_PASSWORD) !== ''
}

export function isFixedAdminEmail(email: string) {
  const adminEmail = (cleanEnv(process.env.ADMIN_EMAIL) || DEFAULT_ADMIN_EMAIL).toLowerCase()
  return email.trim().toLowerCase() === adminEmail
}

export async function isFixedAdminLogin(email: string, password: string) {
  const adminPassword = cleanEnv(process.env.ADMIN_PASSWORD)
  if (!adminPassword || !isFixedAdminEmail(email)) return false
  // Compare digests so the check takes the same time whatever was typed
  const a = createHash('sha256').update(password.trim()).digest()
  const b = createHash('sha256').update(adminPassword).digest()
  return timingSafeEqual(a, b)
}

export async function startFixedAdminSession(email: string) {
  await startSession({ id: FIXED_ADMIN_ID, role: 'admin', name: 'Administrator', email: email.trim().toLowerCase() })
}

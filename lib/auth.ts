import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { createHash, randomUUID, timingSafeEqual } from 'crypto'
import bcrypt from 'bcryptjs'
import { db } from './db'
import { AUTH_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type Role, type SessionPayload } from './jwt'

export type { Role, SessionPayload }

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export interface UserRecord {
  id: string
  name: string
  email: string
  phone: string
  role: Role
  password_hash: string
  created_at: Date
}

export async function findUserByEmail(email: string) {
  const sql = await db()
  const rows = await sql`SELECT * FROM users WHERE email = ${email.toLowerCase()}`
  return rows[0] as UserRecord | undefined
}

export async function findUserById(id: string) {
  const sql = await db()
  const rows = await sql`SELECT * FROM users WHERE id = ${id}`
  return rows[0] as UserRecord | undefined
}

export async function createUser(data: { name: string; email: string; phone?: string; password: string; role: Role }) {
  const sql = await db()
  const passwordHash = await hashPassword(data.password)
  const rows = await sql`
    INSERT INTO users (id, name, email, phone, password_hash, role)
    VALUES (${randomUUID()}, ${data.name}, ${data.email.toLowerCase()}, ${data.phone ?? ''}, ${passwordHash}, ${data.role})
    RETURNING *`
  return rows[0] as UserRecord
}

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
  if (role === 'admin' && session.role !== 'admin') redirect('/account')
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
// that never touch the database, so admin sign-in works even where there is no database (e.g. Vercel).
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

// Session for the fixed admin. If a database is available, link it to a matching admin row
// so account pages work locally; if not, sign in anyway.
export async function startFixedAdminSession(email: string, password: string) {
  let id = FIXED_ADMIN_ID
  try {
    const existing = await findUserByEmail(email)
    if (existing) {
      id = existing.id
      if (existing.role !== 'admin') {
        const sql = await db()
        await sql`UPDATE users SET role = 'admin', updated_at = now() WHERE id = ${existing.id}`
      }
    } else {
      id = (await createUser({ name: 'Administrator', email, password, role: 'admin' })).id
    }
  } catch (error) {
    console.warn('Admin signed in without a database:', (error as Error).message)
  }
  await startSession({ id, role: 'admin', name: 'Administrator', email: email.trim().toLowerCase() })
}

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { findUserByEmail, isAdminPasswordSet, isFixedAdminEmail, isFixedAdminLogin, startFixedAdminSession, startSession, verifyPassword } from '@/lib/auth'

const schema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string(),
})

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }
  const { email, password } = parsed.data

  try {
    // The fixed admin login is checked first and needs no database
    if (isFixedAdminEmail(email)) {
      if (!isAdminPasswordSet()) {
        console.error('ADMIN_PASSWORD is not set in the environment')
        return NextResponse.json({ error: 'Admin password is not set on the server (ADMIN_PASSWORD).' }, { status: 503 })
      }
      if (!(await isFixedAdminLogin(email, password))) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
      }
      await startFixedAdminSession(email, password)
      return NextResponse.json({ ok: true, role: 'admin' })
    }

    const user = await findUserByEmail(email)
    // Same message either way so attackers can't probe which emails exist
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    await startSession(user)
    return NextResponse.json({ ok: true, role: user.role })
  } catch (error) {
    console.error('Login failed:', error)
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable. Please try again.' }, { status: 500 })
  }
}

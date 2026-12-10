// app/api/send-lead/route.ts
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { sendLeadEmail } from '@/lib/mailer'

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(5).max(20),
  email: z.string().trim().max(120),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 })
  }

  try {
    await sendLeadEmail(parsed.data)
  } catch (error) {
    // The visitor still continues to WhatsApp, so don't show them an error
    console.error('Lead email failed:', error)
  }
  return NextResponse.json({ success: true, message: 'Lead received' })
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'

// Only follow same-site relative paths after login (prevents open redirects)
function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null
}

type Mode = 'login' | 'register' | 'reset'

const COPY: Record<Mode, { eyebrow: string; title: string; subtitle: string }> = {
  login: { eyebrow: 'Welcome back', title: 'Sign in', subtitle: 'Sign in to your account or the admin panel.' },
  register: { eyebrow: 'Create account', title: 'Join us', subtitle: 'Save properties and track your enquiries and site visits.' },
  reset: {
    eyebrow: 'Account recovery',
    title: 'Forgot password?',
    subtitle: 'Message us from the mobile number or email on your account and our team will set a new password for you.',
  },
}

const SUPPORT_EMAIL = 'hello@srimeghalakshmigroup.in'
const SUPPORT_WHATSAPP = '919741021116'

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, data }
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : ''

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const copy = COPY[mode]

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const finish = (role: string) => {
    const home = role === 'admin' ? '/admin/dashboard' : '/account'
    // A user can't follow a "next" link into the admin area
    const target = next && (role === 'admin' || !next.startsWith('/admin')) ? next : home
    router.replace(target)
    router.refresh()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { ok, data } =
        mode === 'register'
          ? await postJson('/api/auth/register', form)
          : await postJson('/api/auth/login', { email: form.email, password: form.password })
      if (!ok) {
        setError(data.error || 'Something went wrong')
        return
      }
      finish(data.role)
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitLabel = loading ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'

  return (
    <main className="min-h-[calc(100vh-84px)] font-sans grid lg:grid-cols-2">
      {/* BRAND PANEL */}
      <div className="hidden lg:flex relative bg-ink text-white flex-col justify-between p-14 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-ruby/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[420px] h-[420px] rounded-full bg-gold/10 blur-3xl" />
        <div className="relative">
          <p className="eyebrow eyebrow-light">Sri Megha Lakshmi Group</p>
          <h1 className="mt-6 font-display text-6xl leading-[1.02]">
            Your property journey,
            <br />
            <em className="text-gold-soft">in one place.</em>
          </h1>
          <p className="mt-6 text-white/65 max-w-md leading-relaxed">
            Save the homes you love, track your enquiries and site visits, and hear from our team first.
          </p>
        </div>
        <div className="relative w-28 h-28 rounded-3xl overflow-hidden bg-white">
          <Image src="/logo.jpeg" alt="" fill sizes="112px" className="object-cover" />
        </div>
      </div>

      {/* FORM */}
      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 className="heading-lg mt-4">{copy.title}</h2>
          <p className="mt-3 text-bronze/65">{copy.subtitle}</p>

          {mode === 'reset' ? (
            <div className="mt-8 space-y-3">
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Hi, I forgot my password for the Sri Megha Lakshmi website. Please help me reset it.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full"
              >
                Message us on WhatsApp
              </a>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Password reset request')}`}
                className="btn btn-outline w-full"
              >
                Email {SUPPORT_EMAIL}
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="field-label" htmlFor="name">Full name</label>
                    <input id="name" className="field" required autoComplete="name" value={form.name} onChange={set('name')} />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="phone">Mobile number</label>
                    <input id="phone" type="tel" className="field" required autoComplete="tel" placeholder="10-digit number" value={form.phone} onChange={set('phone')} />
                  </div>
                </>
              )}
              <div>
                <label className="field-label" htmlFor="email">Email</label>
                <input id="email" type="email" className="field" required autoComplete="email" value={form.email} onChange={set('email')} />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="field-label" htmlFor="password">Password</label>
                  {mode === 'login' && (
                    <Link href={`/forgot-password${nextQuery}`} className="text-xs font-semibold text-ruby hover:underline mb-1.5">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  className="field"
                  required
                  minLength={mode === 'login' ? undefined : 8}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'login' ? '' : 'At least 8 characters'}
                  value={form.password}
                  onChange={set('password')}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-ruby bg-ruby/5 border border-ruby/20 rounded-xl px-4 py-3">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn btn-primary w-full disabled:opacity-60">
                {submitLabel}
              </button>
            </form>
          )}

          <p className="mt-8 text-sm text-bronze/70 text-center">
            {mode === 'login' ? "Don't have an account? " : mode === 'register' ? 'Already registered? ' : 'Remembered it? '}
            <Link
              href={`/${mode === 'login' ? 'register' : 'login'}${nextQuery}`}
              className="text-ruby font-semibold hover:underline"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </Link>
          </p>
          {mode === 'register' && (
            <p className="mt-4 text-xs text-bronze/55 text-center">
              By creating an account you agree to our{' '}
              <Link href="/terms-and-conditions" className="underline hover:text-ruby">Terms</Link> and{' '}
              <Link href="/privacy-policy" className="underline hover:text-ruby">Privacy Policy</Link>.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

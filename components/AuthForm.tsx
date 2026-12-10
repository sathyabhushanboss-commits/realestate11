'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'

// Only follow same-site relative paths after login (prevents open redirects)
function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null
}

// Sign-in only: the site has one fixed admin login (no sign-up, no password reset)
export default function AuthForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Sign-in failed. Please try again.')
        return
      }
      const home = data.role === 'admin' ? '/admin/dashboard' : '/account'
      // A user can't follow a "next" link into the admin area
      router.replace(next && (data.role === 'admin' || !next.startsWith('/admin')) ? next : home)
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-84px)] font-sans grid lg:grid-cols-2">
      {/* BRAND PANEL */}
      <div className="hidden lg:flex relative bg-ink text-white flex-col justify-between p-14 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-ruby/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[420px] h-[420px] rounded-full bg-gold/10 blur-3xl" />
        <div className="relative">
          <p className="eyebrow eyebrow-light">Sri Megha Lakshmi Group</p>
          <h1 className="mt-6 font-display text-6xl leading-[1.02]">
            Manage your listings,
            <br />
            <em className="text-gold-soft">in one place.</em>
          </h1>
          <p className="mt-6 text-white/65 max-w-md leading-relaxed">
            Update properties, company pages and price lists, and follow up on every enquiry and site visit.
          </p>
        </div>
        <div className="relative w-28 h-28 rounded-3xl overflow-hidden bg-white">
          <Image src="/logo.jpeg" alt="" fill sizes="112px" className="object-cover" />
        </div>
      </div>

      {/* FORM */}
      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <p className="eyebrow">Welcome back</p>
          <h2 className="heading-lg mt-4">Sign in</h2>
          <p className="mt-3 text-bronze/65">Sign in to the admin panel.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="field-label" htmlFor="email">Email</label>
              <input id="email" type="email" className="field" required autoComplete="email" value={form.email} onChange={set('email')} />
            </div>

            <div>
              <label className="field-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="field"
                required
                autoComplete="current-password"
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
              {loading ? 'Please wait…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

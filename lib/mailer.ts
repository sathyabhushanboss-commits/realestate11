import nodemailer from 'nodemailer'

// Gmail SMTP with an App Password (free up to ~500 emails a day)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'hello@srimeghalakshmigroup.in'
export const WHATSAPP_NUMBER = '919741021116'
const CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_URL || ''

export function isMailConfigured() {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS)
}

// Everything visitors type is escaped before it goes into an email
function esc(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

// wa.me needs digits only, with the country code; assume India for 10-digit numbers
export function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 10 ? `91${digits}` : digits
}

async function send(message: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  if (!isMailConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[mail] (not configured) to ${message.to}: ${message.subject}\n${message.text}`)
      return
    }
    throw new Error('EMAIL_USER / EMAIL_PASS are not set')
  }
  await transporter.sendMail({ from: `"Sri Megha Lakshmi Group" <${process.env.EMAIL_USER}>`, ...message })
}

function layout(title: string, body: string) {
  return `
    <div style="background:#F8F6F2;padding:32px 16px;font-family:Arial,Helvetica,sans-serif">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #EFE7DA">
        <div style="background:#9B1C1C;padding:22px 24px;text-align:center">
          <p style="margin:0;color:#E9C866;font-size:12px;letter-spacing:3px;text-transform:uppercase">Sri Megha Lakshmi Group</p>
          <h1 style="margin:8px 0 0;color:#ffffff;font-size:21px">${title}</h1>
        </div>
        <div style="padding:28px 24px;color:#4A1F12;font-size:15px;line-height:1.6">${body}</div>
      </div>
    </div>`
}

function button(href: string, label: string, color = '#9B1C1C') {
  return `<a href="${esc(href)}" style="display:inline-block;margin:6px 8px 6px 0;padding:12px 20px;background:${color};color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:14px">${esc(label)}</a>`
}

function rows(fields: [string, string][]) {
  return `<table style="width:100%;border-collapse:collapse">${fields
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 10px 8px 0;color:#9B1C1C;font-weight:bold;vertical-align:top;white-space:nowrap">${esc(label)}</td>` +
        `<td style="padding:8px 0;white-space:pre-wrap">${esc(value)}</td></tr>`
    )
    .join('')}</table>`
}

const TYPE_LABELS = { enquiry: 'Property enquiry', 'site-visit': 'Site visit booking', contact: 'Contact message' } as const

export interface EnquiryMail {
  name: string
  phone: string
  email: string
  message: string
  type: keyof typeof TYPE_LABELS
  preferredDate: string
  propertyTitle?: string | null
}

// Booking / enquiry alert to the team, plus a confirmation to the customer when they gave an email
export async function sendEnquiryEmails(e: EnquiryMail) {
  const label = TYPE_LABELS[e.type]
  const fields: [string, string][] = [
    ['Type', label],
    ['Name', e.name],
    ['Phone', e.phone],
    ['Email', e.email],
    ['Property', e.propertyTitle ?? ''],
    ['Preferred date', e.preferredDate],
    ['Message', e.message],
    ['Received', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })],
  ]
  const greeting = `Hello ${e.name}, this is Sri Megha Lakshmi Group about your ${label.toLowerCase()}.`
  const replyWhatsApp = `https://wa.me/${waNumber(e.phone)}?text=${encodeURIComponent(greeting)}`

  const jobs = [
    send({
      to: NOTIFY_EMAIL,
      replyTo: e.email || undefined,
      subject: `New ${label.toLowerCase()}: ${e.name}${e.preferredDate ? ` (${e.preferredDate})` : ''}`,
      text: fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nWhatsApp: ${replyWhatsApp}`,
      html: layout(
        `New ${esc(label.toLowerCase())}`,
        rows(fields) +
          `<p style="margin:20px 0 0">${button(replyWhatsApp, 'Reply on WhatsApp', '#1FA855')}${button(`tel:${e.phone}`, 'Call customer')}</p>`
      ),
    }),
  ]

  if (e.email) {
    const isVisit = e.type === 'site-visit'
    const lines = [
      `Hi ${e.name},`,
      isVisit
        ? `Thank you for booking a visit with Sri Megha Lakshmi Group${e.preferredDate ? ` for ${e.preferredDate}` : ''}. Our team will call you to confirm.`
        : `Thank you for contacting Sri Megha Lakshmi Group. Our team will get back to you shortly.`,
      CALENDLY_URL && isVisit ? `Pick an exact time slot: ${CALENDLY_URL}` : '',
      `Chat with us on WhatsApp: https://wa.me/${WHATSAPP_NUMBER}`,
    ].filter(Boolean)
    jobs.push(
      send({
        to: e.email,
        replyTo: NOTIFY_EMAIL,
        subject: isVisit ? 'Your site visit request is received' : 'We received your message',
        text: lines.join('\n\n'),
        html: layout(
          isVisit ? 'Site visit request received' : 'Thank you for reaching out',
          `<p style="margin:0 0 14px">Hi ${esc(e.name)},</p>
           <p style="margin:0 0 18px">${esc(lines[1])}</p>
           ${rows([
             ['Property', e.propertyTitle ?? ''],
             ['Preferred date', e.preferredDate],
           ])}
           <p style="margin:20px 0 0">
             ${CALENDLY_URL && isVisit ? button(CALENDLY_URL, 'Pick a time on Calendly') : ''}
             ${button(`https://wa.me/${WHATSAPP_NUMBER}`, 'Chat on WhatsApp', '#1FA855')}
           </p>
           <p style="margin:22px 0 0;font-size:13px;color:#7A5A4F">Questions? Reply to this email or write to ${esc(NOTIFY_EMAIL)}.</p>`
        ),
      })
    )
  }

  // One failing address must not stop the other email
  const results = await Promise.allSettled(jobs)
  for (const r of results) if (r.status === 'rejected') console.error('Enquiry email failed:', r.reason)
}

// Quick lead from the home page hero form
export async function sendLeadEmail(lead: { name: string; phone: string; email: string }) {
  await sendEnquiryEmails({ ...lead, message: 'Lead from the home page form', type: 'enquiry', preferredDate: '' })
}

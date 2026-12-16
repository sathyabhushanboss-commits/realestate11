'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { X, CheckCircle, AlertCircle } from 'lucide-react'

// Consultation popup with its own confirmation message. Loaded by LeadPopup.
export default function LeadPopupForm() {
  const [showLeadPopup, setShowLeadPopup] = useState(true)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
  })
  
  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
  })

  // Auto hide toast after 3 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showToast])

  // Validation functions
  const validateName = (name: string) => {
    if (!name.trim()) return 'Name is required'
    if (name.trim().length < 2) return 'Name must be at least 2 characters'
    if (!/^[a-zA-Z\s\-']+$/.test(name)) return 'Name should only contain letters'
    return ''
  }

  const validatePhone = (phone: string) => {
    if (!phone.trim()) return 'Mobile number is required'
    if (!/^\d{10}$/.test(phone)) return 'Enter a valid 10-digit mobile number'
    return ''
  }

  const validateEmail = (email: string) => {
    if (!email.trim()) return 'Email is required'
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(email)) return 'Enter a valid email address (e.g., name@domain.com)'
    return ''
  }

  const handleInputChange = (field: string, value: string) => {
    setLeadForm(prev => ({ ...prev, [field]: value }))
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleBlur = (field: string) => {
    let error = ''
    if (field === 'name') error = validateName(leadForm.name)
    else if (field === 'phone') error = validatePhone(leadForm.phone)
    else if (field === 'email') error = validateEmail(leadForm.email)
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  const showNotification = (message: string, type: 'success' | 'error') => {
    setToastMessage(message)
    setToastType(type)
    setShowToast(true)
  }

  // Handle lead submission with Nodemailer
  const handleLeadSubmit = async () => {
    const nameError = validateName(leadForm.name)
    const phoneError = validatePhone(leadForm.phone)
    const emailError = validateEmail(leadForm.email)
    
    setErrors({
      name: nameError,
      phone: phoneError,
      email: emailError,
    })
    
    if (nameError || phoneError || emailError) {
      showNotification('Please check the form for errors', 'error')
      return
    }
    
    setIsSubmitting(true)
    
    const { name, phone, email } = leadForm
    
    // Send to WhatsApp
    const whatsappMessage = `*NEW LEAD FROM WEBSITE*%0A%0A*Name:* ${name}%0A*Phone:* ${phone}%0A*Email:* ${email}%0A%0A*Source:* Sri Megha Lakshmi Group Website`
    const whatsappUrl = `https://wa.me/919741021116?text=${whatsappMessage}`
    window.open(whatsappUrl, '_blank')
    
    // Save for the admin panel (Enquiries)
    fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, type: 'contact', message: 'Requested a consultation (website popup)' }),
    }).catch(() => {})

    // Send email using Nodemailer API
    try {
      const response = await fetch('/api/send-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email }),
      })
      
      if (response.ok) {
        showNotification('Thank you! Our team will contact you shortly.', 'success')
        setLeadForm({ name: '', phone: '', email: '' })
        setShowLeadPopup(false)
      } else {
        showNotification('Thank you! Our team will contact you shortly.', 'success')
        setLeadForm({ name: '', phone: '', email: '' })
        setShowLeadPopup(false)
      }
    } catch {
      showNotification('Thank you! Our team will contact you shortly.', 'success')
      setLeadForm({ name: '', phone: '', email: '' })
      setShowLeadPopup(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      {/* TOAST NOTIFICATION */}
      {showToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[10000] animate-in slide-in-from-top-5 duration-300">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl backdrop-blur-lg ${
            toastType === 'success' 
              ? 'bg-green-500/95 text-white border border-green-400' 
              : 'bg-red-500/95 text-white border border-red-400'
          }`}>
            {toastType === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <p className="font-medium">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* LEAD POPUP */}
      {showLeadPopup && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md px-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-white/20 bg-[#4A1F12] shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-[-150px] left-[-150px] w-[350px] h-[350px] rounded-full bg-[#9B1C1C]/30 blur-3xl"></div>
              <div className="absolute bottom-[-150px] right-[-150px] w-[350px] h-[350px] rounded-full bg-[#D4A017]/20 blur-3xl"></div>
            </div>

            <button
              onClick={() => setShowLeadPopup(false)}
              aria-label="Close"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white text-xl font-bold transition-all duration-300 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 p-6 md:p-8">
              <div className="flex justify-center">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white shadow-xl">
                  <Image src="/logo.jpeg" alt="Sri Megha Lakshmi Group Logo" fill sizes="80px" className="object-cover" />
                </div>
              </div>

              <div className="mt-5 text-center">
                <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
                  Get Premium <br />
                  <span className="text-[#D4A017]">Consultation</span>
                </h2>
                <p className="mt-3 text-white/60 text-sm leading-relaxed">
                  Connect with us for premium plots, construction, rentals, interiors, and luxury real estate investments.
                </p>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={leadForm.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    className={`w-full h-12 rounded-xl bg-white/10 border px-4 text-white placeholder:text-white/40 outline-none transition-all focus:border-[#D4A017] ${
                      errors.name ? 'border-red-400 focus:border-red-400' : 'border-white/10'
                    }`}
                  />
                  {errors.name && <p className="text-red-300 text-xs mt-1 ml-2">{errors.name}</p>}
                </div>

                <div>
                  <input
                    type="tel"
                    placeholder="10-digit Mobile Number"
                    aria-label="10-digit Mobile Number"
                    value={leadForm.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    onBlur={() => handleBlur('phone')}
                    maxLength={10}
                    className={`w-full h-12 rounded-xl bg-white/10 border px-4 text-white placeholder:text-white/40 outline-none transition-all focus:border-[#D4A017] ${
                      errors.phone ? 'border-red-400 focus:border-red-400' : 'border-white/10'
                    }`}
                  />
                  {errors.phone && <p className="text-red-300 text-xs mt-1 ml-2">{errors.phone}</p>}
                </div>

                <div>
                  <input
                    type="email"
                    placeholder="Email Address (e.g., name@domain.com)"
                    aria-label="Email Address"
                    value={leadForm.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    className={`w-full h-12 rounded-xl bg-white/10 border px-4 text-white placeholder:text-white/40 outline-none transition-all focus:border-[#D4A017] ${
                      errors.email ? 'border-red-400 focus:border-red-400' : 'border-white/10'
                    }`}
                  />
                  {errors.email && <p className="text-red-300 text-xs mt-1 ml-2">{errors.email}</p>}
                </div>

                <button
                  onClick={handleLeadSubmit}
                  disabled={isSubmitting}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#9B1C1C] to-[#C62828] hover:from-[#7E1717] hover:to-[#A12222] text-white font-bold shadow-lg transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Get Free Consultation'}
                </button>
              </div>

              <p className="mt-5 text-center text-[10px] leading-relaxed text-white/30">
                By submitting this form, you agree to be contacted by Sri Megha Lakshmi Group regarding real estate, construction, and investment opportunities.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

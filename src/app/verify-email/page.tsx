'use client'
import { useState, useRef, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'

function VerifyEmailForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const email = searchParams.get('email') || ''

  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [resending, setResending] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Focus first empty box on mount
  useEffect(() => { inputRefs.current[0]?.focus() }, [])

  // Resend countdown
  useEffect(() => {
    if (resendCooldown <= 0) return
    const t = setTimeout(() => setResendCooldown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [resendCooldown])

  const handleChange = (i: number, val: string) => {
    // Handle paste into any box
    if (val.length > 1) {
      const cleaned = val.replace(/\D/g, '').slice(0, 6)
      const newDigits = [...digits]
      for (let j = 0; j < 6; j++) newDigits[j] = cleaned[j] || ''
      setDigits(newDigits)
      const nextEmpty = cleaned.length < 6 ? cleaned.length : 5
      inputRefs.current[nextEmpty]?.focus()
      if (cleaned.length === 6) submitCode(cleaned)
      return
    }
    const digit = val.replace(/\D/g, '').slice(-1)
    const newDigits = [...digits]
    newDigits[i] = digit
    setDigits(newDigits)
    if (digit && i < 5) inputRefs.current[i + 1]?.focus()
    if (digit && i === 5) {
      const code = newDigits.join('')
      if (code.length === 6) submitCode(code)
    }
  }

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputRefs.current[i - 1]?.focus()
    }
  }

  const submitCode = async (code: string) => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/users/verify-email', { email, code })
      localStorage.setItem('access_token', res.data.access_token)
      localStorage.setItem('refresh_token', res.data.refresh_token)
      localStorage.removeItem('jobpilot_tutorial_v1_done')
      router.push('/onboarding')
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setError(detail || 'Une erreur est survenue. Réessayez.')
      setDigits(['', '', '', '', '', ''])
      setTimeout(() => inputRefs.current[0]?.focus(), 50)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return
    setResending(true)
    setError('')
    try {
      await api.post('/users/resend-verification', { email })
      setResendCooldown(60)
      setDigits(['', '', '', '', '', ''])
      setTimeout(() => inputRefs.current[0]?.focus(), 50)
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setError(detail || 'Impossible d\'envoyer le code. Réessayez.')
    } finally {
      setResending(false)
    }
  }

  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + '*'.repeat(Math.min(b.length, 4)) + c)
    : ''

  return (
    <main className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-10">
          <Link href="/" className="font-serif text-[22px] text-[#1A1A1A] dark:text-[#F0EFEB] no-underline">
            JobPilot
          </Link>
          <div className="mt-8 mb-4 flex justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#F0EFEB] dark:bg-[#1E1E1E] flex items-center justify-center text-[28px]">
              ✉️
            </div>
          </div>
          <h1 className="font-serif text-[26px] text-[#1A1A1A] dark:text-[#F0EFEB] mb-2 font-normal">
            Vérifiez vos emails
          </h1>
          <p className="text-[13.5px] text-[#888] leading-relaxed">
            Nous avons envoyé un code à 6 chiffres à<br />
            <span className="text-[#555] dark:text-[#AAA] font-medium">{maskedEmail || 'votre adresse email'}</span>
          </p>
        </div>

        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-8">
          {error && (
            <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
              {error}
            </div>
          )}

          {/* 6-digit code boxes */}
          <div className="flex gap-2.5 justify-center mb-6">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={d}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                onPaste={e => {
                  e.preventDefault()
                  handleChange(i, e.clipboardData.getData('text'))
                }}
                disabled={loading}
                className={`w-11 h-14 text-center text-[20px] font-semibold rounded-xl border-2 outline-none transition-all
                  ${d ? 'border-[#1A1A1A] dark:border-[#F0EFEB] bg-[#F8F8F6] dark:bg-[#1E1E1E]' : 'border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E]'}
                  text-[#1A1A1A] dark:text-[#F0EFEB]
                  focus:border-[#7C3AED] dark:focus:border-[#A855F7]
                  disabled:opacity-50
                `}
              />
            ))}
          </div>

          <button
            onClick={() => submitCode(digits.join(''))}
            disabled={loading || digits.join('').length < 6}
            className="w-full py-3 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[14px] font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Vérification…
              </span>
            ) : 'Vérifier →'}
          </button>

          <div className="mt-5 text-center">
            <p className="text-[12.5px] text-[#888]">
              Vous n'avez pas reçu le code ?{' '}
              {resendCooldown > 0 ? (
                <span className="text-[#BBB]">Renvoyer dans {resendCooldown}s</span>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-[#1A1A1A] dark:text-[#F0EFEB] font-medium hover:underline disabled:opacity-50"
                >
                  {resending ? 'Envoi…' : 'Renvoyer le code'}
                </button>
              )}
            </p>
          </div>
        </div>

        <p className="text-center mt-5 text-[13px] text-[#888]">
          <Link href="/login" className="text-[#1A1A1A] dark:text-[#F0EFEB] font-medium hover:underline">
            ← Retour à la connexion
          </Link>
        </p>
      </div>
    </main>
  )
}

export default function VerifyEmail() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
      </div>
    }>
      <VerifyEmailForm />
    </Suspense>
  )
}

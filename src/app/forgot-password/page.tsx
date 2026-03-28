'use client'
import { useState } from 'react'
import Link from 'next/link'
import api from '@/lib/api'

type Step = 'email' | 'sent'

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/users/forgot-password', { email })
      setStep('sent')
    } catch (err: any) {
      // Show success regardless to avoid user enumeration
      setStep('sent')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link
            href="/"
            className="font-serif text-[22px] text-[#1A1A1A] dark:text-[#F0EFEB] no-underline"
          >
            JobPilot
          </Link>
        </div>

        {step === 'email' ? (
          <>
            <div className="text-center mb-8">
              <div className="text-[40px] mb-4">🔑</div>
              <h1 className="font-serif text-[28px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-2">
                Mot de passe oublié
              </h1>
              <p className="text-[14px] text-[#888] leading-relaxed">
                Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
              </p>
            </div>

            <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-8">
              {error && (
                <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                    Adresse email
                  </label>
                  <input
                    type="email"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoFocus
                    className="w-full px-4 py-3 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 mt-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[14px] font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                >
                  {loading ? 'Envoi...' : 'Envoyer le lien →'}
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-[#ECFDF5] dark:bg-[#0F2419] flex items-center justify-center text-[28px] mx-auto mb-5">
              ✉️
            </div>
            <h2 className="font-serif text-[24px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-3">
              Email envoyé !
            </h2>
            <p className="text-[14px] text-[#888] leading-relaxed mb-1">
              Si un compte existe avec{' '}
              <strong className="text-[#1A1A1A] dark:text-[#F0EFEB]">{email}</strong>,
            </p>
            <p className="text-[14px] text-[#888] leading-relaxed mb-8">
              vous recevrez un lien de réinitialisation dans quelques minutes.
            </p>
            <p className="text-[12px] text-[#AAA] mb-6">
              Pensez à vérifier vos spams.
            </p>
            <button
              onClick={() => setStep('email')}
              className="text-[13px] text-[#888] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] underline transition-colors"
            >
              Utiliser une autre adresse
            </button>
          </div>
        )}

        <p className="text-center mt-5 text-[13px] text-[#888]">
          <Link
            href="/login"
            className="text-[#1A1A1A] dark:text-[#F0EFEB] font-medium hover:underline"
          >
            ← Retour à la connexion
          </Link>
        </p>
      </div>
    </main>
  )
}

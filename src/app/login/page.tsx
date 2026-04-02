'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getPublicApiUrl } from '@/lib/publicApiUrl'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [unverifiedEmail, setUnverifiedEmail] = useState('')

  const handleOAuth = (provider: 'google' | 'apple') => {
    window.location.href = `${getPublicApiUrl()}/users/oauth/${provider}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      // Le backend OAuth2 attend du form-data avec le champ 'username'
      const formData = new URLSearchParams()
      formData.append('username', email)
      formData.append('password', password)
      const res = await api.post('/users/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      localStorage.setItem('access_token', res.data.access_token)
      localStorage.setItem('refresh_token', res.data.refresh_token)
      router.push('/dashboard')
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (detail === 'email_not_verified') {
        setUnverifiedEmail(email)
        setError('email_not_verified')
      } else {
        setError(detail || 'Email ou mot de passe incorrect')
      }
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
          <h1 className="font-serif text-[30px] text-[#1A1A1A] dark:text-[#F0EFEB] mt-8 mb-2 font-normal">
            Bon retour 👋
          </h1>
          <p className="text-[14px] text-[#888]">
            Connectez-vous à votre espace
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-8">
          {error && (
            <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
              {error === 'google_oauth_failed' && 'Erreur Google OAuth. Réessayez.'}
              {error === 'email_not_verified' && (
                <span>
                  Votre adresse email n'est pas vérifiée.{' '}
                  <Link href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`} className="underline font-medium">
                    Vérifier maintenant →
                  </Link>
                </span>
              )}
              {error !== 'google_oauth_failed' && error !== 'email_not_verified' && error}
            </div>
          )}

          {/* OAuth buttons */}
          <div className="space-y-2.5 mb-5">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[13.5px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A2A] transition-colors"
            >
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Continuer avec Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('apple')}
              className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-[#1A1A1A] dark:bg-[#F0EFEB] text-[13.5px] font-medium text-white dark:text-[#1A1A1A] hover:opacity-90 transition-opacity"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              Continuer avec Apple
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[#E8E4DC] dark:bg-[#2A2A2A]" />
            <span className="text-[11px] text-[#AAA] font-medium">ou par email</span>
            <div className="flex-1 h-px bg-[#E8E4DC] dark:bg-[#2A2A2A]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13px] font-medium text-[#555] dark:text-[#AAA]">
                  Mot de passe
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[12px] text-[#888] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] transition-colors"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[14px] font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {loading ? 'Connexion...' : 'Se connecter →'}
            </button>
          </form>
        </div>

        <p className="text-center mt-5 text-[13px] text-[#888]">
          Pas encore de compte ?{' '}
          <Link
            href="/register"
            className="text-[#1A1A1A] dark:text-[#F0EFEB] font-medium hover:underline"
          >
            Créer un compte
          </Link>
        </p>
      </div>
    </main>
  )
}

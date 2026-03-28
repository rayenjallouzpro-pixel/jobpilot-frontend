'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!token) setError('Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.')
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) { setError('Les mots de passe ne correspondent pas.'); return }
    if (password.length < 8) { setError('Le mot de passe doit faire au moins 8 caractères.'); return }
    setLoading(true); setError('')
    try {
      await api.post('/users/reset-password', { token, new_password: password })
      setSuccess(true)
      setTimeout(() => router.push('/login'), 3000)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Lien invalide ou expiré. Demandez un nouveau lien.')
    } finally { setLoading(false) }
  }

  const inputClass = "w-full px-4 py-3 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"

  return (
    <main className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center px-4">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-10">
          <Link href="/" className="font-serif text-[22px] text-[#1A1A1A] dark:text-[#F0EFEB] no-underline">
            JobPilot
          </Link>
          <h1 className="font-serif text-[28px] text-[#1A1A1A] dark:text-[#F0EFEB] mt-8 mb-2 font-normal">
            Nouveau mot de passe
          </h1>
          <p className="text-[14px] text-[#888]">Choisissez un mot de passe sécurisé</p>
        </div>

        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-8">
          {error && (
            <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
              {error}
            </div>
          )}
          {success ? (
            <div className="text-center">
              <div className="text-[48px] mb-4">✅</div>
              <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] mb-2">Mot de passe mis à jour !</p>
              <p className="text-[12px] text-[#888]">Redirection vers la connexion dans quelques secondes…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                  Nouveau mot de passe
                </label>
                <input type="password" placeholder="Minimum 8 caractères" value={password}
                  onChange={e => setPassword(e.target.value)} required minLength={8} className={inputClass} />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                  Confirmer le mot de passe
                </label>
                <input type="password" placeholder="Répétez le mot de passe" value={confirm}
                  onChange={e => setConfirm(e.target.value)} required minLength={8} className={inputClass} />
              </div>
              <button type="submit" disabled={loading || !token}
                className="w-full py-3 mt-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[14px] font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity">
                {loading ? 'Mise à jour…' : 'Mettre à jour →'}
              </button>
            </form>
          )}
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

export default function ResetPassword() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-[#1A1A1A] border-t-transparent animate-spin" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  )
}

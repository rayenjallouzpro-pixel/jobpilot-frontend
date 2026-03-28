'use client'
import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

function AuthCallbackInner() {
  const router = useRouter()
  const params = useSearchParams()

  useEffect(() => {
    const access_token = params.get('access_token')
    const refresh_token = params.get('refresh_token')
    const is_new = params.get('is_new')
    const avatar_url = params.get('avatar_url')
    const error = params.get('error')

    if (error) {
      router.replace(`/login?error=${error}`)
      return
    }

    if (!access_token) {
      router.replace('/login?error=missing_token')
      return
    }

    localStorage.setItem('access_token', access_token)
    if (refresh_token) localStorage.setItem('refresh_token', refresh_token)
    if (avatar_url) localStorage.setItem('avatar_url', avatar_url)
    if (is_new === 'true') localStorage.removeItem('jobpilot_tutorial_v1_done')

    router.replace(is_new === 'true' ? '/onboarding' : '/dashboard')
  }, [params, router])

  const Loader = () => (
    <div className="min-h-screen bg-[#F8F8F6] dark:bg-[#0F0F13] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center">
          <span className="text-white text-[16px] font-bold">J</span>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-2 h-2 rounded-full bg-[#7C3AED] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <p className="text-[13px] text-[#94A3B8]">Connexion en cours…</p>
      </div>
    </div>
  )

  return <Loader />
}

export default function AuthCallback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8F8F6] dark:bg-[#0F0F13] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#7C3AED] border-t-transparent animate-spin" />
      </div>
    }>
      <AuthCallbackInner />
    </Suspense>
  )
}

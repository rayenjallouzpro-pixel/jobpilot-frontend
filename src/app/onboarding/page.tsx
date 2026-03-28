'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'

const CONTRACT_TYPES = ['CDI', 'CDD', 'Freelance', 'Stage', 'Alternance']
const EXPERIENCE_OPTIONS = [
  { value: '0', label: 'Moins d\'1 an' },
  { value: '1', label: '1–3 ans' },
  { value: '3', label: '3–5 ans' },
  { value: '5', label: '5–10 ans' },
  { value: '10', label: '10+ ans' },
]

export default function Onboarding() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [cvUploading, setCvUploading] = useState(false)
  const [cvUploaded, setCvUploaded] = useState(false)

  const [form, setForm] = useState({
    desired_job_title: '',
    desired_contract_types: [] as string[],
    city: '',
    desired_salary_min: '',
    desired_salary_max: '',
    years_experience: '',
  })

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) router.push('/login')
  }, [router])

  const toggleContract = (type: string) => {
    setForm(f => ({
      ...f,
      desired_contract_types: f.desired_contract_types.includes(type)
        ? f.desired_contract_types.filter(t => t !== type)
        : [...f.desired_contract_types, type],
    }))
  }

  const handleCVUpload = async (file: File) => {
    setCvUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setCvUploaded(true)
    } catch {}
    finally { setCvUploading(false) }
  }

  const handleFinish = async () => {
    setSaving(true)
    try {
      const payload: any = { ...form }
      if (payload.desired_salary_min) payload.desired_salary_min = parseInt(payload.desired_salary_min)
      else delete payload.desired_salary_min
      if (payload.desired_salary_max) payload.desired_salary_max = parseInt(payload.desired_salary_max)
      else delete payload.desired_salary_max
      if (payload.years_experience) payload.years_experience = parseInt(payload.years_experience)
      else delete payload.years_experience
      Object.keys(payload).forEach(k => {
        if (!payload[k] || (Array.isArray(payload[k]) && payload[k].length === 0)) delete payload[k]
      })
      await api.put('/profile/me', payload)
      router.push('/dashboard')
    } catch {
      router.push('/dashboard')
    } finally { setSaving(false) }
  }

  const STEPS = ['Poste', 'Lieu & Salaire', 'CV', 'C\'est parti !']

  const inputClass = "w-full px-4 py-3 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"

  return (
    <main className="min-h-screen bg-[#F7F7F5] dark:bg-[#111111] flex items-center justify-center px-4">
      <div className="w-full max-w-[480px]">
        {/* Logo */}
        <div className="text-center mb-8">
          <span className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB]">JobPilot</span>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-0 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-center">
                {i > 0 && (
                  <div className={`flex-1 h-[2px] ${i < step ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB]' : 'bg-[#E8E4DC] dark:bg-[#2A2A2A]'}`} />
                )}
                <div className={[
                  'w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-semibold shrink-0 transition-all',
                  i + 1 < step
                    ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A]'
                    : i + 1 === step
                    ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] ring-4 ring-[#1A1A1A]/10 dark:ring-[#F0EFEB]/10'
                    : 'bg-[#E8E4DC] dark:bg-[#2A2A2A] text-[#888]',
                ].join(' ')}>
                  {i + 1 < step ? '✓' : i + 1}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-[2px] ${i + 1 < step ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB]' : 'bg-[#E8E4DC] dark:bg-[#2A2A2A]'}`} />
                )}
              </div>
              <span className={`mt-1.5 text-[11px] ${i + 1 === step ? 'font-medium text-[#1A1A1A] dark:text-[#F0EFEB]' : 'text-[#AAA]'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-8">

          {/* Step 1 */}
          {step === 1 && (
            <div>
              <h2 className="font-serif text-[26px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-1">
                Quel poste cherchez-vous ?
              </h2>
              <p className="text-[13px] text-[#888] mb-6">
                Soyez précis — cela améliore la qualité des offres reçues.
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                    Titre du poste
                  </label>
                  <input
                    type="text"
                    placeholder="Ex : Product Manager, Développeur React..."
                    value={form.desired_job_title}
                    onChange={e => setForm(f => ({ ...f, desired_job_title: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-2">
                    Type de contrat
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONTRACT_TYPES.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleContract(type)}
                        className={[
                          'px-4 py-2 rounded-full text-[13px] font-medium border transition-all',
                          form.desired_contract_types.includes(type)
                            ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] border-[#1A1A1A] dark:border-[#F0EFEB]'
                            : 'bg-white dark:bg-[#1E1E1E] text-[#666] dark:text-[#888] border-[#E8E4DC] dark:border-[#2A2A2A] hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB]',
                        ].join(' ')}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                    Années d'expérience
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {EXPERIENCE_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, years_experience: opt.value }))}
                        className={[
                          'px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all',
                          form.years_experience === opt.value
                            ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] border-[#1A1A1A] dark:border-[#F0EFEB]'
                            : 'bg-white dark:bg-[#1E1E1E] text-[#666] dark:text-[#888] border-[#E8E4DC] dark:border-[#2A2A2A] hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB]',
                        ].join(' ')}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div>
              <h2 className="font-serif text-[26px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-1">
                Où et pour combien ?
              </h2>
              <p className="text-[13px] text-[#888] mb-6">
                Précisez votre localisation et vos attentes salariales.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                    Ville
                  </label>
                  <input
                    type="text"
                    placeholder="Paris, Lyon, Remote..."
                    value={form.city}
                    onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                      Salaire min (€/an)
                    </label>
                    <input
                      type="number"
                      placeholder="35 000"
                      value={form.desired_salary_min}
                      onChange={e => setForm(f => ({ ...f, desired_salary_min: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-1.5">
                      Salaire max (€/an)
                    </label>
                    <input
                      type="number"
                      placeholder="55 000"
                      value={form.desired_salary_max}
                      onChange={e => setForm(f => ({ ...f, desired_salary_max: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3 — CV */}
          {step === 3 && (
            <div>
              <h2 className="font-serif text-[26px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-1">
                Uploadez votre CV
              </h2>
              <p className="text-[13px] text-[#888] mb-6">
                JobPilot l'analyse pour personnaliser chaque candidature. PDF uniquement.
              </p>

              {cvUploaded ? (
                <div className="flex items-center gap-3 p-4 bg-[#ECFDF5] dark:bg-[#0F2419] rounded-xl border border-[#6EE7B7] dark:border-[#064E3B]">
                  <span className="text-[24px]">✅</span>
                  <div>
                    <p className="text-[14px] font-medium text-[#065F46] dark:text-[#6EE7B7]">CV uploadé avec succès</p>
                    <p className="text-[12px] text-[#059669]">JobPilot analysera votre CV pour vous</p>
                  </div>
                  <label className="ml-auto text-[12px] text-[#059669] underline cursor-pointer">
                    Changer
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={e => e.target.files?.[0] && handleCVUpload(e.target.files[0])}
                    />
                  </label>
                </div>
              ) : (
                <label className="block">
                  <div className={[
                    'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors',
                    cvUploading
                      ? 'border-[#1A1A1A] dark:border-[#F0EFEB] bg-[#F7F7F5] dark:bg-[#1E1E1E]'
                      : 'border-[#E8E4DC] dark:border-[#2A2A2A] hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB] bg-white dark:bg-[#161616]',
                  ].join(' ')}>
                    <div className="text-[44px] mb-3">{cvUploading ? '⏳' : '📤'}</div>
                    <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] mb-1">
                      {cvUploading ? 'Upload en cours...' : 'Glissez votre CV ici'}
                    </p>
                    <p className="text-[12px] text-[#888]">ou cliquez pour parcourir · PDF · max 5 MB</p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    disabled={cvUploading}
                    onChange={e => e.target.files?.[0] && handleCVUpload(e.target.files[0])}
                  />
                </label>
              )}

              <p className="text-[12px] text-[#AAA] mt-3 text-center">
                Vous pouvez aussi passer cette étape et uploader votre CV plus tard.
              </p>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div className="text-center py-4">
              <div className="text-[56px] mb-4">🚀</div>
              <h2 className="font-serif text-[28px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-3">
                Tout est prêt !
              </h2>
              <p className="text-[14px] text-[#888] leading-relaxed mb-2">
                JobPilot va commencer à chercher des offres pour vous.
              </p>
              <p className="text-[14px] text-[#888] leading-relaxed">
                Chaque matin à <strong className="text-[#1A1A1A] dark:text-[#F0EFEB]">7h00</strong>, vos offres personnalisées vous attendent dans votre dashboard.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {[
                  { emoji: '⏰', label: 'Offres à 7h' },
                  { emoji: '✍️', label: 'LM par IA' },
                  { emoji: '🎯', label: 'Score ATS' },
                ].map((item, i) => (
                  <div key={i} className="bg-[#F7F7F5] dark:bg-[#1E1E1E] rounded-xl p-3 text-center">
                    <div className="text-[24px] mb-1">{item.emoji}</div>
                    <p className="text-[11px] font-medium text-[#555] dark:text-[#888]">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 1 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="text-[13px] text-[#888] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] transition-colors"
              >
                ← Retour
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={step === 1 && !form.desired_job_title.trim()}
                className="px-6 py-2.5 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[13px] font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
              >
                {step === 3 && !cvUploaded ? 'Passer →' : 'Continuer →'}
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {saving ? 'Sauvegarde...' : 'Accéder au dashboard →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

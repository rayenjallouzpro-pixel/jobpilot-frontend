'use client'
import { useState, useEffect } from 'react'
import api from '@/lib/api'

export default function Profile() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState<any>({
    gender: '',
    phone: '',
    city: '',
    country: 'France',
    linkedin_url: '',
    desired_job_title: '',
    desired_salary_min: '',
    desired_salary_max: '',
    years_experience: '',
    summary: '',
    skills: [],
    desired_contract_types: [],
  })
  const [skillInput, setSkillInput] = useState('')
  const [uploadingCV, setUploadingCV] = useState(false)
  const [cvInfo, setCvInfo] = useState<any>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get('/profile/me'),
      api.get('/resume/me').catch(() => null),
    ]).then(([profileRes, cvRes]) => {
      if (profileRes.data && Object.keys(profileRes.data).length > 0) {
        setProfile((prev: any) => ({ ...prev, ...profileRes.data }))
        if (profileRes.data.avatar_url) setAvatarUrl(profileRes.data.avatar_url)
      }
      if (cvRes) setCvInfo(cvRes.data)
    }).catch(() => {})
    .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload: any = { ...profile }
      if (payload.desired_salary_min) payload.desired_salary_min = parseInt(payload.desired_salary_min)
      else delete payload.desired_salary_min
      if (payload.desired_salary_max) payload.desired_salary_max = parseInt(payload.desired_salary_max)
      else delete payload.desired_salary_max
      if (payload.years_experience) payload.years_experience = parseInt(payload.years_experience)
      else delete payload.years_experience
      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === null) delete payload[key]
      })
      await api.put('/profile/me', payload)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Erreur lors de la sauvegarde')
    } finally { setSaving(false) }
  }

  const handleCVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCV(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setCvInfo(res.data.resume)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Erreur upload CV')
    } finally { setUploadingCV(false) }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setAvatarUrl(res.data.avatar_url)
      localStorage.setItem('avatar_url', res.data.avatar_url)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Erreur upload photo')
    } finally { setUploadingAvatar(false) }
  }

  const addSkill = () => {
    if (skillInput.trim() && !profile.skills.includes(skillInput.trim())) {
      setProfile((prev: any) => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }))
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setProfile((prev: any) => ({ ...prev, skills: prev.skills.filter((s: string) => s !== skill) }))
  }

  const toggleContractType = (type: string) => {
    const types = profile.desired_contract_types || []
    setProfile((prev: any) => ({
      ...prev,
      desired_contract_types: types.includes(type)
        ? types.filter((t: string) => t !== type)
        : [...types, type],
    }))
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[14px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"

  if (loading) return (
    <div className="flex items-center justify-center min-h-[200px] text-[14px] text-[#888]">
      Chargement...
    </div>
  )

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-[32px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-none">
          Mon profil
        </h1>
        <button
          onClick={handleSave as any}
          disabled={saving}
          className="px-5 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {saving ? 'Sauvegarde...' : 'Sauvegarder'}
        </button>
      </div>

      {success && (
        <div className="bg-[#ECFDF5] dark:bg-[#0F2419] text-[#065F46] dark:text-[#6EE7B7] border border-[#6EE7B7]/30 dark:border-[#064E3B] rounded-xl px-4 py-3 text-[13px] mb-5">
          ✓ Sauvegardé avec succès
        </div>
      )}
      {error && (
        <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Avatar */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Photo de profil</h2>
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#E8E4DC] dark:border-[#2A2A2A]"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white text-[26px] font-bold">
                  {(profile.desired_job_title?.[0] || '?').toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-[13px] text-[#555] dark:text-[#AAA] mb-3">
                Formats acceptés : JPG, PNG, WebP · max 2 MB
              </p>
              <label className="cursor-pointer inline-block">
                <span className="px-4 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] hover:bg-[#F7F7F5] dark:hover:bg-[#1E1E1E] transition-colors">
                  {uploadingAvatar ? 'Upload...' : avatarUrl ? 'Changer la photo' : 'Choisir une photo'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={uploadingAvatar}
                />
              </label>
            </div>
          </div>
        </div>

        {/* CV */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Votre CV</h2>
          {cvInfo ? (
            <div className="flex items-center gap-4 p-4 bg-[#F7F7F5] dark:bg-[#1E1E1E] rounded-xl">
              <span className="text-[28px]">📄</span>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] truncate">{cvInfo.file_name}</p>
                {cvInfo.file_size && (
                  <p className="text-[12px] text-[#888]">{Math.round(cvInfo.file_size / 1024)} KB</p>
                )}
              </div>
              <label className="shrink-0 cursor-pointer">
                <span className="px-4 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[12px] font-medium hover:opacity-90 transition-opacity">
                  {uploadingCV ? 'Upload...' : 'Remplacer'}
                </span>
                <input type="file" accept=".pdf" onChange={handleCVUpload} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="block cursor-pointer">
              <div className="border-2 border-dashed border-[#E8E4DC] dark:border-[#2A2A2A] rounded-xl p-10 text-center hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB] transition-colors">
                <div className="text-[36px] mb-3">{uploadingCV ? '⏳' : '📤'}</div>
                <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB] mb-1">
                  {uploadingCV ? 'Upload en cours...' : 'Uploadez votre CV'}
                </p>
                <p className="text-[12px] text-[#888]">PDF uniquement · max 5 MB</p>
              </div>
              <input type="file" accept=".pdf" onChange={handleCVUpload} className="hidden" />
            </label>
          )}
        </div>

        {/* Infos personnelles */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Informations personnelles</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Genre</label>
              <select className={inputClass} value={profile.gender || ''} onChange={e => setProfile((p: any) => ({ ...p, gender: e.target.value }))}>
                <option value="">Non précisé</option>
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
                <option value="non_precise">Préfère ne pas préciser</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Téléphone</label>
              <input type="tel" placeholder="+33 6 xx xx xx xx" value={profile.phone || ''} onChange={e => setProfile((p: any) => ({ ...p, phone: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Ville</label>
              <input type="text" placeholder="Paris" value={profile.city || ''} onChange={e => setProfile((p: any) => ({ ...p, city: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Pays</label>
              <input type="text" placeholder="France" value={profile.country || ''} onChange={e => setProfile((p: any) => ({ ...p, country: e.target.value }))} className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">LinkedIn</label>
              <input type="text" placeholder="https://linkedin.com/in/..." value={profile.linkedin_url || ''} onChange={e => setProfile((p: any) => ({ ...p, linkedin_url: e.target.value }))} className={inputClass} />
            </div>
          </div>
        </div>

        {/* Recherche */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Critères de recherche</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Poste recherché</label>
              <input type="text" placeholder="Marketing Manager, Growth Hacker..." value={profile.desired_job_title || ''} onChange={e => setProfile((p: any) => ({ ...p, desired_job_title: e.target.value }))} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Salaire min (€/an)</label>
                <input type="number" placeholder="35000" value={profile.desired_salary_min || ''} onChange={e => setProfile((p: any) => ({ ...p, desired_salary_min: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-1.5">Salaire max (€/an)</label>
                <input type="number" placeholder="55000" value={profile.desired_salary_max || ''} onChange={e => setProfile((p: any) => ({ ...p, desired_salary_max: e.target.value }))} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#555] dark:text-[#888] mb-2">Type de contrat</label>
              <div className="flex flex-wrap gap-2">
                {['CDI', 'CDD', 'Freelance', 'Stage', 'Alternance'].map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleContractType(type)}
                    className={[
                      'px-4 py-1.5 rounded-full text-[13px] font-medium border transition-all',
                      (profile.desired_contract_types || []).includes(type)
                        ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] border-[#1A1A1A] dark:border-[#F0EFEB]'
                        : 'bg-white dark:bg-[#1E1E1E] text-[#666] dark:text-[#888] border-[#E8E4DC] dark:border-[#2A2A2A] hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB]',
                    ].join(' ')}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Résumé */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Résumé professionnel</h2>
          <textarea
            rows={5}
            placeholder="Décrivez votre parcours en quelques lignes..."
            value={profile.summary || ''}
            onChange={e => setProfile((p: any) => ({ ...p, summary: e.target.value }))}
            className={`${inputClass} resize-y`}
          />
          <p className="text-[11px] text-[#AAA] mt-1.5 text-right">
            {(profile.summary || '').length}/2000
          </p>
        </div>

        {/* Compétences */}
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
          <h2 className="font-serif text-[20px] text-[#1A1A1A] dark:text-[#F0EFEB] font-normal mb-5">Compétences</h2>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Ajouter une compétence..."
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-4 py-2.5 rounded-xl bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[13px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Ajouter
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(profile.skills || []).map((skill: string) => (
              <span
                key={skill}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F7F5] dark:bg-[#2A2A2A] border border-[#E8E4DC] dark:border-[#333] text-[13px] text-[#444] dark:text-[#CCC]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-[#AAA] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] transition-colors leading-none"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </div>
  )
}

'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import api from '@/lib/api'

const GMAIL_ICON = (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none">
    <path d="M2 6.5A2.5 2.5 0 014.5 4h15A2.5 2.5 0 0122 6.5v11a2.5 2.5 0 01-2.5 2.5h-15A2.5 2.5 0 012 17.5v-11z" fill="#fff" fillOpacity=".1" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M2 7l9.293 6.293a1 1 0 001.414 0L22 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)

interface LetterData {
  content: string
  job_title?: string
  company?: string
  generated_at?: string
  ats_score?: number
}

export default function LetterPage() {
  const params = useParams()
  const router = useRouter()
  const jobId = params.jobId as string
  const printRef = useRef<HTMLDivElement>(null)

  const [letter, setLetter] = useState<LetterData | null>(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [focusMode, setFocusMode] = useState(false)

  useEffect(() => {
    fetchLetter()
  }, [jobId])

  const fetchLetter = async () => {
    setLoading(true)
    try {
      const [letterRes, appsRes] = await Promise.all([
        api.get(`/jobs/${jobId}/letter`),
        api.get('/applications/').catch(() => ({ data: [] })),
      ])
      const atsScore = (appsRes.data as { job_offer_id: string; ats_score?: number }[])
        .find(a => a.job_offer_id === jobId)?.ats_score
      setLetter({ ...letterRes.data, ats_score: atsScore })
      setContent(letterRes.data.content)
    } catch (err: unknown) {
      if ((err as { response?: { status?: number } })?.response?.status === 404) {
        await generateLetter()
      } else {
        setError('Impossible de charger la lettre.')
      }
    } finally {
      setLoading(false)
    }
  }

  const generateLetter = async () => {
    setGenerating(true)
    setError('')
    try {
      const res = await api.post(`/jobs/${jobId}/generate-letter`)
      const letterData = res.data?.letter ?? res.data
      setLetter(letterData)
      setContent(letterData.content)
    } catch {
      setError('Erreur lors de la génération. Vérifiez que votre profil et CV sont complétés.')
    } finally {
      setGenerating(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put(`/jobs/${jobId}/letter`, { content })
      setLetter(prev => prev ? { ...prev, content } : null)
      setEditing(false)
    } catch {}
    finally { setSaving(false) }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleGmail = () => {
    const subject = `Candidature – ${letter?.job_title ?? 'Poste'}${letter?.company ? ` chez ${letter.company}` : ''}`
    const body = content
    const url = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (loading || generating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] animate-pulse"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <p className="text-[14px] text-[#888]">
          {generating ? 'Génération de votre lettre par IA...' : 'Chargement...'}
        </p>
        {generating && (
          <p className="text-[12px] text-[#AAA] max-w-xs text-center">
            Notre IA rédige une lettre personnalisée pour cette offre.
          </p>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Print styles — inlined for self-containment */}
      <style>{`
        @media print {
          aside, .no-print { display: none !important; }
          body { background: white !important; }
          .print-page { box-shadow: none !important; border: none !important; }
        }
      `}</style>

      <div className={`px-6 py-6 max-w-4xl mx-auto transition-all duration-300 ${focusMode ? 'fixed inset-0 z-50 bg-[#F8F8F6] dark:bg-[#0F0F13] overflow-y-auto' : ''}`}>
        {/* Toolbar — hidden on print */}
        <div className="no-print flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="text-[13px] text-[#888] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] transition-colors"
            >
              ← Retour
            </button>
            {letter?.job_title && (
              <div className="flex items-center gap-2">
                <span className="text-[#E8E4DC] dark:text-[#2A2A2A]">·</span>
                <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">
                  {letter.job_title}
                  {letter.company && <span className="text-[#888] font-normal"> — {letter.company}</span>}
                </p>
              </div>
            )}
            {letter?.ats_score != null && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border"
                style={
                  letter.ats_score >= 75
                    ? { background: '#DCFCE7', color: '#15803D', borderColor: '#BBF7D0' }
                    : letter.ats_score >= 50
                    ? { background: '#FEF9C3', color: '#854D0E', borderColor: '#FDE68A' }
                    : { background: '#FEE2E2', color: '#B91C1C', borderColor: '#FECACA' }
                }
              >
                ATS {letter.ats_score}%
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {error && (
              <span className="text-[12px] text-[#DC2626]">{error}</span>
            )}
            <button
              onClick={() => setFocusMode(f => !f)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#666] dark:text-[#888] hover:border-[#1A1A1A] hover:text-[#1A1A1A] dark:hover:border-[#F0EFEB] dark:hover:text-[#F0EFEB] transition-colors"
              title={focusMode ? 'Quitter le mode focus' : 'Mode focus plein écran'}
            >
              {focusMode ? '⊠ Quitter focus' : '⊡ Focus'}
            </button>
            <button
              onClick={generateLetter}
              disabled={generating}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#666] dark:text-[#888] hover:border-[#1A1A1A] hover:text-[#1A1A1A] dark:hover:border-[#F0EFEB] dark:hover:text-[#F0EFEB] transition-colors disabled:opacity-50"
            >
              ↺ Régénérer
            </button>
            {editing ? (
              <>
                <button
                  onClick={() => { setEditing(false); setContent(letter?.content ?? '') }}
                  className="px-3 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#666] hover:border-[#1A1A1A] dark:hover:border-[#F0EFEB] transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[12px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#666] dark:text-[#888] hover:border-[#1A1A1A] hover:text-[#1A1A1A] dark:hover:border-[#F0EFEB] dark:hover:text-[#F0EFEB] transition-colors"
                >
                  ✏️ Modifier
                </button>
                <button
                  onClick={handleGmail}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#EA4335] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-colors"
                  title="Envoyer via Gmail"
                >
                  {GMAIL_ICON} Gmail
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[12px] font-medium hover:opacity-90 transition-opacity"
                >
                  ⬇ Télécharger PDF
                </button>
              </>
            )}
          </div>
        </div>

        {error && !letter && (
          <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-6">
            {error}
            <button onClick={generateLetter} className="ml-2 underline">Réessayer</button>
          </div>
        )}

        {/* A4 document */}
        <div
          ref={printRef}
          className="print-page bg-white dark:bg-[#161616] border border-[#E8E4DC] dark:border-[#2A2A2A] rounded-2xl shadow-sm mx-auto"
          style={{ maxWidth: '680px' }}
        >
          {/* Document header */}
          <div className="no-print px-10 pt-8 pb-4 border-b border-[#F0EFEB] dark:border-[#2A2A2A]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] text-[#888]">✉️</span>
                <span className="text-[13px] text-[#888]">Lettre de motivation</span>
                {letter?.company && (
                  <span className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">
                    · {letter.company}
                  </span>
                )}
              </div>
              {letter?.generated_at && (
                <span className="text-[11px] text-[#AAA]">
                  Générée le {new Date(letter.generated_at).toLocaleDateString('fr-FR')}
                </span>
              )}
            </div>
          </div>

          {/* Letter content */}
          <div className="px-10 py-8">
            {editing ? (
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full min-h-[500px] text-[15px] leading-[1.85] text-[#1A1A1A] dark:text-[#F0EFEB] bg-transparent outline-none resize-none font-sans"
                style={{ fontFamily: 'var(--font-sans)' }}
                autoFocus
              />
            ) : (
              <div
                className="text-[15px] leading-[1.85] text-[#1A1A1A] dark:text-[#F0EFEB] whitespace-pre-wrap"
                style={{ fontFamily: 'var(--font-sans)', minHeight: '500px' }}
              >
                {content || (
                  <span className="text-[#AAA] italic">La lettre apparaîtra ici une fois générée.</span>
                )}
              </div>
            )}
          </div>

          {/* Footer note */}
          {!editing && (
            <div className="no-print px-10 py-4 border-t border-[#F0EFEB] dark:border-[#2A2A2A]">
              <p className="text-[11px] text-[#AAA] text-center">
                Rédigée par IA · Personnalisée pour votre profil · Relisez avant d'envoyer
              </p>
            </div>
          )}
        </div>

        {/* ATS tip */}
        {!editing && (
          <div className="no-print mt-4 flex items-start gap-3 px-5 py-4 bg-[#FFFBEB] dark:bg-[#211A07] rounded-xl border border-[#FDE68A]/40 dark:border-[#78350F] max-w-[680px] mx-auto">
            <span className="text-[16px] shrink-0">💡</span>
            <p className="text-[12px] text-[#92400E] dark:text-[#FCD34D] leading-relaxed">
              <strong>Conseil :</strong> Relisez et adaptez le ton à l'entreprise avant d'envoyer.
              Les lettres personnalisées ont 3× plus de chances d'obtenir une réponse.
            </p>
          </div>
        )}
      </div>
    </>
  )
}

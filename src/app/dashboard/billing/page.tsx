'use client'
import { useState, useEffect } from 'react'
import { Check, Zap, X } from 'lucide-react'
import api from '@/lib/api'

const CANCEL_REASONS = [
  'Trop cher',
  'Je n\'utilise pas assez JobPilot',
  'J\'ai trouvé un emploi 🎉',
  'Fonctionnalités manquantes',
  'Je préfère un autre outil',
  'Autre',
]

const FREE_FEATURES = [
  { text: '3 analyses CV par mois', included: true },
  { text: '5 lettres de motivation par mois', included: true },
  { text: '10 compatibilités CV × Offre par mois', included: true },
  { text: 'Offres des 7 derniers jours', included: true },
  { text: 'Offres des 30 derniers jours', included: false },
  { text: 'Génération IA illimitée', included: false },
  { text: 'Export PDF illimité', included: false },
  { text: 'Modèle IA prioritaire', included: false },
]

const PLUS_FEATURES = [
  { text: 'Analyses CV illimitées', included: true },
  { text: 'Lettres de motivation illimitées', included: true },
  { text: 'Compatibilités CV × Offre illimitées', included: true },
  { text: 'Offres des 30 derniers jours', included: true },
  { text: 'Génération IA illimitée', included: true },
  { text: 'Export PDF illimité', included: true },
  { text: 'Modèle IA prioritaire', included: true },
  { text: 'Support prioritaire', included: true },
]

interface BillingStatus {
  tier: string
  stripe_subscription_id: string | null
  subscription_ends_at: string | null
  usage: {
    cv_analysis: { used: number; limit: number | null }
    letter_generation: { used: number; limit: number | null }
    job_match: { used: number; limit: number | null }
  }
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  if (limit === null) return (
    <div className="flex items-center justify-between py-2 border-b border-[#F0EFEB] dark:border-[#2A2A2A] last:border-0">
      <span className="text-[13px] text-[#555] dark:text-[#AAA]">{label}</span>
      <span className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Illimité</span>
    </div>
  )
  const pct = Math.min((used / limit) * 100, 100)
  const color = pct >= 100 ? '#DC2626' : pct >= 70 ? '#EA580C' : '#059669'
  return (
    <div className="py-2 border-b border-[#F0EFEB] dark:border-[#2A2A2A] last:border-0">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[13px] text-[#555] dark:text-[#AAA]">{label}</span>
        <span className="text-[12px] font-medium" style={{ color }}>
          {used} / {limit}
        </span>
      </div>
      <div className="h-1.5 bg-[#F0EFEB] dark:bg-[#2A2A2A] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

function CancelModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: (reason: string, comment: string) => void }) {
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="w-full max-w-[440px] bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] overflow-hidden">
        <div className="p-6 border-b border-[#F0EFEB] dark:border-[#2A2A2A]">
          <div className="text-[40px] text-center mb-3">😢</div>
          <h2 className="text-[18px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] text-center mb-1">
            On est tristes de vous voir partir
          </h2>
          <p className="text-[13px] text-[#888] text-center">
            Votre abonnement restera actif jusqu'à la fin de la période en cours.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <p className="text-[13px] font-medium text-[#555] dark:text-[#AAA] mb-2">
              Pourquoi annulez-vous ?
            </p>
            <div className="space-y-2">
              {CANCEL_REASONS.map(r => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border text-[13px] transition-all ${
                    reason === r
                      ? 'border-[#1A1A1A] dark:border-[#F0EFEB] bg-[#F7F7F5] dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] font-medium'
                      : 'border-[#E8E4DC] dark:border-[#2A2A2A] text-[#555] dark:text-[#AAA] hover:border-[#AAA]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <textarea
            placeholder="Un commentaire ? (optionnel)"
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={2}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[13px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] resize-none placeholder:text-[#BBB] dark:placeholder:text-[#555]"
          />

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[13px] font-medium text-[#555] dark:text-[#AAA] hover:border-[#AAA] transition-colors"
            >
              Garder Pilot+
            </button>
            <button
              onClick={() => reason && onConfirm(reason, comment)}
              disabled={!reason}
              className="flex-1 py-2.5 rounded-full bg-[#DC2626] text-white text-[13px] font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            >
              Confirmer l'annulation
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BillingPage() {
  const [status, setStatus] = useState<BillingStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [upgrading, setUpgrading] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    // Handle Stripe redirect params
    const params = new URLSearchParams(window.location.search)
    if (params.get('success') === '1') {
      setSuccessMsg('🎉 Bienvenue dans Pilot+ ! Votre abonnement est actif.')
      window.history.replaceState({}, '', '/dashboard/billing')
    }
    if (params.get('cancelled') === '1') {
      window.history.replaceState({}, '', '/dashboard/billing')
    }

    api.get('/billing/status')
      .then(res => setStatus(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleUpgrade = async () => {
    setUpgrading(true)
    setErrorMsg('')
    try {
      const res = await api.post('/billing/checkout')
      window.location.href = res.data.checkout_url
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (detail === 'stripe_not_configured') {
        setErrorMsg('Stripe n\'est pas encore configuré. Ajoutez STRIPE_SECRET_KEY dans le .env.')
      } else if (detail === 'already_subscribed') {
        setErrorMsg('Vous êtes déjà abonné à Pilot+.')
      } else {
        setErrorMsg('Une erreur est survenue. Réessayez.')
      }
    } finally {
      setUpgrading(false)
    }
  }

  const handleCancelConfirm = async (reason: string, comment: string) => {
    setCancelling(true)
    setShowCancelModal(false)
    try {
      // Save feedback
      await api.post('/billing/cancel-feedback', { reason, comment }).catch(() => {})
      // Cancel via portal
      const res = await api.post('/billing/portal')
      window.location.href = res.data.portal_url
    } catch (err: any) {
      const detail = err.response?.data?.detail
      if (detail === 'stripe_not_configured') {
        setErrorMsg('Stripe n\'est pas encore configuré.')
      } else {
        setErrorMsg('Une erreur est survenue. Réessayez.')
      }
    } finally {
      setCancelling(false)
    }
  }

  const isPilotPlus = status?.tier === 'pilot_plus'

  if (loading) return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="h-6 w-48 bg-[#F0EFEB] dark:bg-[#2A2A2A] rounded animate-pulse mb-2" />
      <div className="h-4 w-64 bg-[#F0EFEB] dark:bg-[#2A2A2A] rounded animate-pulse" />
    </div>
  )

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-[32px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight mb-1">Abonnement</h1>
        <p className="text-[14px] text-[#888]">Gérez votre plan et votre utilisation.</p>
      </div>

      {successMsg && (
        <div className="bg-[#ECFDF5] dark:bg-[#0F2419] text-[#065F46] dark:text-[#6EE7B7] border border-[#6EE7B7]/30 rounded-xl px-4 py-3 text-[13px] mb-5">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-[#FEF2F2] dark:bg-[#2A1010] text-[#991B1B] dark:text-[#F87171] border border-[#FECACA] dark:border-[#7F1D1D] rounded-xl px-4 py-3 text-[13px] mb-5">
          {errorMsg}
        </div>
      )}

      {/* Current plan badge */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-5 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPilotPlus ? 'accent-bg' : 'bg-[#F0EFEB] dark:bg-[#2A2A2A]'}`}>
            <Zap size={18} className={isPilotPlus ? 'text-white' : 'text-[#888]'} />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">
              Plan {isPilotPlus ? 'Pilot+' : 'Gratuit'}
            </p>
            {isPilotPlus && status?.subscription_ends_at && (
              <p className="text-[12px] text-[#888]">
                Renouvellement le {new Date(status.subscription_ends_at).toLocaleDateString('fr-FR')}
              </p>
            )}
            {!isPilotPlus && (
              <p className="text-[12px] text-[#888]">Limité — passez à Pilot+ pour tout débloquer</p>
            )}
          </div>
        </div>
        {isPilotPlus ? (
          <button
            onClick={() => setShowCancelModal(true)}
            disabled={cancelling}
            className="text-[12px] text-[#888] hover:text-[#DC2626] transition-colors disabled:opacity-50"
          >
            {cancelling ? 'En cours…' : 'Annuler'}
          </button>
        ) : (
          <button
            onClick={handleUpgrade}
            disabled={upgrading}
            className="px-4 py-2 rounded-full accent-bg text-white text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {upgrading ? 'Redirection…' : 'Passer à Pilot+ →'}
          </button>
        )}
      </div>

      {/* Usage this month (free only) */}
      {!isPilotPlus && status?.usage && (
        <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] mb-5 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F0EFEB] dark:border-[#2A2A2A]">
            <h2 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">Utilisation ce mois-ci</h2>
          </div>
          <div className="px-5 py-2">
            <UsageBar label="Analyses CV" used={status.usage.cv_analysis.used} limit={status.usage.cv_analysis.limit} />
            <UsageBar label="Lettres de motivation" used={status.usage.letter_generation.used} limit={status.usage.letter_generation.limit} />
            <UsageBar label="Compatibilités CV × Offre" used={status.usage.job_match.used} limit={status.usage.job_match.limit} />
          </div>
        </div>
      )}

      {/* Plan comparison */}
      <div className="grid grid-cols-2 gap-4">
        {/* Free */}
        <div className={`bg-white dark:bg-[#161616] rounded-2xl border p-5 ${!isPilotPlus ? 'border-[#1A1A1A] dark:border-[#F0EFEB]' : 'border-[#E8E4DC] dark:border-[#2A2A2A]'}`}>
          <div className="mb-4">
            <p className="text-[13px] font-semibold text-[#888] uppercase tracking-wide mb-1">Gratuit</p>
            <p className="text-[28px] font-bold text-[#1A1A1A] dark:text-[#F0EFEB]">0€</p>
            <p className="text-[11px] text-[#888]">pour toujours</p>
          </div>
          <ul className="space-y-2">
            {FREE_FEATURES.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                {f.included
                  ? <Check size={13} className="text-[#059669] mt-0.5 shrink-0" />
                  : <X size={13} className="text-[#BBB] mt-0.5 shrink-0" />
                }
                <span className={`text-[12.5px] ${f.included ? 'text-[#555] dark:text-[#AAA]' : 'text-[#BBB] dark:text-[#555]'}`}>
                  {f.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pilot+ */}
        <div className={`rounded-2xl border p-5 relative overflow-hidden ${isPilotPlus ? 'border-[var(--accent)]' : 'border-[#E8E4DC] dark:border-[#2A2A2A]'} bg-white dark:bg-[#161616]`}>
          {!isPilotPlus && (
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full accent-bg text-white text-[10px] font-semibold">
              Recommandé
            </div>
          )}
          <div className="mb-4">
            <p className="text-[13px] font-semibold accent-text uppercase tracking-wide mb-1">Pilot+</p>
            <p className="text-[28px] font-bold text-[#1A1A1A] dark:text-[#F0EFEB]">
              ?€<span className="text-[14px] font-normal text-[#888]">/mois</span>
            </p>
            <p className="text-[11px] text-[#888]">prix à définir</p>
          </div>
          <ul className="space-y-2">
            {PLUS_FEATURES.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <Check size={13} className="accent-text mt-0.5 shrink-0" />
                <span className="text-[12.5px] text-[#555] dark:text-[#AAA]">{f.text}</span>
              </li>
            ))}
          </ul>
          {!isPilotPlus && (
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full mt-5 py-2.5 rounded-full accent-bg text-white text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {upgrading ? 'Redirection…' : 'Passer à Pilot+ →'}
            </button>
          )}
        </div>
      </div>

      {showCancelModal && (
        <CancelModal
          onClose={() => setShowCancelModal(false)}
          onConfirm={handleCancelConfirm}
        />
      )}
    </div>
  )
}

'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Search, Filter, ExternalLink, FileText, Trash2,
  ChevronDown, MapPin, Building2,
} from 'lucide-react'
import api from '@/lib/api'
import { toast } from '@/lib/toast'

interface Application {
  id: string
  job_offer_id: string
  status: 'pending' | 'applied' | 'interview' | 'offer' | 'rejected'
  ats_score?: number
  cover_letter?: string
  job_title?: string
  company?: string
  location?: string
  contract_type?: string
  job_url?: string
  applied_at?: string
  created_at?: string
}

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  pending:   { label: 'À postuler', cls: 'bg-[#F3F4F6] text-[#6B7280]' },
  applied:   { label: 'Postulé',   cls: 'bg-[#DBEAFE] text-[#1D4ED8]' },
  interview: { label: 'Entretien', cls: 'bg-[#EDE9FE] text-[#4338CA]' },
  offer:     { label: 'Offre',     cls: 'bg-[#DCFCE7] text-[#15803D]' },
  rejected:  { label: 'Refusé',    cls: 'bg-[#FEE2E2] text-[#B91C1C]' },
}

function ATSBadge({ score }: { score?: number }) {
  if (score == null) return <span className="text-[11px] text-[#9CA3AF]">—</span>
  const cls =
    score >= 75 ? 'bg-[#DCFCE7] text-[#15803D]'
    : score >= 50 ? 'bg-[#FEF9C3] text-[#854D0E]'
    : 'bg-[#FEE2E2] text-[#B91C1C]'
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${cls}`}>
      {score}%
    </span>
  )
}

export default function CandidaturesPage() {
  const router = useRouter()
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterAts, setFilterAts] = useState('all')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    api.get('/applications/')
      .then(r => setApps(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (jobOfferId: string, newStatus: string) => {
    setUpdatingId(jobOfferId)
    const prev = [...apps]
    setApps(apps.map(a =>
      a.job_offer_id === jobOfferId ? { ...a, status: newStatus as Application['status'] } : a
    ))
    try {
      await api.patch(`/applications/${jobOfferId}/status`, { status: newStatus })
    } catch {
      setApps(prev)
      toast.error('Impossible de mettre à jour le statut.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async (appId: string) => {
    if (!confirm('Supprimer cette candidature ?')) return
    const prev = [...apps]
    setApps(apps.filter(a => a.id !== appId))
    try {
      await api.delete(`/applications/${appId}`)
      toast.success('Candidature supprimée.')
    } catch {
      setApps(prev)
      toast.error('Impossible de supprimer.')
    }
  }

  // ── Filters ─────────────────────────────────────────────────────────────────
  const filtered = apps.filter(a => {
    if (filterStatus !== 'all' && a.status !== filterStatus) return false
    if (filterAts === 'high' && (a.ats_score == null || a.ats_score < 75)) return false
    if (filterAts === 'mid' && (a.ats_score == null || a.ats_score < 50 || a.ats_score >= 75)) return false
    if (filterAts === 'low' && (a.ats_score == null || a.ats_score >= 50)) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      if (![a.job_title, a.company, a.location].some(f => f?.toLowerCase().includes(q))) return false
    }
    return true
  })

  const counts = {
    all: apps.length,
    pending: apps.filter(a => a.status === 'pending').length,
    applied: apps.filter(a => a.status === 'applied').length,
    interview: apps.filter(a => a.status === 'interview').length,
    offer: apps.filter(a => a.status === 'offer').length,
    rejected: apps.filter(a => a.status === 'rejected').length,
  }

  return (
    <div className="px-6 py-7 max-w-[1200px] mx-auto space-y-6">

      {/* ── Header ── */}
      <div>
        <h1 className="font-serif text-[24px] text-[#1A1A1A] dark:text-[#F0EFEB]">
          Candidatures
        </h1>
        <p className="text-[13px] text-[#9CA3AF] mt-1">
          {apps.length} candidature{apps.length !== 1 ? 's' : ''} au total
        </p>
      </div>

      {/* ── Status tabs ── */}
      <div className="flex items-center gap-1 flex-wrap">
        {[
          { id: 'all', label: 'Toutes', count: counts.all },
          { id: 'pending', label: 'À postuler', count: counts.pending },
          { id: 'applied', label: 'Postulées', count: counts.applied },
          { id: 'interview', label: 'Entretiens', count: counts.interview },
          { id: 'offer', label: 'Offres', count: counts.offer },
          { id: 'rejected', label: 'Refusées', count: counts.rejected },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={[
              'flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[12.5px] font-medium transition-all',
              filterStatus === tab.id
                ? 'bg-[#4338CA] text-white'
                : 'bg-white dark:bg-[#141418] border border-[#E5E5E2] dark:border-[#1E1E2E] text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0]',
            ].join(' ')}
          >
            {tab.label}
            <span className={[
              'text-[10px] px-1.5 py-0.5 rounded-full',
              filterStatus === tab.id
                ? 'bg-white/20 text-white'
                : 'bg-[#F3F4F6] dark:bg-[#1E1E2E] text-[#9CA3AF]',
            ].join(' ')}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Filters bar ── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm bg-white dark:bg-[#141418] border border-[#E5E5E2] dark:border-[#1E1E2E] rounded-xl px-3 py-2 focus-within:border-[#4338CA]/50 focus-within:ring-2 focus-within:ring-[#4338CA]/10 transition-all">
          <Search size={13} className="text-[#9CA3AF] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un poste, entreprise..."
            className="flex-1 bg-transparent text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#9CA3AF] outline-none"
          />
        </div>

        {/* ATS filter */}
        <div className="relative">
          <select
            value={filterAts}
            onChange={e => setFilterAts(e.target.value)}
            className="appearance-none bg-white dark:bg-[#141418] border border-[#E5E5E2] dark:border-[#1E1E2E] rounded-xl px-4 py-2 pr-8 text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] outline-none focus:border-[#4338CA]/50 cursor-pointer"
          >
            <option value="all">Tous les scores ATS</option>
            <option value="high">ATS élevé (&gt;75%)</option>
            <option value="mid">ATS moyen (50-75%)</option>
            <option value="low">ATS faible (&lt;50%)</option>
          </select>
          <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none" />
        </div>

        <p className="text-[12px] text-[#9CA3AF] ml-auto">
          {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* ── Table ── */}
      <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E5E5E2] dark:border-[#1E1E2E] overflow-hidden">

        {/* Header */}
        <div className="grid grid-cols-[1fr_150px_120px_80px_140px_100px] gap-3 px-5 py-3 text-[10.5px] font-semibold text-[#9CA3AF] uppercase tracking-wider border-b border-[#E5E5E2] dark:border-[#1E1E2E] bg-[#F9F9F7] dark:bg-[#1A1A20]">
          <span>Poste</span>
          <span>Entreprise</span>
          <span>Lieu</span>
          <span>ATS</span>
          <span>Statut</span>
          <span className="text-right">Actions</span>
        </div>

        {/* Rows */}
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-14 rounded-xl bg-[#F9F9F7] dark:bg-[#1E1E2E] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[40px] mb-3">📭</p>
            <p className="text-[14px] font-medium text-[#6B7280]">
              {search || filterStatus !== 'all' || filterAts !== 'all'
                ? 'Aucune candidature pour ces filtres'
                : 'Aucune candidature pour le moment'}
            </p>
            <p className="text-[12px] text-[#9CA3AF] mt-1">
              {search || filterStatus !== 'all' || filterAts !== 'all'
                ? 'Modifiez vos filtres pour voir plus de résultats.'
                : 'Importez une offre depuis le dashboard.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E1E2E]">
            {filtered.map(app => {
              const date = app.created_at
                ? new Date(app.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: '2-digit' })
                : '—'
              const st = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending
              return (
                <div
                  key={app.id}
                  className="grid grid-cols-[1fr_150px_120px_80px_140px_100px] gap-3 items-center px-5 py-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1A1A25] transition-colors group"
                >
                  {/* Poste */}
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] truncate">
                      {app.job_title || '—'}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {app.contract_type && (
                        <span className="text-[10px] text-[#9CA3AF]">{app.contract_type}</span>
                      )}
                      <span className="text-[10px] text-[#9CA3AF]">{date}</span>
                    </div>
                  </div>

                  {/* Entreprise */}
                  <p className="text-[12.5px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                    {app.company || '—'}
                  </p>

                  {/* Lieu */}
                  <p className="text-[12.5px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                    {app.location || '—'}
                  </p>

                  {/* ATS */}
                  <ATSBadge score={app.ats_score} />

                  {/* Statut */}
                  <div onClick={e => e.stopPropagation()}>
                    <select
                      value={app.status}
                      disabled={updatingId === app.job_offer_id}
                      onChange={e => handleStatusChange(app.job_offer_id, e.target.value)}
                      className={[
                        'appearance-none border rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium outline-none cursor-pointer transition-all w-full',
                        'focus:ring-2 focus:ring-[#4338CA]/10',
                        st.cls,
                        'border-transparent',
                      ].join(' ')}
                    >
                      <option value="pending">À postuler</option>
                      <option value="applied">Postulé</option>
                      <option value="interview">Entretien</option>
                      <option value="offer">Offre</option>
                      <option value="rejected">Refusé</option>
                    </select>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <Link
                      href={`/dashboard/jobs/${app.job_offer_id}/letter`}
                      className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#4338CA] hover:bg-[#EDE9FE] transition-colors"
                      title="Lettre de motivation"
                    >
                      <FileText size={13} />
                    </Link>
                    {app.job_url && (
                      <a
                        href={app.job_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:bg-[#F9F9F7] dark:hover:bg-[#1E1E2E] transition-colors"
                        title="Voir l'offre"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(app.id)}
                      className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

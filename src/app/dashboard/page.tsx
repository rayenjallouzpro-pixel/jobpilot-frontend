'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Briefcase, Send, Target, FileText,
  TrendingUp, TrendingDown, Zap, ExternalLink,
  ChevronLeft, ChevronRight, CheckCircle2, Clock, Trophy, XCircle,
} from 'lucide-react'
import api from '@/lib/api'

interface Job {
  id: string
  title: string
  company: string
  location: string
  contract_type?: string
  ats_score?: number
  created_at?: string
  letter_generated?: boolean
}

interface Stats {
  jobs_today: number
  jobs_yesterday?: number
  applications_sent: number
  applications_change?: number
  avg_ats_score: number
  letters_generated: number
  letters_change?: number
  status_counts?: {
    applied: number
    interview: number
    offer: number
    rejected: number
  }
}

const PAGE_SIZE = 10

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80 ? 'bg-[#ECFDF5] text-[#059669] dark:bg-[#0F2419] dark:text-[#34D399]'
    : score >= 60 ? 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#211A07] dark:text-[#FCD34D]'
    : 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1010] dark:text-[#F87171]'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${color}`}>
      {score}%
    </span>
  )
}

function TrendBadge({ value }: { value?: number }) {
  if (value == null) return null
  const up = value >= 0
  return (
    <span className={[
      'inline-flex items-center gap-0.5 text-[11px] font-medium',
      up ? 'text-[#059669]' : 'text-[#DC2626]',
    ].join(' ')}>
      {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {up ? '+' : ''}{value}%
    </span>
  )
}

export default function Dashboard() {
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [stats, setStats] = useState<Stats>({
    jobs_today: 0,
    applications_sent: 0,
    avg_ats_score: 0,
    letters_generated: 0,
  })
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [searchMsg, setSearchMsg] = useState('')
  const [page, setPage] = useState(1)
  const [searchFilter, setSearchFilter] = useState('')

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  useEffect(() => {
    Promise.all([
      api.get('/jobs/today').catch(() => ({ data: [] })),
      api.get('/applications/stats').catch(() => ({ data: {} })),
      api.get('/profile/me').catch(() => ({ data: {} })),
    ]).then(([jobsRes, statsRes, profileRes]) => {
      setJobs(jobsRes.data ?? [])
      if (statsRes.data && Object.keys(statsRes.data).length > 0) {
        setStats(prev => ({ ...prev, ...statsRes.data }))
      }
      const name = profileRes.data?.full_name || profileRes.data?.email || ''
      setUserName(name.split(' ')[0])
    }).finally(() => setLoading(false))
  }, [])

  const handleTriggerSearch = async () => {
    setSearching(true)
    setSearchMsg('')
    try {
      await api.post('/jobs/trigger-daily-search')
      setSearchMsg('Recherche lancée ! Les nouvelles offres arrivent dans quelques instants.')
      // Refresh jobs after 3 seconds
      setTimeout(() => {
        api.get('/jobs/today').then(res => setJobs(res.data ?? []))
        setSearchMsg('')
      }, 3000)
    } catch {
      setSearchMsg('Erreur lors du lancement de la recherche.')
    } finally {
      setSearching(false)
    }
  }

  const STAT_CARDS = [
    {
      label: 'Nouvelles offres',
      sublabel: "aujourd'hui",
      value: stats.jobs_today || jobs.length,
      trend: stats.jobs_yesterday != null
        ? Math.round(((stats.jobs_today - stats.jobs_yesterday) / Math.max(stats.jobs_yesterday, 1)) * 100)
        : undefined,
      icon: Briefcase,
      accent: '#7C3AED',
      bg: 'bg-[#F5F3FF] dark:bg-[#1A1525]',
      iconBg: 'bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20',
      iconColor: 'text-[#7C3AED] dark:text-[#A78BFA]',
    },
    {
      label: 'Candidatures',
      sublabel: 'envoyées',
      value: stats.applications_sent,
      trend: stats.applications_change,
      icon: Send,
      accent: '#059669',
      bg: 'bg-[#F0FDF4] dark:bg-[#0A1F14]',
      iconBg: 'bg-[#059669]/10 dark:bg-[#059669]/20',
      iconColor: 'text-[#059669] dark:text-[#34D399]',
    },
    {
      label: 'Score ATS moyen',
      sublabel: 'de compatibilité',
      value: stats.avg_ats_score ? `${stats.avg_ats_score}%` : '—',
      icon: Target,
      accent: '#D97706',
      bg: 'bg-[#FFFBEB] dark:bg-[#1A1508]',
      iconBg: 'bg-[#D97706]/10 dark:bg-[#D97706]/20',
      iconColor: 'text-[#D97706] dark:text-[#FCD34D]',
    },
    {
      label: 'Lettres générées',
      sublabel: 'ce mois',
      value: stats.letters_generated,
      trend: stats.letters_change,
      icon: FileText,
      accent: '#0EA5E9',
      bg: 'bg-[#F0F9FF] dark:bg-[#071A24]',
      iconBg: 'bg-[#0EA5E9]/10 dark:bg-[#0EA5E9]/20',
      iconColor: 'text-[#0EA5E9] dark:text-[#38BDF8]',
    },
  ]

  // Filter + paginate jobs
  const filtered = jobs.filter(j =>
    !searchFilter ||
    [j.title, j.company, j.location].some(f =>
      f?.toLowerCase().includes(searchFilter.toLowerCase())
    )
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="px-6 py-7 max-w-6xl mx-auto space-y-7">

      {/* ── GREETING + CTA ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[12px] text-[#94A3B8] capitalize mb-1">{today}</p>
          <h1 className="text-[26px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight tracking-tight">
            {userName ? `Bonjour, ${userName} 👋` : 'Bonjour 👋'}
          </h1>
          <p className="text-[13px] text-[#94A3B8] mt-0.5">
            Voici un aperçu de votre recherche d'emploi.
          </p>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          <button
            onClick={handleTriggerSearch}
            disabled={searching}
            className={[
              'flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-medium transition-all duration-150',
              searching
                ? 'bg-[#7C3AED]/50 text-white cursor-wait'
                : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-sm shadow-[#7C3AED]/30 hover:shadow-md hover:shadow-[#7C3AED]/30',
            ].join(' ')}
          >
            <Zap size={14} />
            {searching ? 'Recherche…' : 'Rechercher maintenant'}
          </button>
          {searchMsg && (
            <p className={[
              'text-[11px] max-w-[240px] text-right',
              searchMsg.includes('Erreur') ? 'text-[#EF4444]' : 'text-[#059669]',
            ].join(' ')}>
              {searchMsg}
            </p>
          )}
        </div>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.icon
          return (
            <div
              key={i}
              className={`${card.bg} rounded-2xl p-4 border border-black/5 dark:border-white/5`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg ${card.iconBg} flex items-center justify-center`}>
                  <Icon size={15} className={card.iconColor} />
                </div>
                <TrendBadge value={card.trend} />
              </div>
              <div className="text-[26px] font-bold text-[#1A1A1A] dark:text-[#F0EFEB] leading-none mb-1">
                {loading ? (
                  <div className="h-7 w-14 bg-black/8 dark:bg-white/8 rounded-lg animate-pulse" />
                ) : card.value}
              </div>
              <p className="text-[11.5px] text-[#64748B] dark:text-[#475569] leading-tight">
                <span className="font-medium text-[#475569] dark:text-[#64748B]">{card.label}</span>
                <br />{card.sublabel}
              </p>
            </div>
          )
        })}
      </div>

      {/* ── JOBS TABLE ── */}
      <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] overflow-hidden">
        {/* Table header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E8F0] dark:border-[#1E1E2E]">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">
              Offres disponibles
            </h2>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              {filtered.length} offre{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Filtrer..."
              value={searchFilter}
              onChange={e => { setSearchFilter(e.target.value); setPage(1) }}
              className="w-[160px] px-3 py-1.5 rounded-lg text-[12px] bg-[#F8F8F6] dark:bg-[#1E1E2E] border border-[#E8E8F0] dark:border-[#2A2A3A] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
            />
            <Link
              href="/dashboard/jobs"
              className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#7C3AED]/10 transition-colors"
            >
              Voir tout →
            </Link>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-12 rounded-xl bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse" />
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-[40px] mb-3">💼</div>
            <p className="text-[14px] font-medium text-[#475569] dark:text-[#64748B] mb-1">
              {searchFilter ? 'Aucune offre correspondante' : 'Les offres arrivent chaque matin à 7h'}
            </p>
            <p className="text-[12px] text-[#94A3B8]">
              {searchFilter ? 'Essayez un autre mot-clé.' : 'Cliquez sur « Rechercher maintenant » pour lancer une recherche.'}
            </p>
          </div>
        ) : (
          <>
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_160px_140px_90px_90px_140px] gap-3 px-5 py-2.5 text-[10.5px] font-semibold text-[#94A3B8] uppercase tracking-wider border-b border-[#F1F5F9] dark:border-[#1E1E2E]">
              <span>Poste</span>
              <span>Entreprise</span>
              <span>Lieu</span>
              <span>Score ATS</span>
              <span>Date</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E1E2E]">
              {paginated.map((job, i) => {
                const date = job.created_at
                  ? new Date(job.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
                  : '—'
                return (
                  <div
                    key={job.id || i}
                    onClick={() => router.push(`/dashboard/jobs?select=${job.id}`)}
                    className="grid grid-cols-[1fr_160px_140px_90px_90px_140px] gap-3 items-center px-5 py-3.5 hover:bg-[#F8F8FF] dark:hover:bg-[#1A1A25] transition-colors group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] truncate">
                        {job.title}
                      </p>
                      {job.contract_type && (
                        <span className="text-[10px] text-[#94A3B8]">{job.contract_type}</span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#64748B] dark:text-[#475569] truncate">{job.company}</p>
                    <p className="text-[12px] text-[#64748B] dark:text-[#475569] truncate">{job.location}</p>
                    <div>
                      {job.ats_score != null ? (
                        <ScoreBadge score={job.ats_score} />
                      ) : (
                        <span className="text-[11px] text-[#CBD5E1]">—</span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">{date}</p>
                    <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                      {job.letter_generated ? (
                        <button
                          onClick={() => router.push(`/dashboard/jobs/${job.id}/letter`)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F0FDF4] dark:bg-[#0A1F14] text-[#059669] dark:text-[#34D399] hover:bg-[#DCFCE7] dark:hover:bg-[#0F2419] transition-colors"
                        >
                          ✓ Voir LM
                        </button>
                      ) : (
                        <button
                          onClick={() => router.push(`/dashboard/jobs?select=${job.id}&generate=1`)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#7C3AED]/20 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          Générer LM
                        </button>
                      )}
                      <button
                        onClick={() => router.push(`/dashboard/jobs?select=${job.id}`)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-all opacity-0 group-hover:opacity-100"
                        title="Voir l'offre"
                      >
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-[#F1F5F9] dark:border-[#1E1E2E]">
                <p className="text-[11px] text-[#94A3B8]">
                  Page {page} / {totalPages}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const p = i + 1
                    return (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={[
                          'w-7 h-7 rounded-lg text-[12px] font-medium transition-colors',
                          page === p
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E]',
                        ].join(' ')}
                      >
                        {p}
                      </button>
                    )
                  })}
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── SUIVI CANDIDATURES ── */}
      {(stats.status_counts && Object.values(stats.status_counts).some(v => v > 0)) && (
        <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">
              Suivi des candidatures
            </h2>
            <Link
              href="/dashboard/applications"
              className="text-[12px] text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
            >
              Voir tout →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'applied',   label: 'Postulé',   Icon: CheckCircle2, color: 'text-[#4F46E5]', bg: 'bg-[#EEF2FF] dark:bg-[#1E1A3A]' },
              { key: 'interview', label: 'Entretien', Icon: Clock,        color: 'text-[#7C3AED]', bg: 'bg-[#F5F3FF] dark:bg-[#1A1525]' },
              { key: 'offer',     label: 'Offre',     Icon: Trophy,       color: 'text-[#059669]', bg: 'bg-[#F0FDF4] dark:bg-[#0A1F14]' },
              { key: 'rejected',  label: 'Refusé',    Icon: XCircle,      color: 'text-[#DC2626]', bg: 'bg-[#FEF2F2] dark:bg-[#2A1010]' },
            ].map(({ key, label, Icon, color, bg }) => {
              const count = stats.status_counts?.[key as keyof typeof stats.status_counts] ?? 0
              return (
                <Link
                  key={key}
                  href="/dashboard/applications"
                  className={`${bg} rounded-xl p-3.5 border border-black/5 dark:border-white/5 hover:opacity-80 transition-opacity`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon size={14} className={color} />
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-[#475569]">{label}</span>
                  </div>
                  <p className={`text-[24px] font-bold leading-none ${color}`}>{count}</p>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* ── QUICK ACTIONS ── */}
      <div className="flex flex-wrap gap-2 pb-6">
        <Link
          href="/dashboard/cv"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#141418] border border-[#E8E8F0] dark:border-[#1E1E2E] text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] hover:border-[#7C3AED]/40 hover:text-[#7C3AED] dark:hover:text-[#A78BFA] transition-all"
        >
          📤 Analyser mon CV
        </Link>
        <Link
          href="/dashboard/applications"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#141418] border border-[#E8E8F0] dark:border-[#1E1E2E] text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] hover:border-[#7C3AED]/40 hover:text-[#7C3AED] dark:hover:text-[#A78BFA] transition-all"
        >
          📋 Mes candidatures
        </Link>
        <Link
          href="/dashboard/profile"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#141418] border border-[#E8E8F0] dark:border-[#1E1E2E] text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] hover:border-[#7C3AED]/40 hover:text-[#7C3AED] dark:hover:text-[#A78BFA] transition-all"
        >
          👤 Compléter mon profil
        </Link>
      </div>
    </div>
  )
}

'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2, Link2, Briefcase, Send, Target, Trophy,
  LayoutGrid, List, ExternalLink, X,
  FileText, MapPin, Building2, ChevronRight,
  Sparkles, AlertCircle,
} from 'lucide-react'
import api from '@/lib/api'
import { toast } from '@/lib/toast'

// ── Types ─────────────────────────────────────────────────────────────────────
interface Application {
  id: string
  job_offer_id: string
  status: 'pending' | 'applied' | 'interview' | 'offer' | 'rejected'
  ats_score?: number
  cover_letter?: string
  notes?: string
  job_title?: string
  company?: string
  location?: string
  contract_type?: string
  job_url?: string
  applied_at?: string
  created_at?: string
}

// ── Kanban columns config ──────────────────────────────────────────────────────
const COLUMNS = [
  {
    id: 'pending',
    label: 'À postuler',
    dotColor: '#6B7280',
    headerBg: '#F3F4F6',
    headerText: '#6B7280',
    darkHeaderBg: '#1E1E2E',
    emptyText: 'Importez une offre pour commencer',
  },
  {
    id: 'applied',
    label: 'Postulé',
    dotColor: '#2563EB',
    headerBg: '#DBEAFE',
    headerText: '#1D4ED8',
    darkHeaderBg: '#0F1A2E',
    emptyText: 'Les offres postulées arrivent ici',
  },
  {
    id: 'interview',
    label: 'Entretien',
    dotColor: '#4338CA',
    headerBg: '#EDE9FE',
    headerText: '#4338CA',
    darkHeaderBg: '#1A1525',
    emptyText: 'Vos entretiens planifiés',
  },
  {
    id: 'offer',
    label: 'Offre reçue',
    dotColor: '#15803D',
    headerBg: '#DCFCE7',
    headerText: '#15803D',
    darkHeaderBg: '#0F2419',
    emptyText: 'Félicitations pour vos offres',
  },
] as const

// ── ATS Badge ─────────────────────────────────────────────────────────────────
function ATSBadge({ score }: { score?: number }) {
  if (score == null) return (
    <span className="text-[10px] text-[#9CA3AF]">—</span>
  )
  const cls =
    score >= 75
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : score >= 50
      ? 'bg-[#FEF9C3] text-[#854D0E]'
      : 'bg-[#FEE2E2] text-[#B91C1C]'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${cls}`}>
      {score}%
    </span>
  )
}

// ── Kanban Card ───────────────────────────────────────────────────────────────
function KanbanCard({
  app,
  dragging,
  onClick,
  onDragStart,
  onDragEnd,
}: {
  app: Application
  dragging: boolean
  onClick: () => void
  onDragStart: () => void
  onDragEnd: () => void
}) {
  const date = app.created_at
    ? new Date(app.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
    : null

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={[
        'bg-white dark:bg-[#1A1A20] border rounded-xl p-3.5 cursor-pointer',
        'transition-all duration-150 group select-none',
        dragging
          ? 'opacity-40 scale-95 border-[#4338CA]/50'
          : 'border-[#E5E5E2] dark:border-[#2A2A3A] hover:border-[#4338CA]/40 hover:shadow-sm hover:shadow-[#4338CA]/5',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] leading-tight truncate">
            {app.job_title || 'Poste sans titre'}
          </p>
          <p className="text-[11.5px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate">
            {app.company || '—'}
          </p>
        </div>
        <ATSBadge score={app.ats_score} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
          {app.location && (
            <span className="flex items-center gap-1 text-[10.5px] text-[#9CA3AF] truncate">
              <MapPin size={9} />
              {app.location}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {app.cover_letter && (
            <span className="text-[9px] bg-[#DCFCE7] text-[#15803D] px-1.5 py-0.5 rounded-full font-medium">
              LM ✓
            </span>
          )}
          {date && <span className="text-[10px] text-[#9CA3AF]">{date}</span>}
        </div>
      </div>
    </div>
  )
}

// ── Slide Panel ───────────────────────────────────────────────────────────────
function SlidePanel({
  app,
  onClose,
  onStatusChange,
}: {
  app: Application
  onClose: () => void
  onStatusChange: (jobOfferId: string, status: string) => Promise<void>
}) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')

  const handleGenerate = async () => {
    setGenerating(true)
    setGenError('')
    try {
      await api.post(`/jobs/${app.job_offer_id}/generate-letter`)
      toast.success('Lettre générée ! Consultez-la via le bouton ci-dessous.')
      router.refresh()
    } catch {
      setGenError('Erreur de génération. Vérifiez votre profil et CV.')
    } finally {
      setGenerating(false)
    }
  }

  const STATUS_OPTIONS = [
    { value: 'pending', label: 'À postuler' },
    { value: 'applied', label: 'Postulé' },
    { value: 'interview', label: 'Entretien' },
    { value: 'offer', label: 'Offre reçue' },
    { value: 'rejected', label: 'Refusé' },
  ]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-[400px] bg-white dark:bg-[#141418] border-l border-[#E5E5E2] dark:border-[#1E1E2E] flex flex-col shadow-2xl shadow-black/10 animate-in slide-in-from-right-4 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E5E2] dark:border-[#1E1E2E] shrink-0">
          <h3 className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] truncate pr-4">
            {app.job_title || 'Offre'}
          </h3>
          <button
            onClick={onClose}
            className="shrink-0 p-1.5 rounded-lg text-[#9CA3AF] hover:bg-[#F9F9F7] dark:hover:bg-[#1E1E2E] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Job info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[13px] text-[#6B7280]">
              <Building2 size={13} className="shrink-0" />
              <span>{app.company || '—'}</span>
            </div>
            {app.location && (
              <div className="flex items-center gap-2 text-[13px] text-[#6B7280]">
                <MapPin size={13} className="shrink-0" />
                <span>{app.location}</span>
              </div>
            )}
            {app.contract_type && (
              <div className="flex items-center gap-2 text-[13px] text-[#6B7280]">
                <Briefcase size={13} className="shrink-0" />
                <span>{app.contract_type}</span>
              </div>
            )}
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[12px] text-[#4338CA] hover:underline"
              >
                <ExternalLink size={11} />
                Voir l'offre originale
              </a>
            )}
          </div>

          {/* ATS Score */}
          <div className="p-3.5 rounded-xl border border-[#E5E5E2] dark:border-[#2A2A3A] bg-[#F9F9F7] dark:bg-[#1E1E2E]">
            <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-1.5">Score ATS</p>
            <div className="flex items-center gap-3">
              <ATSBadge score={app.ats_score} />
              {app.ats_score == null && (
                <span className="text-[12px] text-[#9CA3AF]">Analysez votre CV pour obtenir un score</span>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Statut</p>
            <select
              value={app.status}
              onChange={e => onStatusChange(app.job_offer_id, e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5E5E2] dark:border-[#2A2A3A] bg-white dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] outline-none focus:border-[#4338CA]/50 focus:ring-2 focus:ring-[#4338CA]/10 transition-all"
            >
              {STATUS_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Cover letter */}
          <div>
            <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">
              Lettre de motivation
            </p>
            {app.cover_letter ? (
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-[#F9F9F7] dark:bg-[#1E1E2E] border border-[#E5E5E2] dark:border-[#2A2A3A]">
                  <p className="text-[12px] text-[#6B7280] leading-relaxed line-clamp-4">
                    {app.cover_letter}
                  </p>
                </div>
                <Link
                  href={`/dashboard/jobs/${app.job_offer_id}/letter`}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-[12.5px] font-medium transition-colors"
                >
                  <FileText size={13} />
                  Voir et modifier la lettre
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[12px] text-[#9CA3AF]">Aucune lettre générée pour cette offre.</p>
                {genError && (
                  <div className="flex items-center gap-2 text-[11.5px] text-[#B91C1C] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                    <AlertCircle size={12} />
                    {genError}
                  </div>
                )}
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#4338CA] text-[#4338CA] text-[12.5px] font-medium hover:bg-[#EDE9FE] disabled:opacity-50 transition-colors"
                >
                  {generating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                  {generating ? 'Génération en cours…' : 'Générer la lettre IA'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')
  const [importUrl, setImportUrl] = useState('')
  const [importing, setImporting] = useState(false)
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban')
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<string | null>(null)

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const fetchAll = async () => {
    const [appsRes, meRes] = await Promise.all([
      api.get('/applications/').catch(() => ({ data: [] })),
      api.get('/users/me').catch(() => ({ data: {} })),
    ])
    setApps(appsRes.data ?? [])
    const name = meRes.data?.full_name || ''
    setUserName(name.split(' ')[0])
  }

  useEffect(() => {
    fetchAll().finally(() => setLoading(false))
  }, [])

  // ── Derived stats ───────────────────────────────────────────────────────────
  const stats = {
    total: apps.length,
    sent: apps.filter(a => ['applied', 'interview', 'offer'].includes(a.status)).length,
    avgAts: (() => {
      const scored = apps.filter(a => a.ats_score != null)
      if (!scored.length) return null
      return Math.round(scored.reduce((s, a) => s + (a.ats_score ?? 0), 0) / scored.length)
    })(),
    interviews: apps.filter(a => a.status === 'interview').length,
  }

  // ── Import from URL ─────────────────────────────────────────────────────────
  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!importUrl.trim()) return
    setImporting(true)
    try {
      await api.post('/jobs/import-url', { url: importUrl.trim() })
      setImportUrl('')
      toast.success('Offre importée ! Elle apparaît dans « À postuler ».')
      await fetchAll()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      toast.error(msg || 'Impossible d\'importer cette URL.')
    } finally {
      setImporting(false)
    }
  }

  // ── Drag & drop ─────────────────────────────────────────────────────────────
  const handleDragStart = (jobOfferId: string) => setDraggingId(jobOfferId)
  const handleDragEnd = () => { setDraggingId(null); setDragOverCol(null) }

  const handleDrop = async (newStatus: string) => {
    if (!draggingId || apps.find(a => a.job_offer_id === draggingId)?.status === newStatus) {
      setDraggingId(null); setDragOverCol(null); return
    }
    const prev = [...apps]
    setApps(apps.map(a =>
      a.job_offer_id === draggingId ? { ...a, status: newStatus as Application['status'] } : a
    ))
    setDraggingId(null); setDragOverCol(null)
    try {
      await api.patch(`/applications/${draggingId}/status`, { status: newStatus })
    } catch {
      setApps(prev)
      toast.error('Impossible de mettre à jour le statut.')
    }
  }

  // ── Status change from panel ────────────────────────────────────────────────
  const handleStatusChange = async (jobOfferId: string, status: string) => {
    const prev = [...apps]
    setApps(apps.map(a =>
      a.job_offer_id === jobOfferId ? { ...a, status: status as Application['status'] } : a
    ))
    if (selectedApp?.job_offer_id === jobOfferId) {
      setSelectedApp(a => a ? { ...a, status: status as Application['status'] } : null)
    }
    try {
      await api.patch(`/applications/${jobOfferId}/status`, { status })
    } catch {
      setApps(prev)
      toast.error('Mise à jour du statut échouée.')
    }
  }

  // ── Stat cards config ───────────────────────────────────────────────────────
  const STAT_CARDS = [
    {
      label: 'Offres importées',
      value: loading ? null : stats.total,
      sub: 'au total',
      icon: Briefcase,
      bg: 'bg-[#EEF2FF]',
      iconColor: 'text-[#4338CA]',
      iconBg: 'bg-[#4338CA]/10',
    },
    {
      label: 'Candidatures envoyées',
      value: loading ? null : stats.sent,
      sub: 'postulées',
      icon: Send,
      bg: 'bg-[#F0FDF4]',
      iconColor: 'text-[#15803D]',
      iconBg: 'bg-[#15803D]/10',
    },
    {
      label: 'Score ATS moyen',
      value: loading ? null : (stats.avgAts != null ? `${stats.avgAts}%` : '—'),
      sub: 'de compatibilité',
      icon: Target,
      bg: 'bg-[#FFFBEB]',
      iconColor: 'text-[#854D0E]',
      iconBg: 'bg-[#854D0E]/10',
    },
    {
      label: 'Entretiens obtenus',
      value: loading ? null : stats.interviews,
      sub: 'planifiés',
      icon: Trophy,
      bg: 'bg-[#F5F3FF]',
      iconColor: 'text-[#4338CA]',
      iconBg: 'bg-[#4338CA]/10',
    },
  ]

  return (
    <div className="px-6 py-7 max-w-[1400px] mx-auto space-y-7">

      {/* ── GREETING ──────────────────────────────────────────────────────── */}
      <div>
        <p className="text-[12px] text-[#9CA3AF] capitalize mb-1">{today}</p>
        <h1 className="font-serif text-[26px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight">
          {userName ? `Bonjour, ${userName} 👋` : 'Bonjour 👋'}
        </h1>
        <p className="text-[13px] text-[#9CA3AF] mt-1">
          {loading
            ? 'Chargement de vos candidatures…'
            : apps.length === 0
            ? 'Importez votre première offre pour commencer.'
            : `${apps.length} offre${apps.length > 1 ? 's' : ''} dans votre pipeline.`
          }
        </p>
      </div>

      {/* ── IMPORT BAR ────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E5E5E2] dark:border-[#1E1E2E] p-5">
        <p className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-3">
          Importer une offre
        </p>
        <form onSubmit={handleImport} className="flex gap-3">
          <div className="flex-1 flex items-center gap-2 bg-[#F9F9F7] dark:bg-[#1E1E2E] border border-[#E5E5E2] dark:border-[#2A2A3A] rounded-xl px-4 py-3 transition-all focus-within:border-[#4338CA]/50 focus-within:ring-2 focus-within:ring-[#4338CA]/10">
            <Link2 size={15} className="text-[#9CA3AF] shrink-0" />
            <input
              type="url"
              value={importUrl}
              onChange={e => setImportUrl(e.target.value)}
              placeholder="Coller un lien LinkedIn, Indeed, Welcome to the Jungle..."
              className="flex-1 bg-transparent text-[13.5px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#9CA3AF] outline-none"
              disabled={importing}
            />
            {importUrl && !importing && (
              <button
                type="button"
                onClick={() => setImportUrl('')}
                className="text-[#9CA3AF] hover:text-[#1A1A1A] transition-colors"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={importing || !importUrl.trim()}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white text-[13px] font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {importing ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Analyse en cours…
              </>
            ) : (
              <>
                Importer l'offre
                <ChevronRight size={14} />
              </>
            )}
          </button>
        </form>
      </div>

      {/* ── STATS ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.icon
          return (
            <div key={i} className={`${card.bg} dark:bg-[#1A1A20] rounded-2xl border border-[#E5E5E2] dark:border-[#2A2A3A] p-5`}>
              <div className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center mb-4`}>
                <Icon size={16} className={card.iconColor} />
              </div>
              <div className="font-serif text-[28px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-none mb-1.5">
                {card.value == null ? (
                  <div className="h-7 w-12 bg-black/8 dark:bg-white/8 rounded-lg animate-pulse" />
                ) : card.value}
              </div>
              <p className="text-[12px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] leading-tight">
                {card.label}
              </p>
              <p className="text-[11px] text-[#6B7280] mt-0.5">{card.sub}</p>
            </div>
          )
        })}
      </div>

      {/* ── KANBAN / LIST ─────────────────────────────────────────────────── */}
      <div>
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0]">
            Pipeline de candidatures
          </h2>
          <div className="flex items-center gap-1 bg-white dark:bg-[#141418] border border-[#E5E5E2] dark:border-[#1E1E2E] rounded-xl p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={[
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all',
                viewMode === 'kanban'
                  ? 'bg-[#4338CA] text-white'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0]',
              ].join(' ')}
            >
              <LayoutGrid size={13} />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={[
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all',
                viewMode === 'list'
                  ? 'bg-[#4338CA] text-white'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0]',
              ].join(' ')}
            >
              <List size={13} />
              Liste
            </button>
          </div>
        </div>

        {/* ── KANBAN VIEW ── */}
        {viewMode === 'kanban' && (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {COLUMNS.map(col => {
              const colApps = apps.filter(a => a.status === col.id)
              const isOver = dragOverCol === col.id
              return (
                <div
                  key={col.id}
                  onDragOver={e => { e.preventDefault(); setDragOverCol(col.id) }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={() => handleDrop(col.id)}
                  className={[
                    'rounded-2xl border transition-all duration-150 min-h-[200px]',
                    isOver
                      ? 'border-[#4338CA]/50 bg-[#EDE9FE]/40 dark:bg-[#4338CA]/10 scale-[1.01]'
                      : 'border-[#E5E5E2] dark:border-[#2A2A3A] bg-[#F9F9F7] dark:bg-[#1A1A20]',
                  ].join(' ')}
                >
                  {/* Column header */}
                  <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#E5E5E2] dark:border-[#2A2A3A]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: col.dotColor }} />
                      <span className="text-[12px] font-semibold" style={{ color: col.headerText }}>
                        {col.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#9CA3AF] bg-white dark:bg-[#1E1E2E] border border-[#E5E5E2] dark:border-[#2A2A3A] px-2 py-0.5 rounded-full">
                      {colApps.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="p-2.5 space-y-2">
                    {loading ? (
                      [1, 2].map(i => (
                        <div key={i} className="h-20 bg-white dark:bg-[#1E1E2E] rounded-xl animate-pulse border border-[#E5E5E2] dark:border-[#2A2A3A]" />
                      ))
                    ) : colApps.length === 0 ? (
                      <div className="py-8 text-center">
                        <p className="text-[11.5px] text-[#9CA3AF]">{col.emptyText}</p>
                      </div>
                    ) : (
                      colApps.map(app => (
                        <KanbanCard
                          key={app.id}
                          app={app}
                          dragging={draggingId === app.job_offer_id}
                          onClick={() => setSelectedApp(app)}
                          onDragStart={() => handleDragStart(app.job_offer_id)}
                          onDragEnd={handleDragEnd}
                        />
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ── LIST VIEW ── */}
        {viewMode === 'list' && (
          <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E5E5E2] dark:border-[#1E1E2E] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[1fr_160px_130px_80px_120px_140px] gap-3 px-5 py-3 text-[10.5px] font-semibold text-[#9CA3AF] uppercase tracking-wider border-b border-[#F1F5F9] dark:border-[#1E1E2E] bg-[#F9F9F7] dark:bg-[#1A1A20]">
              <span>Poste</span>
              <span>Entreprise</span>
              <span>Lieu</span>
              <span>ATS</span>
              <span>Statut</span>
              <span className="text-right">Actions</span>
            </div>

            {loading ? (
              <div className="p-5 space-y-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-12 rounded-xl bg-[#F9F9F7] dark:bg-[#1E1E2E] animate-pulse" />
                ))}
              </div>
            ) : apps.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[40px] mb-3">💼</p>
                <p className="text-[14px] font-medium text-[#6B7280]">Aucune candidature</p>
                <p className="text-[12px] text-[#9CA3AF] mt-1">Importez une offre pour commencer.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E1E2E]">
                {apps.map(app => {
                  const date = app.created_at
                    ? new Date(app.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
                    : '—'
                  const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
                    pending:   { label: 'À postuler', cls: 'bg-[#F3F4F6] text-[#6B7280]' },
                    applied:   { label: 'Postulé',   cls: 'bg-[#DBEAFE] text-[#1D4ED8]' },
                    interview: { label: 'Entretien', cls: 'bg-[#EDE9FE] text-[#4338CA]' },
                    offer:     { label: 'Offre',     cls: 'bg-[#DCFCE7] text-[#15803D]' },
                    rejected:  { label: 'Refusé',    cls: 'bg-[#FEE2E2] text-[#B91C1C]' },
                  }
                  const st = STATUS_LABELS[app.status] ?? STATUS_LABELS.pending
                  return (
                    <div
                      key={app.id}
                      onClick={() => setSelectedApp(app)}
                      className="grid grid-cols-[1fr_160px_130px_80px_120px_140px] gap-3 items-center px-5 py-3.5 hover:bg-[#F9F9F7] dark:hover:bg-[#1A1A25] transition-colors cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] truncate">
                          {app.job_title || '—'}
                        </p>
                        {app.contract_type && (
                          <span className="text-[10px] text-[#9CA3AF]">{app.contract_type}</span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#6B7280] truncate">{app.company || '—'}</p>
                      <p className="text-[12px] text-[#6B7280] truncate">{app.location || '—'}</p>
                      <ATSBadge score={app.ats_score} />
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium w-fit ${st.cls}`}>
                        {st.label}
                      </span>
                      <div className="flex items-center justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                        <Link
                          href={`/dashboard/jobs/${app.job_offer_id}/letter`}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#EDE9FE] text-[#4338CA] hover:bg-[#4338CA] hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                        >
                          {app.cover_letter ? '✓ LM' : '+ LM'}
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── SLIDE PANEL ──────────────────────────────────────────────────────── */}
      {selectedApp && (
        <SlidePanel
          app={selectedApp}
          onClose={() => setSelectedApp(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  )
}

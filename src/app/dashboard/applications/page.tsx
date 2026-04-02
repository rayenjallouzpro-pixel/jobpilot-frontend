'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  ChevronDown, Check, ExternalLink, FileText,
  Calendar, Plus, Trash2, LayoutGrid, List,
} from 'lucide-react'
import api from '@/lib/api'
import ImportJobModal from '@/components/ImportJobModal'

interface Application {
  id: string
  job_offer_id: string
  job_title?: string
  company?: string
  location?: string
  contract_type?: string
  job_url?: string
  status: string
  ats_score?: number
  cover_letter?: string
  applied_at?: string
  notes?: string
  created_at?: string
  is_manual?: boolean
}

const STATUSES = [
  { value: 'pending',   label: 'À postuler',  dot: 'bg-[#94A3B8]', pill: 'bg-[#F1F5F9] text-[#64748B] dark:bg-[#1E1E2E] dark:text-[#94A3B8]' },
  { value: 'applied',   label: 'Postulé',     dot: 'bg-[#4F46E5]', pill: 'bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#1E1A3A] dark:text-[#A5B4FC]' },
  { value: 'interview', label: 'Entretien',   dot: 'bg-[#7C3AED]', pill: 'bg-[#F5F3FF] text-[#7C3AED] dark:bg-[#1A1525] dark:text-[#C4B5FD]' },
  { value: 'offer',     label: 'Offre',       dot: 'bg-[#059669]', pill: 'bg-[#F0FDF4] text-[#059669] dark:bg-[#0A1F14] dark:text-[#34D399]' },
  { value: 'rejected',  label: 'Refusé',      dot: 'bg-[#DC2626]', pill: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1010] dark:text-[#F87171]' },
]

function statusInfo(v: string) {
  return STATUSES.find(s => s.value === v) ?? STATUSES[0]
}

function StatusPill({
  jobOfferId,
  current,
  onChange,
}: {
  jobOfferId: string
  current: string
  onChange: (s: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const si = statusInfo(current)

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const select = async (value: string) => {
    setLoading(true)
    setOpen(false)
    try {
      await api.patch(`/applications/${jobOfferId}/status`, { status: value })
      onChange(value)
    } catch {}
    finally { setLoading(false) }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={loading}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${si.pill} ${loading ? 'opacity-50' : 'hover:opacity-80'}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${si.dot}`} />
        {si.label}
        <ChevronDown size={9} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 w-[150px] bg-white dark:bg-[#1E1E2E] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
          {STATUSES.map(s => (
            <button
              key={s.value}
              onClick={() => select(s.value)}
              className="flex items-center gap-2 w-full px-3 py-2 text-[12px] font-medium text-left hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A] text-[#1A1A1A] dark:text-[#E2E8F0] transition-colors"
            >
              <span className={`w-2 h-2 rounded-full ${s.dot}`} />
              {s.label}
              {current === s.value && <Check size={10} className="ml-auto text-[#7C3AED]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function KanbanCard({
  app,
  onStatusChange,
  onDelete,
}: {
  app: Application
  onStatusChange: (jobOfferId: string, newStatus: string) => void
  onDelete: (id: string, jobOfferId: string, isManual: boolean) => void
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="bg-white dark:bg-[#141418] border border-[#E8E8F0] dark:border-[#1E1E2E] rounded-xl p-3.5 hover:border-[#7C3AED]/30 transition-all group">
      <div className="flex items-start justify-between gap-1 mb-1">
        <p className="text-[12.5px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] leading-tight line-clamp-2 flex-1">
          {app.job_title || 'Poste inconnu'}
        </p>
        {confirmDelete ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onDelete(app.id, app.job_offer_id, !!app.is_manual)}
              className="text-[10px] font-semibold text-[#DC2626] hover:underline"
            >
              Oui
            </button>
            <span className="text-[#CBD5E1] text-[10px]">/</span>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-[10px] font-semibold text-[#94A3B8] hover:underline"
            >
              Non
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1 rounded-md text-[#CBD5E1] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-all opacity-0 group-hover:opacity-100 shrink-0"
            title="Supprimer"
          >
            <Trash2 size={11} />
          </button>
        )}
      </div>
      <p className="text-[11px] text-[#64748B] dark:text-[#475569] mb-2.5 line-clamp-1">
        {app.company}{app.location ? ` · ${app.location}` : ''}
      </p>
      <div className="flex items-center justify-between gap-1">
        <StatusPill
          jobOfferId={app.job_offer_id}
          current={app.status}
          onChange={newStatus => onStatusChange(app.job_offer_id, newStatus)}
        />
        <div className="flex items-center gap-1">
          {app.cover_letter && (
            <Link
              href={`/dashboard/jobs/${app.job_offer_id}/letter`}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#7C3AED] hover:bg-[#F5F3FF] dark:hover:bg-[#1A1525] transition-all"
              title="Voir la lettre"
            >
              <FileText size={12} />
            </Link>
          )}
          {app.job_url && (
            <a
              href={app.job_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-all"
              title="Voir l'offre"
            >
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
      {app.applied_at && (
        <div className="flex items-center gap-1 mt-2 pt-2 border-t border-[#F1F5F9] dark:border-[#1E1E2E]">
          <Calendar size={9} className="text-[#CBD5E1]" />
          <span className="text-[10px] text-[#CBD5E1] dark:text-[#334155]">
            {new Date(app.applied_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </span>
        </div>
      )}
    </div>
  )
}

function KanbanCol({
  status,
  apps,
  onStatusChange,
  onDelete,
}: {
  status: typeof STATUSES[0]
  apps: Application[]
  onStatusChange: (jobOfferId: string, newStatus: string) => void
  onDelete: (id: string, jobOfferId: string, isManual: boolean) => void
}) {
  return (
    <div className="flex flex-col min-w-[240px] w-[240px]">
      <div className="flex items-center gap-2 px-1 mb-3">
        <span className={`w-2 h-2 rounded-full ${status.dot}`} />
        <span className="text-[12px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0]">{status.label}</span>
        <span className="ml-auto text-[11px] font-medium text-[#94A3B8] bg-[#F1F5F9] dark:bg-[#1E1E2E] px-1.5 py-0.5 rounded-full">
          {apps.length}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {apps.length === 0 ? (
          <div className="border-2 border-dashed border-[#E8E8F0] dark:border-[#2A2A3A] rounded-xl p-4 text-center">
            <p className="text-[11px] text-[#CBD5E1] dark:text-[#334155]">Aucune</p>
          </div>
        ) : apps.map(app => (
          <KanbanCard
            key={app.id}
            app={app}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'kanban' | 'table'>('kanban')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showImport, setShowImport] = useState(false)

  useEffect(() => {
    api.get('/applications/')
      .then(res => setApps(res.data ?? []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = (jobOfferId: string, newStatus: string) => {
    setApps(prev => prev.map(a =>
      a.job_offer_id === jobOfferId ? { ...a, status: newStatus } : a
    ))
  }

  const handleDelete = async (id: string, jobOfferId: string, isManual: boolean) => {
    try {
      await api.delete(`/applications/${id}`)
      setApps(prev => prev.filter(a => a.id !== id))
    } catch {}
  }

  const handleImported = (job: { id: string; title: string; company: string; location?: string; url?: string }) => {
    const newApp: Application = {
      id: `temp-${Date.now()}`,
      job_offer_id: job.id,
      job_title: job.title,
      company: job.company,
      location: job.location,
      job_url: job.url,
      status: 'pending',
      is_manual: true,
    }
    setApps(prev => [newApp, ...prev])
  }

  const filtered = filterStatus === 'all' ? apps : apps.filter(a => a.status === filterStatus)
  const byStatus = (status: string) => filtered.filter(a => a.status === status)

  const counts = Object.fromEntries(
    STATUSES.map(s => [s.value, apps.filter(a => a.status === s.value).length])
  )

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-[#F1F5F9] dark:bg-[#1E1E2E] rounded-xl animate-pulse" />
        <div className="grid grid-cols-4 gap-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-20 rounded-2xl bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 py-7 max-w-6xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] tracking-tight">
            Pipeline de candidatures
          </h1>
          <p className="text-[13px] text-[#94A3B8] mt-0.5">
            {apps.length} offre{apps.length !== 1 ? 's' : ''} suivie{apps.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('kanban')}
            className={`p-2 rounded-lg transition-all ${view === 'kanban' ? 'bg-[#7C3AED] text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:text-[#1A1A1A]'}`}
            title="Vue Kanban"
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setView('table')}
            className={`p-2 rounded-lg transition-all ${view === 'table' ? 'bg-[#7C3AED] text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:text-[#1A1A1A]'}`}
            title="Vue tableau"
          >
            <List size={15} />
          </button>
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium transition-all"
          >
            <Plus size={14} />
            Importer une offre
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
            filterStatus === 'all'
              ? 'bg-[#1A1A1A] dark:bg-[#E2E8F0] text-white dark:text-[#1A1A1A]'
              : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:text-[#1A1A1A]'
          }`}
        >
          Tout · {apps.length}
        </button>
        {STATUSES.map(s => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(f => f === s.value ? 'all' : s.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
              filterStatus === s.value
                ? `${s.pill}`
                : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:text-[#1A1A1A]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {s.label} · {counts[s.value] ?? 0}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {apps.length === 0 ? (
        <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] py-20 text-center">
          <div className="text-[48px] mb-4">📋</div>
          <p className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] mb-2">
            Aucune offre suivie
          </p>
          <p className="text-[13px] text-[#94A3B8] mb-5 max-w-xs mx-auto">
            Importez une offre depuis une URL ou saisissez-la manuellement pour commencer à suivre vos candidatures.
          </p>
          <button
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] text-white text-[13px] font-medium hover:bg-[#6D28D9] transition-colors"
          >
            <Plus size={14} />
            Importer ma première offre
          </button>
        </div>
      ) : view === 'kanban' ? (
        /* ── KANBAN ── */
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {STATUSES.map(s => (
              <KanbanCol
                key={s.value}
                status={s}
                apps={byStatus(s.value)}
                onStatusChange={updateStatus}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      ) : (
        /* ── TABLE ── */
        <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] overflow-hidden">
          <div className="grid grid-cols-[1fr_150px_110px_80px_110px] gap-3 px-5 py-3 text-[10.5px] font-semibold text-[#94A3B8] uppercase tracking-wider border-b border-[#F1F5F9] dark:border-[#1E1E2E]">
            <span>Poste</span>
            <span>Entreprise</span>
            <span>Statut</span>
            <span>ATS</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E1E2E]">
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[#94A3B8]">
                Aucune candidature pour ce filtre.
              </div>
            ) : filtered.map(app => (
              <div
                key={app.id}
                className="grid grid-cols-[1fr_150px_110px_80px_110px] gap-3 items-center px-5 py-3.5 hover:bg-[#F8F8FF] dark:hover:bg-[#1A1A25] transition-colors group"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] truncate">
                    {app.job_title || '—'}
                  </p>
                  {app.applied_at && (
                    <p className="text-[10.5px] text-[#94A3B8]">
                      {new Date(app.applied_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </p>
                  )}
                </div>
                <p className="text-[12px] text-[#64748B] dark:text-[#475569] truncate">{app.company || '—'}</p>
                <StatusPill
                  jobOfferId={app.job_offer_id}
                  current={app.status}
                  onChange={newStatus => updateStatus(app.job_offer_id, newStatus)}
                />
                <div>
                  {app.ats_score != null ? (
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      app.ats_score >= 80 ? 'bg-[#ECFDF5] text-[#059669]'
                      : app.ats_score >= 60 ? 'bg-[#FFFBEB] text-[#D97706]'
                      : 'bg-[#FEF2F2] text-[#DC2626]'
                    }`}>
                      {app.ats_score}%
                    </span>
                  ) : <span className="text-[11px] text-[#CBD5E1]">—</span>}
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  {app.cover_letter && (
                    <Link
                      href={`/dashboard/jobs/${app.job_offer_id}/letter`}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-[#7C3AED] dark:text-[#A78BFA] bg-[#F5F3FF] dark:bg-[#1A1525] hover:bg-[#EDE9FE] transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <FileText size={11} /> LM
                    </Link>
                  )}
                  {app.job_url && (
                    <a
                      href={app.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-all opacity-0 group-hover:opacity-100"
                    >
                      <ExternalLink size={12} />
                    </a>
                  )}
                  <button
                    onClick={() => handleDelete(app.id, app.job_offer_id, !!app.is_manual)}
                    className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-all opacity-0 group-hover:opacity-100"
                    title="Supprimer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showImport && (
        <ImportJobModal
          onClose={() => setShowImport(false)}
          onImported={handleImported}
        />
      )}
    </div>
  )
}

'use client'
import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Search, ChevronDown, Check, ExternalLink, Calendar,
  RefreshCw, MapPin, ArrowLeft,
  FileText, Target, Sparkles, X, Send,
} from 'lucide-react'
import api from '@/lib/api'
import { toast } from '@/lib/toast'

// ── Types ────────────────────────────────────────────────────────────────────

interface Job {
  id: string
  title: string
  company: string
  location: string
  contract_type?: string
  salary_min?: number
  salary_max?: number
  ats_score?: number
  description?: string
  source?: string
  url?: string
  created_at?: string
  posted_at?: string
  letter_generated?: boolean
  application_status?: string | null
  applied_at?: string | null
}

interface CvMatch {
  score: number
  matching_keywords: string[]
  missing_keywords: string[]
  recommendations: string[]
}

interface CvMatchEntry {
  result: CvMatch
  cvId: string
  cvName: string
}

// ── Constants ─────────────────────────────────────────────────────────────────

const CONTRACT_FILTERS = ['Tous', 'CDI', 'CDD', 'Freelance', 'Stage', 'Alternance']
const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Plus récentes' },
  { value: 'date_asc',  label: 'Plus anciennes' },
  { value: 'score',     label: 'Meilleur ATS' },
  { value: 'company',   label: 'Entreprise A→Z' },
]
const DATE_PRESETS = [
  { label: "Auj.", days: 1 },
  { label: "7j",   days: 7 },
  { label: "14j",  days: 14 },
  { label: "30j",  days: 30 },
]
const STATUSES = [
  { value: 'applied',   label: 'Postulé',   dot: '#4F46E5', pill: 'bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#1E1A3A] dark:text-[#A5B4FC]' },
  { value: 'interview', label: 'Entretien', dot: 'var(--accent)', pill: 'accent-bg-10 accent-text' },
  { value: 'offer',     label: 'Offre',     dot: '#059669', pill: 'bg-[#F0FDF4] text-[#059669] dark:bg-[#0A1F14] dark:text-[#34D399]' },
  { value: 'rejected',  label: 'Refusé',    dot: '#DC2626', pill: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1010] dark:text-[#F87171]' },
]
const STATUS_BORDER: Record<string, string> = {
  applied:   'border-l-[3px] border-l-[#4F46E5]',
  interview: 'border-l-[3px] border-l-[var(--accent)]',
  offer:     'border-l-[3px] border-l-[#059669]',
  rejected:  'border-l-[3px] border-l-[#DC2626]',
}
const AVATAR_PALETTES = [
  'bg-[#EDE9FE] text-[#7C3AED] dark:bg-[#2A1A4E] dark:text-[#C4B5FD]',
  'bg-[#DBEAFE] text-[#2563EB] dark:bg-[#0F1E3D] dark:text-[#93C5FD]',
  'bg-[#D1FAE5] text-[#059669] dark:bg-[#052E1A] dark:text-[#6EE7B7]',
  'bg-[#FEF3C7] text-[#D97706] dark:bg-[#2A1F06] dark:text-[#FCD34D]',
  'bg-[#FFE4E6] text-[#E11D48] dark:bg-[#2D0A12] dark:text-[#FDA4AF]',
  'bg-[#CFFAFE] text-[#0891B2] dark:bg-[#052028] dark:text-[#67E8F9]',
  'bg-[#FFEDD5] text-[#EA580C] dark:bg-[#2D1406] dark:text-[#FDBA74]',
  'bg-[#FCE7F3] text-[#DB2777] dark:bg-[#2D0A1C] dark:text-[#F9A8D4]',
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function statusInfo(v?: string | null) { return STATUSES.find(s => s.value === v) ?? null }

function avatarPalette(name: string) {
  const hash = (name ?? '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length]
}

function fmtSalary(min?: number, max?: number) {
  if (!min) return null
  return `${Math.round(min / 1000)}k${max ? `–${Math.round(max / 1000)}k` : '+'}€`
}

function fmtDate(dateStr?: string) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function daysAgo(dateStr?: string) {
  if (!dateStr) return null
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
}

/** Retourne un emoji représentant la catégorie du poste */
function jobEmoji(title: string): string | null {
  const t = (title ?? '').toLowerCase()
  if (/développeur|developer|frontend|backend|fullstack|devops|software|cloud|mobile|ios|android|typescript|react|vue|angular|python|java\b/.test(t)) return '💻'
  if (/data scientist|data engineer|machine learning|ia |intelligence artificielle|nlp|deep learning/.test(t)) return '🤖'
  if (/data analyst|analyste|analyst|business intelligence|reporting|tableau|power bi/.test(t)) return '📊'
  if (/designer|graphiste|\bux\b|\bui\b|motion|illustrateur|art director|brand/.test(t)) return '🎨'
  if (/product manager|chef de produit|product owner|scrum|agile/.test(t)) return '🧩'
  if (/ingénieur|engineer/.test(t) && /réseau|network|systèm|infrastructure|sécurité|cyber/.test(t)) return '🛡️'
  if (/ingénieur|engineer/.test(t)) return '⚙️'
  if (/médecin|docteur|chirurgien|radiologue|urgentiste|généraliste|cardiologue/.test(t)) return '🩺'
  if (/infirmier|aide.soignant|sage.femme|kiné|orthophoniste|ergothérapie/.test(t)) return '💊'
  if (/pharmacien|pharmacie/.test(t)) return '🧪'
  if (/psychologue|psychiatre|thérapeute/.test(t)) return '🧠'
  if (/comptable|auditeur|contrôleur|financier|trésorier|daf\b|expert.comptable/.test(t)) return '🔢'
  if (/banque|banking|trader|analyste financier|gestionnaire de patrimoine|assurance|actuaire/.test(t)) return '🏦'
  if (/commercial|account manager|sales|business developer|technico.commercial|vendeur/.test(t)) return '💼'
  if (/marketing|seo|sea|community manager|brand|growth/.test(t)) return '📢'
  if (/communication|attaché de presse|relations presse|rp\b|journaliste|rédacteur|copywriter/.test(t)) return '✍️'
  if (/\brh\b|ressources humaines|recruteur|talent|drh|responsable rh/.test(t)) return '👥'
  if (/avocat|juriste|notaire|compliance|legal|juridique/.test(t)) return '⚖️'
  if (/architecte|btp|conducteur de travaux|maçon|géomètre|chef de chantier/.test(t)) return '🏗️'
  if (/électricien|plombier|charpentier|technicien|maintenance/.test(t)) return '🔧'
  if (/logistique|supply chain|magasinier|gestionnaire de stock|achat|procurement/.test(t)) return '📦'
  if (/chauffeur|livreur|transport/.test(t)) return '🚚'
  if (/professeur|enseignant|formateur|instructeur|éducateur/.test(t)) return '📚'
  if (/cuisinier|chef cuisin|restaur|boulanger|pâtissier|barman|sommelier/.test(t)) return '🍳'
  if (/agent immobilier|conseiller immobilier|property|gestionnaire locatif/.test(t)) return '🏠'
  if (/chercheur|scientifique|biologiste|chimiste|physicien|laboratoire/.test(t)) return '🔬'
  if (/chargé de projet|chef de projet|project manager|coordinateur/.test(t)) return '📋'
  if (/directeur|manager|responsable|pdg|ceo|cto|cfo|dsi\b/.test(t)) return '👔'
  return null
}

// ── Source badge ──────────────────────────────────────────────────────────────

const SOURCE_META: Record<string, { label: string; cls: string }> = {
  wttj:          { label: 'WTTJ',         cls: 'bg-[#F0FDF4] text-[#16A34A] dark:bg-[#052E1A] dark:text-[#4ADE80]' },
  linkedin:      { label: 'LinkedIn',     cls: 'bg-[#EBF5FB] text-[#0A66C2] dark:bg-[#0F1E3D] dark:text-[#60A5FA]' },
  indeed:        { label: 'Indeed',       cls: 'bg-[#FFF8E7] text-[#2164F3] dark:bg-[#1A1A07] dark:text-[#FCD34D]' },
  france_travail:{ label: 'France Travail',cls: 'bg-[#EEF2FF] text-[#4F46E5] dark:bg-[#1E1A3A] dark:text-[#A5B4FC]' },
  glassdoor:     { label: 'Glassdoor',    cls: 'bg-[#F0FDF4] text-[#059669] dark:bg-[#052E1A] dark:text-[#34D399]' },
  monster:       { label: 'Monster',      cls: 'bg-[#FFF7ED] text-[#EA580C] dark:bg-[#2D1406] dark:text-[#FDBA74]' },
  apec:          { label: 'APEC',         cls: 'bg-[#F5F3FF] text-[#7C3AED] dark:bg-[#1A1525] dark:text-[#C4B5FD]' },
  cadremploi:    { label: 'Cadremploi',   cls: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1010] dark:text-[#F87171]' },
  hellowork:     { label: 'HelloWork',    cls: 'bg-[#ECFEFF] text-[#0891B2] dark:bg-[#052028] dark:text-[#67E8F9]' },
  meteojob:      { label: 'Meteojob',     cls: 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#0F1E3D] dark:text-[#93C5FD]' },
  jobteaser:     { label: 'JobTeaser',    cls: 'bg-[#FDF4FF] text-[#A21CAF] dark:bg-[#1A0A1F] dark:text-[#E879F9]' },
  talent_io:     { label: 'Talent.io',    cls: 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#211A07] dark:text-[#FCD34D]' },
  leboncoin:     { label: 'Leboncoin',    cls: 'bg-[#FFF7ED] text-[#F97316] dark:bg-[#2D1406] dark:text-[#FDBA74]' },
  letudiant:     { label: "L'Étudiant",   cls: 'bg-[#ECFDF5] text-[#059669] dark:bg-[#052E1A] dark:text-[#34D399]' },
}

function SourceBadge({ source }: { source: string }) {
  const meta = SOURCE_META[source]
  const label = meta?.label ?? source.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  const cls   = meta?.cls   ?? 'bg-[#F1F5F9] text-[#64748B] dark:bg-[#1E1E2E] dark:text-[#94A3B8]'
  return (
    <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${cls}`}>
      {label}
    </span>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function CompanyAvatar({ company, jobTitle, size = 'md' }: { company: string; jobTitle?: string; size?: 'sm' | 'md' | 'lg' }) {
  const emoji = jobTitle ? jobEmoji(jobTitle) : null
  const initials = (company ?? '?').split(/\s+/).slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase() || '?'
  const palette = avatarPalette(company)
  const sz = size === 'sm' ? 'w-10 h-10 rounded-xl'
           : size === 'md' ? 'w-11 h-11 rounded-xl'
           : 'w-[60px] h-[60px] rounded-2xl'
  const textSz = size === 'sm' ? (emoji ? 'text-[20px]' : 'text-[13px] font-bold')
               : size === 'md' ? (emoji ? 'text-[22px]' : 'text-[14px] font-bold')
               : (emoji ? 'text-[30px]' : 'text-[20px] font-bold')
  return (
    <div className={`${sz} ${palette} ${textSz} flex items-center justify-center shrink-0`}>
      {emoji ?? initials}
    </div>
  )
}

function ScorePill({ score }: { score: number }) {
  const cls = score >= 80
    ? 'bg-[#ECFDF5] text-[#059669] dark:bg-[#0F2419] dark:text-[#34D399]'
    : score >= 60
    ? 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#211A07] dark:text-[#FCD34D]'
    : 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#2A1010] dark:text-[#F87171]'
  return (
    <span className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-full ${cls}`}>
      {score}%
    </span>
  )
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? 'bg-[#059669]' : score >= 60 ? 'bg-[#D97706]' : 'bg-[#DC2626]'
  return (
    <div className="w-full h-1.5 bg-[#F1F5F9] dark:bg-[#1E1E2E] rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${score}%` }} />
    </div>
  )
}

// ── Status Dropdown ───────────────────────────────────────────────────────────

function StatusDropdown({ jobId, current, onChange }: { jobId: string; current?: string | null; onChange: (s: string) => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const info = statusInfo(current)

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const select = async (value: string) => {
    setLoading(true); setOpen(false)
    try {
      await api.patch(`/applications/${jobId}/status`, { status: value })
      onChange(value)
      toast.success(value === 'pending' ? 'Statut réinitialisé' : `Statut : ${statusInfo(value)?.label}`)
    } catch { toast.error('Erreur lors de la mise à jour') }
    finally { setLoading(false) }
  }

  return (
    <div ref={ref} className="relative">
      {info ? (
        <button onClick={() => setOpen(o => !o)} disabled={loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all ${info.pill} ${loading ? 'opacity-50' : 'hover:opacity-80'}`}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: info.dot }} />
          {info.label}
          <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <button onClick={() => select('applied')} disabled={loading}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-semibold accent-bg text-white hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm">
          <Send size={11} />
          {loading ? '…' : "J'ai postulé"}
        </button>
      )}
      {open && (
        <div className="absolute bottom-full mb-2 left-0 z-50 w-[170px] bg-white dark:bg-[#1A1A25] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
          {STATUSES.map(s => (
            <button key={s.value} onClick={() => select(s.value)}
              className={`flex items-center gap-2.5 w-full px-3 py-2.5 text-[12.5px] font-medium text-left transition-colors text-[#1A1A1A] dark:text-[#E2E8F0] ${current === s.value ? 'bg-[#F8F8F6] dark:bg-[#2A2A3A]' : 'hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A]'}`}>
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.dot }} />
              {s.label}
              {current === s.value && <Check size={11} className="ml-auto accent-text" />}
            </button>
          ))}
          {current && (
            <button onClick={() => select('pending')}
              className="flex items-center gap-2 w-full px-3 py-2 text-[11.5px] text-[#94A3B8] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A] text-left border-t border-[#F1F5F9] dark:border-[#2A2A3A] transition-colors">
              <X size={11} /> Réinitialiser
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ── CV Match Panel ─────────────────────────────────────────────────────────────

function CvMatchPanel({ jobId, cached, activeCvId, activeCvName, onResult, onClear }: {
  jobId: string
  cached: CvMatchEntry | null
  activeCvId: string | null
  activeCvName: string | null
  onResult: (e: CvMatchEntry) => void
  onClear: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isStale = cached !== null && activeCvId !== null && cached.cvId !== activeCvId
  const result = (cached && !isStale) ? cached.result : null

  const analyze = async () => {
    setLoading(true); setError('')
    try {
      const res = await api.post(`/jobs/${jobId}/analyze-cv`)
      onResult({ result: res.data, cvId: activeCvId ?? '', cvName: activeCvName ?? 'CV actif' })
      toast.success(`Compatibilité : ${res.data.score}%`)
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Erreur lors de l'analyse"
      setError(msg); toast.error(msg)
    } finally { setLoading(false) }
  }

  if (!result) return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-[#475569] dark:text-[#64748B]">
            CV actif : <span className="text-[#1A1A1A] dark:text-[#E2E8F0] font-semibold">{activeCvName || 'aucun'}</span>
          </p>
          {isStale && <p className="text-[11px] text-[#D97706] mt-0.5">⚠ CV changé — relancez l'analyse</p>}
          {!activeCvId && (
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              <Link href="/dashboard/cv" className="accent-text underline">Uploadez un CV</Link> pour analyser la compatibilité
            </p>
          )}
        </div>
        <button onClick={analyze} disabled={loading || !activeCvId}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full accent-bg text-white text-[12px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 shadow-sm">
          {loading ? <><RefreshCw size={12} className="animate-spin" /> Analyse…</> : <><Target size={12} /> Analyser</>}
        </button>
      </div>
      {error && <p className="text-[11.5px] text-[#DC2626] bg-[#FEF2F2] dark:bg-[#2A1010] px-3 py-2 rounded-xl">{error}</p>}
      {!activeCvId && (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] dark:bg-[#1E1E2E] flex items-center justify-center mb-3">
            <Target size={22} className="text-[#CBD5E1] dark:text-[#334155]" />
          </div>
          <p className="text-[13px] font-medium text-[#475569] dark:text-[#64748B] mb-1">Aucun CV actif</p>
          <p className="text-[12px] text-[#94A3B8]">Uploadez votre CV pour obtenir votre score de compatibilité</p>
        </div>
      )}
    </div>
  )

  const scoreColor = result.score >= 80 ? 'text-[#059669]' : result.score >= 60 ? 'text-[#D97706]' : 'text-[#DC2626]'

  return (
    <div className="space-y-4">
      {/* Score */}
      <div className="flex items-center gap-4">
        <div>
          <p className={`text-[42px] font-bold leading-none ${scoreColor}`}>{result.score}%</p>
          <p className="text-[11px] text-[#94A3B8] mt-0.5">compatibilité ATS</p>
        </div>
        <div className="flex-1">
          <ScoreBar score={result.score} />
          <p className="text-[11px] text-[#94A3B8] mt-1.5">
            Basé sur : <span className="font-medium text-[#475569] dark:text-[#64748B]">{cached?.cvName}</span>
          </p>
        </div>
      </div>

      {/* Keywords */}
      <div className="grid grid-cols-2 gap-3">
        {result.matching_keywords.length > 0 && (
          <div className="p-3 bg-[#F0FDF4] dark:bg-[#052E1A] rounded-xl">
            <p className="text-[10px] font-bold text-[#059669] dark:text-[#34D399] uppercase tracking-wide mb-2">
              ✓ Présents ({result.matching_keywords.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {result.matching_keywords.slice(0, 8).map((k, i) => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-black/20 text-[#065F46] dark:text-[#6EE7B7] font-medium">{k}</span>
              ))}
            </div>
          </div>
        )}
        {result.missing_keywords.length > 0 && (
          <div className="p-3 bg-[#FEF2F2] dark:bg-[#2A1010] rounded-xl">
            <p className="text-[10px] font-bold text-[#DC2626] dark:text-[#F87171] uppercase tracking-wide mb-2">
              ✗ Manquants ({result.missing_keywords.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {result.missing_keywords.slice(0, 8).map((k, i) => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-black/20 text-[#991B1B] dark:text-[#F87171] font-medium">{k}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div>
          <p className="text-[10.5px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Actions prioritaires</p>
          <ul className="space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex gap-2.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8] leading-snug">
                <span className="shrink-0 w-5 h-5 rounded-full accent-bg flex items-center justify-center text-[9px] font-bold text-white mt-0.5">{i + 1}</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={onClear} className="text-[11.5px] text-[#94A3B8] hover:accent-text transition-colors">
        ↺ Relancer l'analyse
      </button>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────

type DetailTab = 'description' | 'match' | 'letter'

function JobsPageInner() {
  const searchParams = useSearchParams()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [contractFilter, setContractFilter] = useState('Tous')
  const [statusFilter, setStatusFilter] = useState('Tous')
  const [cityFilter, setCityFilter] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('date_desc')
  const [selected, setSelected] = useState<Job | null>(null)
  const [generatingLetter, setGeneratingLetter] = useState<string | null>(null)
  const [activeDays, setActiveDays] = useState(30)
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [showCustomDate, setShowCustomDate] = useState(false)
  const [showSort, setShowSort] = useState(false)
  const [sourceFilter, setSourceFilter] = useState('Tous')
  const [openDrop, setOpenDrop] = useState<string | null>(null)
  const [cvResults, setCvResults] = useState<Record<string, CvMatchEntry>>({})
  const [activeCvId, setActiveCvId] = useState<string | null>(null)
  const [activeCvName, setActiveCvName] = useState<string | null>(null)
  const [fetchingDesc, setFetchingDesc] = useState(false)
  const [detailTab, setDetailTab] = useState<DetailTab>('description')
  const [letterContent, setLetterContent] = useState<string | null>(null)
  const [loadingLetter, setLoadingLetter] = useState(false)
  const sortRef      = useRef<HTMLDivElement>(null)
  const filterRowRef = useRef<HTMLDivElement>(null)

  // ── Data fetching ──────────────────────────────────────────────────────────

  const fetchJobs = useCallback(async (params: { days?: number; date_from?: string; date_to?: string } = {}) => {
    setLoading(true)
    try {
      const query = new URLSearchParams()
      if (params.date_from && params.date_to) {
        query.set('date_from', params.date_from)
        query.set('date_to', params.date_to)
      } else {
        query.set('days', String(params.days ?? 30))
      }
      const res = await api.get(`/jobs/today?${query}`)
      setJobs(res.data ?? [])
    } catch { toast.error('Impossible de charger les offres') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchJobs({ days: 30 }) }, [])

  useEffect(() => {
    api.get('/resume/me').then(res => {
      setActiveCvId(res.data?.id ?? null)
      setActiveCvName(res.data?.file_name ?? null)
    }).catch(() => {})
  }, [])

  // Auto-select from URL param
  const selectIdRef = useRef(searchParams.get('select'))
  useEffect(() => {
    const id = selectIdRef.current
    if (!id || jobs.length === 0) return
    const job = jobs.find(j => j.id === id)
    if (job) { setSelected(job); selectIdRef.current = null }
  }, [jobs])

  // Auto-fetch full description when job selected + desc is short
  useEffect(() => {
    if (!selected?.id) return
    const desc = selected.description ?? ''
    if (desc.length >= 1000) return
    setFetchingDesc(true)
    api.post(`/jobs/${selected.id}/fetch-description`).then(res => {
      const full = res.data?.description ?? ''
      if (full.length > desc.length) {
        setSelected(prev => prev ? { ...prev, description: full } : null)
        setJobs(prev => prev.map(j => j.id === selected.id ? { ...j, description: full } : j))
      }
    }).catch(() => {}).finally(() => setFetchingDesc(false))
  }, [selected?.id])

  // Reset detail state when job changes
  useEffect(() => {
    setDetailTab('description')
    setLetterContent(null)
  }, [selected?.id])

  // Fetch letter content when letter tab opened
  useEffect(() => {
    if (detailTab !== 'letter' || !selected?.letter_generated || letterContent) return
    setLoadingLetter(true)
    api.get(`/jobs/${selected.id}/letter`)
      .then(res => setLetterContent(res.data?.content ?? null))
      .catch(() => {})
      .finally(() => setLoadingLetter(false))
  }, [detailTab, selected?.id])

  // Close dropdowns on outside click — uses contains() pour ne pas tuer les clics internes
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setShowSort(false)
      if (filterRowRef.current && !filterRowRef.current.contains(e.target as Node)) setOpenDrop(null)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleDayPreset = (days: number) => {
    setActiveDays(days); setShowCustomDate(false); setCustomFrom(''); setCustomTo('')
    fetchJobs({ days })
  }

  const handleCustomDate = () => {
    if (!customFrom || !customTo) return
    fetchJobs({ date_from: customFrom, date_to: customTo })
  }

  const refresh = async () => {
    setRefreshing(true)
    try {
      await api.post('/jobs/trigger-daily-search')
      toast.info('Recherche lancée — nouvelles offres dans quelques instants')
      setTimeout(() => fetchJobs({ days: activeDays }), 3000)
    } catch { toast.error('Erreur lors de la recherche') }
    finally { setRefreshing(false) }
  }

  const updateJobStatus = (jobId: string, status: string) => {
    const newStatus = status === 'pending' ? null : status
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, application_status: newStatus } : j))
    if (selected?.id === jobId) setSelected(prev => prev ? { ...prev, application_status: newStatus } : null)
  }

  const updateJobAtsScore = (jobId: string, score: number) => {
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, ats_score: score } : j))
    if (selected?.id === jobId) setSelected(prev => prev ? { ...prev, ats_score: score } : null)
  }

  const handleGenerateLetter = async (job: Job) => {
    setGeneratingLetter(job.id)
    try {
      await api.post(`/jobs/${job.id}/generate-letter`)
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, letter_generated: true } : j))
      if (selected?.id === job.id) setSelected(prev => prev ? { ...prev, letter_generated: true } : null)
      setLetterContent(null) // will be refetched when letter tab opens
      toast.success('Lettre de motivation générée !')
    } catch { toast.error('Erreur lors de la génération') }
    finally { setGeneratingLetter(null) }
  }

  // ── Filter + sort ──────────────────────────────────────────────────────────

  const filtered = jobs
    .filter(job => {
      // Contrat — comparaison insensible à la casse
      if (contractFilter !== 'Tous') {
        const ct = (job.contract_type ?? '').toLowerCase()
        if (!ct.includes(contractFilter.toLowerCase())) return false
      }
      // Statut candidature
      if (statusFilter !== 'Tous') {
        if (statusFilter === 'none' && job.application_status) return false
        if (statusFilter !== 'none' && job.application_status !== statusFilter) return false
      }
      // Source
      if (sourceFilter !== 'Tous' && job.source !== sourceFilter) return false
      // Ville
      if (cityFilter.trim() && !job.location?.toLowerCase().includes(cityFilter.toLowerCase())) return false
      // Recherche texte
      if (search.trim()) {
        const q = search.toLowerCase()
        if (![job.title, job.company, job.location, job.contract_type].some(f => f?.toLowerCase().includes(q))) return false
      }
      return true
    })
    .sort((a, b) => {
      const dateA = new Date(a.posted_at ?? a.created_at ?? 0).getTime()
      const dateB = new Date(b.posted_at ?? b.created_at ?? 0).getTime()
      if (sort === 'date_asc')  return dateA - dateB
      if (sort === 'score')     return (b.ats_score ?? 0) - (a.ats_score ?? 0)
      if (sort === 'company')   return (a.company ?? '').localeCompare(b.company ?? '')
      return dateB - dateA  // date_desc (défaut)
    })

  const appliedCount = jobs.filter(j => j.application_status).length
  const today = new Date().toISOString().split('T')[0]
  const activeFiltersCount = [
    contractFilter !== 'Tous',
    statusFilter !== 'Tous',
    sourceFilter !== 'Tous',
    !!cityFilter,
  ].filter(Boolean).length

  // Available sources from current jobs
  const availableSources = Array.from(new Set(jobs.map(j => j.source).filter(Boolean))) as string[]

  const currentSort = SORT_OPTIONS.find(o => o.value === sort)

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full overflow-hidden">

      {/* ══ LIST PANEL ══════════════════════════════════════════════════════ */}
      <div className={[
        'flex flex-col border-r border-[#E8E8F0] dark:border-[#1E1E2E]',
        'bg-white dark:bg-[#141418]',
        selected ? 'hidden lg:flex lg:w-[360px] xl:w-[400px]' : 'w-full',
      ].join(' ')}>

        {/* ── Toolbar ── */}
        <div className="shrink-0 px-3 pt-3 pb-2 border-b border-[#E8E8F0] dark:border-[#1E1E2E] space-y-2">

          {/* Row 1: title + actions */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">Offres d'emploi</h1>
              <p className="text-[11px] text-[#94A3B8]">
                {loading ? '…' : `${filtered.length} offre${filtered.length > 1 ? 's' : ''}${appliedCount > 0 ? ` · ${appliedCount} postulé${appliedCount > 1 ? 's' : ''}` : ''}`}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {/* Sort dropdown */}
              <div ref={sortRef} className="relative">
                <button onClick={() => setShowSort(s => !s)}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11.5px] font-medium text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors">
                  {currentSort?.label}
                  <ChevronDown size={11} className={`transition-transform ${showSort ? 'rotate-180' : ''}`} />
                </button>
                {showSort && (
                  <div className="absolute right-0 top-full mt-1 z-50 w-[160px] bg-white dark:bg-[#1A1A25] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
                    {SORT_OPTIONS.map(o => (
                      <button key={o.value} onClick={() => { setSort(o.value); setShowSort(false) }}
                        className={`flex items-center justify-between w-full px-3 py-2.5 text-[12px] text-left transition-colors ${sort === o.value ? 'accent-text font-semibold bg-[#F5F3FF] dark:bg-[#1A1525]' : 'text-[#475569] dark:text-[#64748B] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A]'}`}>
                        {o.label}
                        {sort === o.value && <Check size={11} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Refresh */}
              <button onClick={refresh} disabled={refreshing}
                className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors disabled:opacity-50"
                title="Chercher de nouvelles offres">
                <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Row 2: search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input type="text" placeholder="Poste, entreprise, ville…" value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[#1A1A1A] dark:text-[#E2E8F0] text-[12.5px] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]">
                <X size={13} />
              </button>
            )}
          </div>

          {/* Row 3: date presets */}
          <div className="flex items-center gap-1.5">
            <Calendar size={12} className="text-[#94A3B8] shrink-0" />
            <div className="flex gap-1 flex-1">
              {DATE_PRESETS.map(p => (
                <button key={p.days} onClick={() => handleDayPreset(p.days)}
                  className={`flex-1 py-1 rounded-lg text-[11px] font-medium transition-all ${activeDays === p.days && !showCustomDate ? 'accent-bg text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A2A3A]'}`}>
                  {p.label}
                </button>
              ))}
              <button onClick={() => setShowCustomDate(c => !c)}
                className={`flex-1 py-1 rounded-lg text-[11px] font-medium transition-all ${showCustomDate ? 'accent-bg text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A2A3A]'}`}>
                Perso
              </button>
            </div>
          </div>

          {/* Custom date range */}
          {showCustomDate && (
            <div className="flex items-center gap-2">
              <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} max={today}
                className="flex-1 px-2 py-1.5 rounded-lg border border-[#E8E8F0] dark:border-[#2A2A3A] bg-white dark:bg-[#1E1E2E] text-[#1A1A1A] dark:text-[#E2E8F0] text-[11px] outline-none focus:border-[var(--accent)]/50" />
              <span className="text-[11px] text-[#94A3B8]">→</span>
              <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} max={today}
                className="flex-1 px-2 py-1.5 rounded-lg border border-[#E8E8F0] dark:border-[#2A2A3A] bg-white dark:bg-[#1E1E2E] text-[#1A1A1A] dark:text-[#E2E8F0] text-[11px] outline-none focus:border-[var(--accent)]/50" />
              <button onClick={handleCustomDate} disabled={!customFrom || !customTo}
                className="px-2.5 py-1.5 rounded-lg accent-bg text-white text-[11px] font-semibold disabled:opacity-40 hover:opacity-90">
                OK
              </button>
            </div>
          )}

          {/* ── Filter chips — always visible ── */}
          <div ref={filterRowRef} className="flex items-center gap-1.5 flex-wrap pt-1">

            {/* Contract dropdown */}
            <div className="relative">
              <button onClick={() => setOpenDrop(o => o === 'contract' ? null : 'contract')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${contractFilter !== 'Tous' ? 'accent-bg text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A2A3A]'}`}>
                {contractFilter !== 'Tous' ? contractFilter : 'Contrat'}
                <ChevronDown size={10} className={`transition-transform ${openDrop === 'contract' ? 'rotate-180' : ''}`} />
              </button>
              {openDrop === 'contract' && (
                <div className="absolute top-full mt-1 left-0 z-50 w-[130px] bg-white dark:bg-[#1A1A25] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
                  {CONTRACT_FILTERS.map(f => (
                    <button key={f} onClick={() => { setContractFilter(f); setOpenDrop(null) }}
                      className={`flex items-center justify-between w-full px-3 py-2 text-[11.5px] text-left transition-colors ${contractFilter === f ? 'accent-text font-semibold bg-[#F5F3FF] dark:bg-[#1A1525]' : 'text-[#475569] dark:text-[#64748B] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A]'}`}>
                      {f}
                      {contractFilter === f && <Check size={10} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Status dropdown */}
            <div className="relative">
              {(() => {
                const statusOptions = [{ value: 'Tous', label: 'Statut' }, { value: 'none', label: 'Non postulé' }, ...STATUSES.map(s => ({ value: s.value, label: s.label }))]
                const current = statusOptions.find(o => o.value === statusFilter)
                return (
                  <>
                    <button onClick={() => setOpenDrop(o => o === 'status' ? null : 'status')}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${statusFilter !== 'Tous' ? 'accent-bg text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A2A3A]'}`}>
                      {statusFilter !== 'Tous' ? current?.label : 'Statut'}
                      <ChevronDown size={10} className={`transition-transform ${openDrop === 'status' ? 'rotate-180' : ''}`} />
                    </button>
                    {openDrop === 'status' && (
                      <div className="absolute top-full mt-1 left-0 z-50 w-[145px] bg-white dark:bg-[#1A1A25] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
                        {statusOptions.map(f => (
                          <button key={f.value} onClick={() => { setStatusFilter(f.value); setOpenDrop(null) }}
                            className={`flex items-center justify-between w-full px-3 py-2 text-[11.5px] text-left transition-colors ${statusFilter === f.value ? 'accent-text font-semibold bg-[#F5F3FF] dark:bg-[#1A1525]' : 'text-[#475569] dark:text-[#64748B] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A]'}`}>
                            {f.label}
                            {statusFilter === f.value && <Check size={10} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )
              })()}
            </div>

            {/* Source dropdown — only shown if multiple sources exist */}
            {availableSources.length > 1 && (
              <div className="relative">
                <button onClick={() => setOpenDrop(o => o === 'source' ? null : 'source')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${sourceFilter !== 'Tous' ? 'accent-bg text-white' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B] hover:bg-[#E2E8F0] dark:hover:bg-[#2A2A3A]'}`}>
                  {sourceFilter !== 'Tous' ? (SOURCE_META[sourceFilter]?.label ?? sourceFilter) : 'Source'}
                  <ChevronDown size={10} className={`transition-transform ${openDrop === 'source' ? 'rotate-180' : ''}`} />
                </button>
                {openDrop === 'source' && (
                  <div className="absolute top-full mt-1 left-0 z-50 w-[155px] bg-white dark:bg-[#1A1A25] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] shadow-xl overflow-hidden">
                    {['Tous', ...availableSources].map(s => {
                      const label = s === 'Tous' ? 'Toutes' : (SOURCE_META[s]?.label ?? s)
                      return (
                        <button key={s} onClick={() => { setSourceFilter(s); setOpenDrop(null) }}
                          className={`flex items-center justify-between w-full px-3 py-2 text-[11.5px] text-left transition-colors ${sourceFilter === s ? 'accent-text font-semibold bg-[#F5F3FF] dark:bg-[#1A1525]' : 'text-[#475569] dark:text-[#64748B] hover:bg-[#F8F8F6] dark:hover:bg-[#2A2A3A]'}`}>
                          {label}
                          {sourceFilter === s && <Check size={10} />}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* City input */}
            <div className="relative">
              <MapPin size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
              <input type="text" placeholder="Ville…" value={cityFilter} onChange={e => setCityFilter(e.target.value)}
                className={`pl-6 py-1 rounded-full text-[11px] border bg-[#F1F5F9] dark:bg-[#1E1E2E] outline-none placeholder:text-[#94A3B8] transition-all ${cityFilter ? 'pr-6 border-[var(--accent)]/40 text-[#1A1A1A] dark:text-[#E2E8F0] w-[110px]' : 'pr-3 border-transparent text-[#64748B] w-[80px] focus:w-[110px] focus:border-[#E8E8F0] dark:focus:border-[#2A2A3A]'}`}
              />
              {cityFilter && (
                <button onClick={() => setCityFilter('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]">
                  <X size={10} />
                </button>
              )}
            </div>

            {/* Reset all filters */}
            {activeFiltersCount > 0 && (
              <button onClick={() => { setContractFilter('Tous'); setStatusFilter('Tous'); setSourceFilter('Tous'); setCityFilter('') }}
                className="flex items-center gap-1 px-2 py-1 rounded-full text-[10.5px] text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-all">
                <X size={9} /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* ── Job list ── */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-3 space-y-2">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="flex gap-3 p-3 rounded-xl border border-[#E8E8F0] dark:border-[#1E1E2E]">
                  <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 rounded bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse w-3/4" />
                    <div className="h-3 rounded bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse w-1/2" />
                    <div className="h-3 rounded bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#F1F5F9] dark:bg-[#1E1E2E] flex items-center justify-center text-[28px] mb-4">🔍</div>
              <p className="text-[14px] font-semibold text-[#475569] dark:text-[#64748B] mb-1">
                {jobs.length === 0 ? 'Aucune offre pour votre profil' : 'Aucune offre pour ces filtres'}
              </p>
              <p className="text-[12px] text-[#94A3B8] mb-5 max-w-[220px]">
                {jobs.length === 0
                  ? 'Vérifiez que votre poste recherché et votre ville sont renseignés dans votre profil'
                  : 'Élargissez la période ou réinitialisez les filtres'}
              </p>
              <div className="flex gap-2">
                {jobs.length === 0 && (
                  <a href="/dashboard/profile"
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#E8E8F0] dark:border-[#2A2A3A] text-[#475569] text-[12px] font-medium hover:border-[var(--accent)]/40 transition-colors">
                    Compléter mon profil
                  </a>
                )}
                <button onClick={refresh} disabled={refreshing}
                  className="flex items-center gap-2 px-4 py-2 rounded-full accent-bg text-white text-[12.5px] font-medium hover:opacity-90 transition-opacity">
                  <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                  Chercher des offres
                </button>
              </div>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {filtered.map(job => {
                const si = statusInfo(job.application_status)
                const isNew = daysAgo(job.created_at) === 0          // "Nouveau" = ajouté aujourd'hui
                const postedAgo = daysAgo(job.posted_at ?? job.created_at) // date de publication réelle
                const isSelected = selected?.id === job.id
                const salary = fmtSalary(job.salary_min, job.salary_max)
                return (
                  <button key={job.id} onClick={() => setSelected(job)}
                    className={[
                      'w-full text-left p-3 rounded-xl border transition-all duration-150 overflow-hidden',
                      si ? STATUS_BORDER[si.value] : '',
                      isSelected
                        ? 'accent-bg-10 border-[var(--accent)]/25 shadow-sm'
                        : 'bg-[#FAFAFA] dark:bg-[#141418] border-[#EBEBEB] dark:border-[#1E1E2E] hover:border-[var(--accent)]/20 hover:bg-white dark:hover:bg-[#1A1A25]',
                    ].join(' ')}>
                    <div className="flex gap-3 items-start">
                      {/* Avatar */}
                      <div className="relative shrink-0">
                        <CompanyAvatar company={job.company} jobTitle={job.title} size="sm" />
                        {job.ats_score != null && (
                          <div className="absolute -bottom-1 -right-1">
                            <ScorePill score={job.ats_score} />
                          </div>
                        )}
                      </div>
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1 mb-0.5">
                          <p className="text-[13px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] leading-tight line-clamp-1 flex-1">
                            {job.title}
                          </p>
                          {isNew && (
                            <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-full accent-bg-10 accent-text uppercase tracking-wide">
                              Nouveau
                            </span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#64748B] dark:text-[#475569] mb-2 line-clamp-1">
                          {job.company}{job.location ? ` · ${job.location}` : ''}
                        </p>
                        <div className="flex items-center gap-1 flex-wrap">
                          {job.contract_type && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#64748B]">
                              {job.contract_type}
                            </span>
                          )}
                          {salary && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#052E1A] text-[#059669] dark:text-[#34D399] font-medium">
                              {salary}
                            </span>
                          )}
                          {si && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${si.pill}`}>
                              {si.label}
                            </span>
                          )}
                          {job.letter_generated && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#052E1A] text-[#059669] dark:text-[#34D399]">
                              ✉ LM
                            </span>
                          )}
                          {/* Source badge */}
                          {job.source && <SourceBadge source={job.source} />}
                          {postedAgo !== null && (
                            <span className="text-[10px] text-[#CBD5E1] ml-auto">
                              {postedAgo === 0 ? "Aujourd'hui" : `il y a ${postedAgo}j`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ══ DETAIL PANEL ════════════════════════════════════════════════════ */}
      {selected ? (
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#F8F8F6] dark:bg-[#0F0F13]">

          {/* ── Header ── */}
          <div className="shrink-0 px-6 py-5 bg-white dark:bg-[#141418] border-b border-[#E8E8F0] dark:border-[#1E1E2E]">
            <div className="flex items-start gap-4">
              {/* Back (mobile) */}
              <button onClick={() => setSelected(null)}
                className="lg:hidden mt-1 p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors shrink-0">
                <ArrowLeft size={16} />
              </button>
              {/* Company avatar */}
              <CompanyAvatar company={selected.company} jobTitle={selected.title} size="lg" />
              {/* Title + meta */}
              <div className="flex-1 min-w-0">
                <h2 className="text-[20px] font-bold text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight mb-0.5">
                  {selected.title}
                </h2>
                <p className="text-[14px] text-[#64748B] dark:text-[#475569] mb-3 font-medium">
                  {selected.company}{selected.location ? ` · ${selected.location}` : ''}
                </p>
                {/* Meta chips */}
                <div className="flex flex-wrap gap-1.5">
                  {selected.contract_type && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#475569] dark:text-[#64748B] font-medium">
                      📋 {selected.contract_type}
                    </span>
                  )}
                  {selected.location && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#475569] dark:text-[#64748B] font-medium">
                      📍 {selected.location}
                    </span>
                  )}
                  {fmtSalary(selected.salary_min, selected.salary_max) && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-[#052E1A] text-[#059669] dark:text-[#34D399] font-medium">
                      💰 {fmtSalary(selected.salary_min, selected.salary_max)}/an
                    </span>
                  )}
                  {(selected.posted_at ?? selected.created_at) && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] px-2.5 py-1 rounded-full bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#475569] dark:text-[#64748B]">
                      📅 Publiée le {fmtDate(selected.posted_at ?? selected.created_at)}
                    </span>
                  )}
                  {selected.source && <SourceBadge source={selected.source} />}
                </div>
              </div>
              {/* ATS score + external link */}
              <div className="shrink-0 flex flex-col items-end gap-2">
                {selected.ats_score != null && (
                  <div className="text-right">
                    <p className={`text-[28px] font-bold leading-none ${selected.ats_score >= 80 ? 'text-[#059669]' : selected.ats_score >= 60 ? 'text-[#D97706]' : 'text-[#DC2626]'}`}>
                      {selected.ats_score}%
                    </p>
                    <p className="text-[10px] text-[#94A3B8] font-medium">Score ATS</p>
                  </div>
                )}
                {selected.url && (
                  <a href={selected.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E8E8F0] dark:border-[#2A2A3A] text-[11.5px] text-[#64748B] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:border-[#1A1A1A] dark:hover:border-[#E2E8F0] transition-all">
                    Voir l'offre <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="shrink-0 flex bg-white dark:bg-[#141418] border-b border-[#E8E8F0] dark:border-[#1E1E2E] px-6 gap-1">
            {([
              { id: 'description', label: 'Description', icon: FileText },
              { id: 'match',       label: 'Compatibilité CV', icon: Target },
              { id: 'letter',      label: 'Lettre de motivation', icon: Sparkles },
            ] as { id: DetailTab; label: string; icon: React.ElementType }[]).map(tab => (
              <button key={tab.id} onClick={() => setDetailTab(tab.id)}
                className={[
                  'flex items-center gap-1.5 px-3 py-3 text-[12.5px] font-medium border-b-2 transition-all',
                  detailTab === tab.id
                    ? 'border-[var(--accent)] accent-text'
                    : 'border-transparent text-[#64748B] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:border-[#E8E8F0] dark:hover:border-[#2A2A3A]',
                ].join(' ')}>
                <tab.icon size={13} />
                {tab.label}
                {tab.id === 'letter' && selected.letter_generated && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669] ml-0.5" />
                )}
              </button>
            ))}
          </div>

          {/* ── Tab content ── */}
          <div className="flex-1 overflow-y-auto px-6 py-5">

            {/* DESCRIPTION TAB */}
            {detailTab === 'description' && (
              <div className="space-y-4 max-w-2xl">
                {/* Pipeline tracker */}
                {selected.application_status && selected.application_status !== 'rejected' && (
                  <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <p className="text-[12px] font-semibold text-[#1A1A1A] dark:text-[#E2E8F0]">Suivi de candidature</p>
                      {selected.applied_at && (
                        <span className="text-[10.5px] text-[#94A3B8]">
                          · Postulé le {new Date(selected.applied_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {(['applied', 'interview', 'offer'] as const).map((step, i) => {
                        const steps = ['applied', 'interview', 'offer']
                        const currentIdx = steps.indexOf(selected.application_status ?? '')
                        const done = i <= currentIdx
                        const labels = ['Postulé', 'Entretien', 'Offre reçue']
                        return (
                          <div key={step} className="flex items-center flex-1">
                            <div className="flex flex-col items-center gap-1.5">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${done ? 'accent-bg text-white shadow-sm' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E] text-[#94A3B8]'}`}>
                                {done ? '✓' : i + 1}
                              </div>
                              <span className={`text-[10px] font-medium whitespace-nowrap ${done ? 'accent-text' : 'text-[#94A3B8]'}`}>{labels[i]}</span>
                            </div>
                            {i < 2 && <div className={`flex-1 h-[2px] mx-1 mb-4 rounded-full ${done && i < currentIdx ? 'accent-bg' : 'bg-[#E8E8F0] dark:bg-[#2A2A3A]'}`} />}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
                {selected.application_status === 'rejected' && (
                  <div className="bg-[#FEF2F2] dark:bg-[#2A1010] rounded-2xl border border-[#FECACA] dark:border-[#7F1D1D] p-4 text-[13px] text-[#DC2626] dark:text-[#F87171]">
                    Candidature refusée. Gardez la tête haute ! 💪
                  </div>
                )}

                {/* Description */}
                <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider">Description du poste</h3>
                    {fetchingDesc && (
                      <span className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                        <RefreshCw size={11} className="animate-spin" /> Chargement…
                      </span>
                    )}
                  </div>
                  {selected.description ? (
                    <p className="text-[13.5px] text-[#374151] dark:text-[#9CA3AF] leading-relaxed whitespace-pre-wrap">
                      {selected.description}
                    </p>
                  ) : fetchingDesc ? (
                    <div className="space-y-2.5">
                      {[85, 70, 90, 60, 75].map((w, i) => (
                        <div key={i} className="h-3.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-[13px] text-[#94A3B8] mb-3">Description non disponible</p>
                      {selected.url && (
                        <a href={selected.url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12.5px] accent-text hover:underline font-medium">
                          Voir l'offre complète <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MATCH TAB */}
            {detailTab === 'match' && (
              <div className="max-w-2xl bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-5">
                <CvMatchPanel
                  jobId={selected.id}
                  cached={cvResults[selected.id] ?? null}
                  activeCvId={activeCvId}
                  activeCvName={activeCvName}
                  onResult={entry => {
                    setCvResults(prev => ({ ...prev, [selected.id]: entry }))
                    updateJobAtsScore(selected.id, entry.result.score)
                  }}
                  onClear={() => setCvResults(prev => { const n = { ...prev }; delete n[selected.id]; return n })}
                />
              </div>
            )}

            {/* LETTER TAB */}
            {detailTab === 'letter' && (
              <div className="max-w-2xl space-y-4">
                {selected.letter_generated ? (
                  <>
                    <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[12px] font-bold text-[#94A3B8] uppercase tracking-wider">Lettre de motivation</h3>
                        <Link href={`/dashboard/jobs/${selected.id}/letter`}
                          className="flex items-center gap-1 text-[12px] accent-text hover:underline font-medium">
                          Éditer <ExternalLink size={11} />
                        </Link>
                      </div>
                      {loadingLetter ? (
                        <div className="space-y-2.5">
                          {[80, 65, 90, 70, 55, 85].map((w, i) => (
                            <div key={i} className="h-3.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1E1E2E] animate-pulse" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      ) : letterContent ? (
                        <p className="text-[13.5px] text-[#374151] dark:text-[#9CA3AF] leading-relaxed whitespace-pre-wrap">
                          {letterContent}
                        </p>
                      ) : (
                        <p className="text-[13px] text-[#94A3B8] text-center py-4">Erreur de chargement</p>
                      )}
                    </div>
                    <Link href={`/dashboard/jobs/${selected.id}/letter`}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#1E1E2E] text-[13px] font-medium text-[#475569] dark:text-[#64748B] hover:border-[var(--accent)]/40 hover:accent-text transition-all bg-white dark:bg-[#141418]">
                      <FileText size={14} /> Ouvrir l'éditeur complet
                    </Link>
                  </>
                ) : (
                  <div className="bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl accent-bg-10 flex items-center justify-center mx-auto mb-4">
                      <Sparkles size={24} className="accent-text" />
                    </div>
                    <h3 className="text-[16px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] mb-2">
                      Générer une lettre de motivation
                    </h3>
                    <p className="text-[13px] text-[#94A3B8] mb-6 max-w-sm mx-auto leading-relaxed">
                      JobPilot génère une lettre personnalisée basée sur votre profil, votre CV et cette offre.
                    </p>
                    <button onClick={() => handleGenerateLetter(selected)} disabled={generatingLetter === selected.id}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full accent-bg text-white text-[13.5px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 shadow-md shadow-[var(--accent)]/20">
                      {generatingLetter === selected.id ? (
                        <><RefreshCw size={14} className="animate-spin" /> Génération en cours…</>
                      ) : (
                        <><Sparkles size={14} /> Générer avec l'IA</>
                      )}
                    </button>
                    {!activeCvId && (
                      <p className="text-[11.5px] text-[#94A3B8] mt-4">
                        Conseil : <Link href="/dashboard/cv" className="accent-text underline">uploadez votre CV</Link> pour une lettre plus personnalisée
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Bottom action bar ── */}
          <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 bg-white dark:bg-[#141418] border-t border-[#E8E8F0] dark:border-[#1E1E2E]">
            <StatusDropdown
              jobId={selected.id}
              current={selected.application_status}
              onChange={s => updateJobStatus(selected.id, s)}
            />
            <div className="flex items-center gap-2">
              {selected.letter_generated ? (
                <Link href={`/dashboard/jobs/${selected.id}/letter`}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[12.5px] font-semibold hover:opacity-90 transition-opacity">
                  <FileText size={13} /> Voir la lettre
                </Link>
              ) : (
                <button onClick={() => handleGenerateLetter(selected)} disabled={generatingLetter === selected.id}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full accent-bg text-white text-[12.5px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm">
                  {generatingLetter === selected.id
                    ? <><RefreshCw size={13} className="animate-spin" /> Génération…</>
                    : <><Sparkles size={13} /> Générer la lettre</>}
                </button>
              )}
            </div>
          </div>
        </div>

      ) : null}
    </div>
  )
}

export default function JobsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-full items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
      </div>
    }>
      <JobsPageInner />
    </Suspense>
  )
}

'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import { Plus, Trash2, CheckCircle, Clock } from 'lucide-react'
import api from '@/lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────
interface RadarData {
  skills: number; experience: number; education: number
  format: number; length: number; keywords: number
}
interface SavedCV {
  id: string; file_name: string; ats_score: number | null
  created_at: string; is_active: boolean; word_count: number | null
}
interface CVAnalysis extends SavedCV {
  skills?: string[]; keywords_found?: string[]; keywords_missing?: string[]
  suggestions?: string[]; summary?: string; strengths?: string[]
  weaknesses?: string[]; radar?: RadarData; ai_summary?: string
}

// ── Radar axes ────────────────────────────────────────────────────────────────
const AXES: { key: keyof RadarData; lines: string[] }[] = [
  { key: 'skills',     lines: ['Compétences'] },
  { key: 'experience', lines: ['Expérience'] },
  { key: 'education',  lines: ['Formation'] },
  { key: 'format',     lines: ['Mise en', 'forme'] },
  { key: 'length',     lines: ['Longueur'] },
  { key: 'keywords',   lines: ['Mots-clés'] },
]

// ── Suggestion themes ─────────────────────────────────────────────────────────
const THEMES = [
  {
    id: 'format', label: 'Format & Structure', icon: '📐',
    textColor: 'text-[#7C3AED] dark:text-[#A78BFA]',
    bg: 'bg-[#F5F3FF] dark:bg-[#1A1525]', border: 'border-[#7C3AED]/20',
    keywords: ['format', 'mise en page', 'longueur', 'police', 'section', 'page', 'marge', 'lisibilité', 'structure', 'présentation'],
  },
  {
    id: 'content', label: 'Contenu & Impact', icon: '✍️',
    textColor: 'text-[#2563EB] dark:text-[#60A5FA]',
    bg: 'bg-[#EFF6FF] dark:bg-[#0F1A2E]', border: 'border-[#2563EB]/20',
    keywords: ['expérience', 'résultat', 'chiffre', 'quantif', 'verbe', 'action', 'impact', 'réalisation', 'mission', 'poste'],
  },
  {
    id: 'keywords', label: 'Mots-clés & ATS', icon: '🎯',
    textColor: 'text-[#059669] dark:text-[#34D399]',
    bg: 'bg-[#ECFDF5] dark:bg-[#0F2419]', border: 'border-[#059669]/20',
    keywords: ['mot-clé', 'ats', 'compétence', 'keyword', 'technologie', 'outil', 'logiciel', 'certification', 'technique'],
  },
  {
    id: 'other', label: 'Conseils généraux', icon: '💡',
    textColor: 'text-[#D97706] dark:text-[#FCD34D]',
    bg: 'bg-[#FFFBEB] dark:bg-[#1A1300]', border: 'border-[#D97706]/20',
    keywords: [],
  },
]

function categorizeSuggestion(s: string): string {
  const lower = s.toLowerCase()
  for (const t of THEMES.slice(0, -1)) {
    if (t.keywords.some(k => lower.includes(k))) return t.id
  }
  return 'other'
}

// ── Radar Chart (fixed) ───────────────────────────────────────────────────────
function RadarChart({ data }: { data: RadarData }) {
  const cx = 210, cy = 175, r = 100, labelDist = 148
  const angleStep = (2 * Math.PI) / AXES.length
  const startAngle = -Math.PI / 2

  const pt = (idx: number, val: number) => {
    const a = startAngle + idx * angleStep
    const d = (val / 100) * r
    return { x: cx + d * Math.cos(a), y: cy + d * Math.sin(a) }
  }
  const lp = (idx: number) => {
    const a = startAngle + idx * angleStep
    const x = cx + labelDist * Math.cos(a)
    const y = cy + labelDist * Math.sin(a)
    const cos = Math.cos(a)
    const anchor: 'start' | 'end' | 'middle' = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle'
    return { x, y, anchor }
  }

  const gridLevels = [25, 50, 75, 100]
  const dataPoints = AXES.map((ax, i) => pt(i, data[ax.key] ?? 0))
  const dataPolygon = dataPoints.map(p => `${p.x},${p.y}`).join(' ')

  return (
    <svg viewBox="0 0 420 360" className="w-full max-w-[380px] mx-auto">
      {/* Grid */}
      {gridLevels.map(lvl => (
        <polygon key={lvl}
          points={AXES.map((_, i) => { const p = pt(i, lvl); return `${p.x},${p.y}` }).join(' ')}
          fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1"
          className="text-[#1A1A1A] dark:text-[#F0EFEB]"
        />
      ))}
      {/* Axis lines */}
      {AXES.map((_, i) => {
        const p = pt(i, 100)
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" className="text-[#1A1A1A] dark:text-[#F0EFEB]" />
      })}
      {/* Data polygon */}
      <polygon points={dataPolygon} fill="var(--accent)" fillOpacity="0.12" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Data dots */}
      {dataPoints.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--accent)" />)}
      {/* Labels */}
      {AXES.map((ax, i) => {
        const l = lp(i)
        const val = data[ax.key] ?? 0
        const lines = ax.lines
        return (
          <text key={i} x={l.x} y={l.y} textAnchor={l.anchor} dominantBaseline="middle" fontSize="10" fill="currentColor" className="text-[#555] dark:text-[#999]">
            {lines.map((line, li) => (
              <tspan key={li} x={l.x} dy={li === 0 ? (lines.length > 1 ? '-9' : '0') : '14'} fontWeight="500">{line}</tspan>
            ))}
            <tspan x={l.x} dy={lines.length > 1 ? '16' : '13'} fontWeight="800" fill="var(--accent)" fontSize="11">{val}</tspan>
          </text>
        )
      })}
    </svg>
  )
}

// ── Score Ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const r = 52, circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 80 ? '#059669' : score >= 60 ? '#D97706' : '#DC2626'
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Bon' : 'À améliorer'
  return (
    <div className="flex flex-col items-center gap-3 shrink-0">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="12" className="text-[#1A1A1A] dark:text-[#F0EFEB]" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`} transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dasharray 1s ease' }} />
        <text x="65" y="58" textAnchor="middle" fontSize="28" fontWeight="800" fill={color}>{score}</text>
        <text x="65" y="76" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.35">/100</text>
      </svg>
      <span className="text-[12.5px] font-bold px-3 py-1 rounded-full" style={{ color, backgroundColor: `${color}18` }}>
        {label}
      </span>
    </div>
  )
}

// ── CV Card ───────────────────────────────────────────────────────────────────
function CVCard({ cv, selected, onSelect, onDelete }: {
  cv: SavedCV; selected: boolean; onSelect: () => void; onDelete: () => void
}) {
  const scoreColor = cv.ats_score == null ? '#888'
    : cv.ats_score >= 80 ? '#059669' : cv.ats_score >= 60 ? '#D97706' : '#DC2626'
  const date = new Date(cv.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

  return (
    <div onClick={onSelect}
      className={`relative flex-shrink-0 w-44 p-4 rounded-2xl border-2 cursor-pointer transition-all select-none
        ${selected
          ? 'border-[var(--accent)] bg-white dark:bg-[#161616] shadow-sm'
          : 'border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] hover:border-[#AAA] dark:hover:border-[#555]'
        }`}
    >
      {selected && (
        <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full accent-bg flex items-center justify-center">
          <CheckCircle size={11} className="text-white" />
        </div>
      )}
      <div className="text-[32px] mb-2.5">📄</div>
      <p className="text-[12px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] truncate mb-1">
        {cv.file_name.replace(/\.pdf$/i, '')}
      </p>
      {cv.ats_score != null && (
        <p className="text-[12px] font-bold mb-2" style={{ color: scoreColor }}>
          Score ATS : {cv.ats_score}
        </p>
      )}
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] text-[#888] flex items-center gap-1">
          <Clock size={9} />{date}
        </span>
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="p-1 rounded-lg text-[#CCC] dark:text-[#555] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-colors"
        >
          <Trash2 size={11} />
        </button>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function CVPage() {
  const [cvList, setCvList] = useState<SavedCV[]>([])
  const [selected, setSelected] = useState<CVAnalysis | null>(null)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const loadAnalysis = useCallback(async (id: string) => {
    setLoadingAnalysis(true)
    try {
      const res = await api.get(`/resume/${id}`)
      setSelected(res.data)
    } catch {}
    finally { setLoadingAnalysis(false) }
  }, [])

  useEffect(() => {
    api.get('/resume/list')
      .then(res => {
        setCvList(res.data)
        const active = res.data.find((c: SavedCV) => c.is_active)
        if (active) loadAnalysis(active.id)
      })
      .catch(() => {})
      .finally(() => setLoadingList(false))
  }, [loadAnalysis])

  const handleSelect = (cv: SavedCV) => {
    api.put(`/resume/${cv.id}/select`).catch(() => {})
    setCvList(prev => prev.map(c => ({ ...c, is_active: c.id === cv.id })))
    loadAnalysis(cv.id)
    setShowUpload(false)
  }

  const handleDelete = async (id: string) => {
    await api.delete(`/resume/${id}`).catch(() => {})
    const updated = cvList.filter(c => c.id !== id)
    setCvList(updated)
    if (selected?.id === id) {
      setSelected(null)
      if (updated.length > 0) {
        const next = updated[0]
        setCvList(prev => prev.map(c => ({ ...c, is_active: c.id === next.id })))
        loadAnalysis(next.id)
      }
    }
  }

  const uploadFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) { setError('Seuls les fichiers PDF sont acceptés.'); return }
    if (file.size > 5 * 1024 * 1024) { setError('Le fichier est trop grand (max 5 MB).'); return }
    setUploading(true); setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/resume/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      const analysis: CVAnalysis = res.data?.resume ?? res.data
      setSelected(analysis)
      const newCard: SavedCV = {
        id: analysis.id, file_name: analysis.file_name, ats_score: analysis.ats_score ?? null,
        created_at: analysis.created_at, is_active: true, word_count: analysis.word_count ?? null,
      }
      setCvList(prev => [newCard, ...prev.map(c => ({ ...c, is_active: false }))])
      setShowUpload(false)
    } catch (err: any) {
      setError(err.response?.data?.detail || "Erreur lors de l'analyse. Réessayez.")
    } finally { setUploading(false) }
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }, [uploadFile])

  // Group suggestions by theme
  const groupedSuggestions = () => {
    const sug = selected?.suggestions ?? []
    const groups: Record<string, string[]> = { format: [], content: [], keywords: [], other: [] }
    sug.forEach(s => groups[categorizeSuggestion(s)].push(s))
    return THEMES.filter(t => groups[t.id].length > 0).map(t => ({ ...t, items: groups[t.id] }))
  }

  const showEmpty = !loadingList && cvList.length === 0 && !showUpload
  const hasAnalysis = selected && (selected.ats_score != null || selected.radar)

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">

      {/* Header */}
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="font-serif text-[32px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight mb-1">Mon CV</h1>
          <p className="text-[14px] text-[#888]">Analysez et optimisez vos CVs pour maximiser vos chances.</p>
        </div>
        <div className="flex items-center gap-2 mt-1 shrink-0">
          <a href="https://www.canva.com/resumes/" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] text-[12px] font-medium text-[#555] dark:text-[#AAA] hover:border-[#7D2AE8] hover:text-[#7D2AE8] transition-colors">
            <svg width="13" height="13" viewBox="0 0 74 74" fill="none"><circle cx="37" cy="37" r="37" fill="#7D2AE8"/><path d="M45.5 28.5C45.5 28.5 44 24 37 24C30 24 25.5 29.5 25.5 37C25.5 44.5 30 50 37 50C44 50 46 45.5 46 45.5" stroke="white" strokeWidth="3.5" strokeLinecap="round"/><circle cx="37" cy="37" r="5" fill="white"/></svg>
            Canva
          </a>
          <button
            onClick={() => { setShowUpload(true); setError('') }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl accent-bg text-white text-[12px] font-medium hover:opacity-90 transition-opacity"
          >
            <Plus size={13} /> Nouveau CV
          </button>
        </div>
      </div>

      {/* CV Library */}
      {!loadingList && cvList.length > 0 && !showUpload && (
        <div className="mb-6">
          <p className="text-[11px] font-semibold text-[#AAA] uppercase tracking-widest mb-3">CVs sauvegardés</p>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {cvList.map(cv => (
              <CVCard key={cv.id} cv={cv} selected={cv.is_active}
                onSelect={() => handleSelect(cv)}
                onDelete={() => handleDelete(cv.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Upload zone */}
      {(showUpload || showEmpty) && (
        <div className="mb-6">
          {showUpload && cvList.length > 0 && (
            <div className="flex items-center justify-between mb-3">
              <p className="text-[13px] font-medium text-[#555] dark:text-[#AAA]">Ajouter un nouveau CV</p>
              <button onClick={() => { setShowUpload(false); setError('') }}
                className="text-[12px] text-[#888] hover:text-[#1A1A1A] dark:hover:text-[#F0EFEB] transition-colors">
                Annuler
              </button>
            </div>
          )}
          <div
            onDrop={onDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onClick={() => !uploading && inputRef.current?.click()}
            className={[
              'rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all',
              dragging ? 'border-[var(--accent)] bg-[#F5F3FF] dark:bg-[#1A1525] scale-[1.01]'
              : uploading ? 'border-[#E8E4DC] dark:border-[#2A2A2A] bg-[#F7F7F5] dark:bg-[#111] cursor-wait'
              : 'border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] hover:border-[var(--accent)]',
            ].join(' ')}
          >
            <input ref={inputRef} type="file" accept=".pdf" className="hidden" disabled={uploading}
              onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0])} />
            {uploading ? (
              <>
                <div className="text-[44px] mb-3">⏳</div>
                <p className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] mb-1">Analyse IA en cours…</p>
                <p className="text-[12.5px] text-[#888]">Votre CV est lu et scoré, quelques secondes suffisent.</p>
                <div className="mt-4 flex justify-center gap-1.5">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full accent-bg animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="text-[44px] mb-3">{dragging ? '📂' : '📄'}</div>
                <p className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] mb-1">
                  {dragging ? 'Déposez votre CV ici' : 'Glissez votre CV ici'}
                </p>
                <p className="text-[13px] text-[#888] mb-3">ou cliquez pour parcourir</p>
                <span className="inline-block px-3 py-1.5 rounded-full border border-[#E8E4DC] dark:border-[#2A2A2A] text-[11.5px] text-[#888]">
                  PDF uniquement · max 5 MB
                </span>
              </>
            )}
          </div>
          {error && <p className="mt-3 text-[13px] text-[#DC2626] dark:text-[#F87171]">{error}</p>}
        </div>
      )}

      {/* Loading */}
      {loadingAnalysis && (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
        </div>
      )}

      {/* Analysis */}
      {hasAnalysis && !loadingAnalysis && !showUpload && (
        <div className="space-y-5">

          {/* Score + Radar */}
          <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
            <p className="text-[11px] font-semibold text-[#AAA] uppercase tracking-widest mb-5">Score ATS & Profil radar</p>
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
              {selected.ats_score != null && <ScoreRing score={selected.ats_score} />}
              {selected.radar && Object.keys(selected.radar).length > 0 && (
                <div className="flex-1 w-full"><RadarChart data={selected.radar} /></div>
              )}
            </div>
            {(selected.ai_summary || selected.summary) && (
              <div className="mt-5 pt-5 border-t border-[#F0EFEB] dark:border-[#2A2A2A]">
                <p className="text-[11px] font-semibold text-[#AAA] uppercase tracking-widest mb-2">Résumé de votre CV</p>
                <p className="text-[13.5px] text-[#444] dark:text-[#BBB] leading-relaxed">
                  {selected.ai_summary || selected.summary}
                </p>
              </div>
            )}
          </div>

          {/* Forces / À améliorer */}
          {((selected.strengths?.length ?? 0) > 0 || (selected.weaknesses?.length ?? 0) > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(selected.strengths?.length ?? 0) > 0 && (
                <div className="p-5 bg-[#ECFDF5] dark:bg-[#0A1F14] rounded-2xl border border-[#059669]/20">
                  <h3 className="text-[11px] font-bold text-[#059669] uppercase tracking-widest mb-3">
                    ✅ Vos forces
                  </h3>
                  <ul className="space-y-2.5">
                    {selected.strengths!.map((s, i) => (
                      <li key={i} className="text-[13px] text-[#065F46] dark:text-[#6EE7B7] leading-snug flex gap-2">
                        <span className="shrink-0 text-[#059669] font-bold">·</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(selected.weaknesses?.length ?? 0) > 0 && (
                <div className="p-5 bg-[#FFFBEB] dark:bg-[#1A1200] rounded-2xl border border-[#D97706]/20">
                  <h3 className="text-[11px] font-bold text-[#D97706] uppercase tracking-widest mb-3">
                    🔶 Axes d'amélioration
                  </h3>
                  <ul className="space-y-2.5">
                    {selected.weaknesses!.map((s, i) => (
                      <li key={i} className="text-[13px] text-[#92400E] dark:text-[#FCD34D] leading-snug flex gap-2">
                        <span className="shrink-0 text-[#D97706] font-bold">·</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Suggestions par thème */}
          {groupedSuggestions().length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-[#AAA] uppercase tracking-widest mb-3">Conseils personnalisés</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {groupedSuggestions().map(theme => (
                  <div key={theme.id} className={`p-4 rounded-2xl border ${theme.bg} ${theme.border}`}>
                    <h4 className={`text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5 ${theme.textColor}`}>
                      <span>{theme.icon}</span> {theme.label}
                    </h4>
                    <ul className="space-y-2">
                      {theme.items.map((item, i) => (
                        <li key={i} className={`text-[12.5px] leading-snug flex gap-2 ${theme.textColor}`}>
                          <span className="shrink-0 mt-0.5 font-bold">→</span>
                          <span className="opacity-85">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compétences */}
          {(selected.skills?.length ?? 0) > 0 && (
            <div className="p-5 bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A]">
              <p className="text-[11px] font-semibold text-[#AAA] uppercase tracking-widest mb-3">
                Compétences détectées · {selected.skills!.length}
              </p>
              <div className="flex flex-wrap gap-2">
                {selected.skills!.map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-full bg-[#F7F7F5] dark:bg-[#222] border border-[#E8E4DC] dark:border-[#333] text-[12.5px] text-[#444] dark:text-[#CCC]">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Mots-clés */}
          {((selected.keywords_found?.length ?? 0) > 0 || (selected.keywords_missing?.length ?? 0) > 0) && (
            <div className="grid grid-cols-2 gap-3">
              {(selected.keywords_found?.length ?? 0) > 0 && (
                <div className="p-4 bg-[#ECFDF5] dark:bg-[#0A1F14] rounded-2xl border border-[#059669]/20">
                  <p className="text-[11px] font-bold text-[#059669] uppercase tracking-widest mb-3">✅ Présents</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.keywords_found!.slice(0, 12).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-full bg-[#059669]/10 text-[#059669] dark:text-[#34D399] text-[11.5px] font-medium">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
              {(selected.keywords_missing?.length ?? 0) > 0 && (
                <div className="p-4 bg-[#FFFBEB] dark:bg-[#1A1200] rounded-2xl border border-[#D97706]/20">
                  <p className="text-[11px] font-bold text-[#D97706] uppercase tracking-widest mb-3">⚠️ À ajouter</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.keywords_missing!.slice(0, 12).map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-full bg-[#D97706]/10 text-[#D97706] dark:text-[#FCD34D] text-[11.5px] font-medium">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  )
}

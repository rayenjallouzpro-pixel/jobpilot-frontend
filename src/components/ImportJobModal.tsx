'use client'
import { useState } from 'react'
import { X, Link2, PenLine, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import api from '@/lib/api'

interface ImportedJob {
  id: string
  title: string
  company: string
  location?: string
  url?: string
  description?: string
  contract_type?: string
  salary?: string
}

interface Props {
  onClose: () => void
  onImported: (job: ImportedJob) => void
}

export default function ImportJobModal({ onClose, onImported }: Props) {
  const [tab, setTab] = useState<'url' | 'manual'>('url')

  // URL tab state
  const [url, setUrl] = useState('')
  const [urlLoading, setUrlLoading] = useState(false)
  const [urlError, setUrlError] = useState('')

  // Manual tab state
  const [form, setForm] = useState({
    title: '', company: '', location: '', url: '',
    description: '', contract_type: '', salary: '',
  })
  const [manualLoading, setManualLoading] = useState(false)
  const [manualError, setManualError] = useState('')

  const handleUrlImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setUrlLoading(true)
    setUrlError('')
    try {
      const res = await api.post('/jobs/import-url', { url: url.trim() })
      onImported(res.data.job)
      onClose()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setUrlError(msg || 'Impossible d\'importer cette URL.')
    } finally {
      setUrlLoading(false)
    }
  }

  const handleManualImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.company.trim()) {
      setManualError('Le titre et l\'entreprise sont obligatoires.')
      return
    }
    setManualLoading(true)
    setManualError('')
    try {
      const payload = Object.fromEntries(
        Object.entries(form).filter(([, v]) => v.trim() !== '')
      )
      const res = await api.post('/jobs/import', payload)
      onImported(res.data.job)
      onClose()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setManualError(msg || 'Erreur lors de l\'import.')
    } finally {
      setManualLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[#F1F5F9] dark:border-[#1E1E2E]">
          <h2 className="text-[16px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">
            Importer une offre
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-4 pb-0">
          <button
            onClick={() => setTab('url')}
            className={[
              'flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium transition-all',
              tab === 'url'
                ? 'bg-[#7C3AED]/10 text-[#7C3AED]'
                : 'text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E]',
            ].join(' ')}
          >
            <Link2 size={13} />
            Depuis une URL
          </button>
          <button
            onClick={() => setTab('manual')}
            className={[
              'flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium transition-all',
              tab === 'manual'
                ? 'bg-[#7C3AED]/10 text-[#7C3AED]'
                : 'text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E]',
            ].join(' ')}
          >
            <PenLine size={13} />
            Saisie manuelle
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {tab === 'url' ? (
            <form onSubmit={handleUrlImport} className="space-y-4">
              <p className="text-[12.5px] text-[#64748B] dark:text-[#475569]">
                Collez le lien d'une offre (LinkedIn, Indeed, France Travail…) et on extrait les infos automatiquement.
              </p>
              <div>
                <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                  URL de l'offre
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/jobs/view/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                  required
                  autoFocus
                />
              </div>
              {urlError && (
                <div className="flex items-center gap-2 text-[12px] text-[#DC2626] bg-[#FEF2F2] dark:bg-[#2A1010] px-3 py-2 rounded-lg">
                  <AlertCircle size={13} />
                  {urlError}
                </div>
              )}
              <button
                type="submit"
                disabled={urlLoading || !url.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {urlLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                {urlLoading ? 'Import en cours…' : 'Importer'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleManualImport} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    Titre du poste <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Développeur Full-Stack"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                    required
                    autoFocus
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    Entreprise <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                    placeholder="Acme Corp"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                    required
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    Localisation
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="Paris, France"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    Type de contrat
                  </label>
                  <select
                    value={form.contract_type}
                    onChange={e => setForm(f => ({ ...f, contract_type: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                  >
                    <option value="">—</option>
                    <option value="CDI">CDI</option>
                    <option value="CDD">CDD</option>
                    <option value="Stage">Stage</option>
                    <option value="Alternance">Alternance</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Temps partiel">Temps partiel</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    Salaire
                  </label>
                  <input
                    type="text"
                    value={form.salary}
                    onChange={e => setForm(f => ({ ...f, salary: e.target.value }))}
                    placeholder="45k – 55k €"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11.5px] font-medium text-[#64748B] dark:text-[#475569] mb-1.5">
                    URL de l'offre
                  </label>
                  <input
                    type="url"
                    value={form.url}
                    onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none focus:border-[#7C3AED]/50 focus:ring-2 focus:ring-[#7C3AED]/10 transition-all"
                  />
                </div>
              </div>
              {manualError && (
                <div className="flex items-center gap-2 text-[12px] text-[#DC2626] bg-[#FEF2F2] dark:bg-[#2A1010] px-3 py-2 rounded-lg">
                  <AlertCircle size={13} />
                  {manualError}
                </div>
              )}
              <button
                type="submit"
                disabled={manualLoading || !form.title.trim() || !form.company.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {manualLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                {manualLoading ? 'Import en cours…' : 'Ajouter l\'offre'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

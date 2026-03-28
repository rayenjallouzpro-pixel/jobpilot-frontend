'use client'
import { useState, useEffect } from 'react'
import api from '@/lib/api'
import { applyTheme, useTheme, ACCENT_PRESETS } from '@/lib/useTheme'

export default function Settings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [settings, setSettings] = useState<any>({
    theme: 'light',
    language: 'fr',
    email_notifications: true,
    push_notifications: false,
    alert_frequency: 'daily',
  })
  const { accent, changeAccent } = useTheme()

  useEffect(() => {
    api.get('/settings/')
      .then(res => {
        setSettings(res.data)
        applyTheme(res.data.theme)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleThemeChange = (theme: string) => {
    setSettings((s: any) => ({ ...s, theme }))
    applyTheme(theme as 'light' | 'dark')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/settings/', settings)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {}
    finally { setSaving(false) }
  }

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={[
        'relative w-11 h-6 rounded-full transition-colors shrink-0',
        value ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB]' : 'bg-[#E8E4DC] dark:bg-[#2A2A2A]',
      ].join(' ')}
    >
      <span
        className={[
          'absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white dark:bg-[#1A1A1A] shadow-sm transition-all',
          value ? 'left-[23px]' : 'left-[3px]',
        ].join(' ')}
      />
    </button>
  )

  const selectClass = "px-3 py-2 rounded-lg border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[13px] outline-none focus:border-[#1A1A1A] dark:focus:border-[#F0EFEB] transition-colors cursor-pointer"

  if (loading) return (
    <div className="flex items-center justify-center min-h-[200px] text-[14px] text-[#888]">
      Chargement...
    </div>
  )

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-[32px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-none">
          Paramètres
        </h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 rounded-full bg-[#1A1A1A] dark:bg-[#F0EFEB] text-white dark:text-[#1A1A1A] text-[13px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {saving ? 'Sauvegarde...' : 'Sauvegarder'}
        </button>
      </div>

      {success && (
        <div className="bg-[#ECFDF5] dark:bg-[#0F2419] text-[#065F46] dark:text-[#6EE7B7] border border-[#6EE7B7]/30 dark:border-[#064E3B] rounded-xl px-4 py-3 text-[13px] mb-6">
          ✓ Paramètres sauvegardés
        </div>
      )}

      <p className="text-[11px] font-semibold text-[#888] uppercase tracking-widest mb-3">Apparence</p>
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] mb-6 divide-y divide-[#F0EFEB] dark:divide-[#2A2A2A]">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Thème</p>
            <p className="text-[12px] text-[#888] mt-0.5">Choisissez l'apparence de l'interface</p>
          </div>
          <select className={selectClass} value={settings.theme} onChange={e => handleThemeChange(e.target.value)}>
            <option value="light">Clair</option>
            <option value="dark">Sombre</option>
            <option value="system">Système</option>
          </select>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Couleur d'accentuation</p>
            <p className="text-[12px] text-[#888] mt-0.5">Personnalisez la couleur principale de l'interface</p>
          </div>
          <div className="flex items-center gap-2">
            {ACCENT_PRESETS.map(p => (
              <button
                key={p.id}
                title={p.label}
                onClick={() => changeAccent(p.id)}
                className="w-6 h-6 rounded-full transition-transform hover:scale-110 focus:outline-none"
                style={{
                  backgroundColor: p.hex,
                  boxShadow: accent === p.id ? `0 0 0 2px white, 0 0 0 4px ${p.hex}` : 'none',
                }}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Langue</p>
            <p className="text-[12px] text-[#888] mt-0.5">Langue de l'interface</p>
          </div>
          <select className={selectClass} value={settings.language} onChange={e => setSettings({ ...settings, language: e.target.value })}>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-[#888] uppercase tracking-widest mb-3">Notifications</p>
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] mb-6 divide-y divide-[#F0EFEB] dark:divide-[#2A2A2A]">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Notifications email</p>
            <p className="text-[12px] text-[#888] mt-0.5">Recevoir les offres par email chaque matin</p>
          </div>
          <Toggle value={settings.email_notifications} onChange={v => setSettings({ ...settings, email_notifications: v })} />
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Notifications push</p>
            <p className="text-[12px] text-[#888] mt-0.5">Alertes sur votre téléphone</p>
          </div>
          <Toggle value={settings.push_notifications} onChange={v => setSettings({ ...settings, push_notifications: v })} />
        </div>
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Fréquence des alertes</p>
            <p className="text-[12px] text-[#888] mt-0.5">À quelle fréquence recevoir vos offres</p>
          </div>
          <select className={selectClass} value={settings.alert_frequency} onChange={e => setSettings({ ...settings, alert_frequency: e.target.value })}>
            <option value="daily">Quotidienne</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="realtime">Temps réel</option>
          </select>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-[#888] uppercase tracking-widest mb-3">Sécurité</p>
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] mb-6">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Mot de passe</p>
            <p className="text-[12px] text-[#888] mt-0.5">Modifier votre mot de passe</p>
          </div>
          <a
            href="/forgot-password"
            className="px-4 py-2 rounded-lg border border-[#E8E4DC] dark:border-[#2A2A2A] text-[13px] font-medium text-[#555] dark:text-[#888] hover:border-[#1A1A1A] hover:text-[#1A1A1A] dark:hover:border-[#F0EFEB] dark:hover:text-[#F0EFEB] transition-colors"
          >
            Modifier →
          </a>
        </div>
      </div>

      <p className="text-[11px] font-semibold text-[#DC2626] uppercase tracking-widest mb-3">Zone dangereuse</p>
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#FECACA] dark:border-[#7F1D1D]">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-[14px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">Supprimer mon compte</p>
            <p className="text-[12px] text-[#888] mt-0.5">Action irréversible — toutes vos données seront supprimées</p>
          </div>
          <button
            onClick={() => {
              if (confirm('Êtes-vous sûr ? Cette action est irréversible.')) {
                api.delete('/settings/account').then(() => {
                  localStorage.clear()
                  window.location.href = '/'
                })
              }
            }}
            className="px-4 py-2 rounded-lg border border-[#FECACA] dark:border-[#7F1D1D] text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1010] transition-colors"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}

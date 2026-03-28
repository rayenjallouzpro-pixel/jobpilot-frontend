'use client'
import { useState } from 'react'
import { ChevronDown, MessageCircle, Mail, ExternalLink } from 'lucide-react'

const FAQ = [
  {
    q: "Comment fonctionne le score ATS ?",
    a: "Notre moteur analyse votre CV selon 6 dimensions : compétences techniques, expérience, formation, mise en forme, longueur et mots-clés d'impact. Un score ≥ 80 signifie que votre CV est bien optimisé pour les systèmes de tri automatique des recruteurs."
  },
  {
    q: "Comment analyser la compatibilité entre mon CV et une offre ?",
    a: "Dans la page Offres, ouvrez n'importe quelle offre et cliquez sur le bouton « Analyser » dans le bloc « Compatibilité CV × Offre ». L'IA compare vos mots-clés avec la description du poste et vous propose des améliorations ciblées."
  },
  {
    q: "Les lettres de motivation sont-elles générées par IA ?",
    a: "Oui. JobPilot utilise Claude (Anthropic) pour rédiger des lettres personnalisées en fonction de votre profil, votre CV et la description de l'offre. Vous pouvez ensuite les modifier librement et les exporter en PDF ou les envoyer via Gmail."
  },
  {
    q: "À quelle fréquence les offres sont-elles mises à jour ?",
    a: "Les offres sont récupérées automatiquement chaque matin à 7h. Vous pouvez aussi déclencher une recherche manuelle depuis le Dashboard ou la page Offres (bouton ↺)."
  },
  {
    q: "Comment changer la couleur de l'interface ?",
    a: "Allez dans Paramètres → Apparence → Couleur d'accentuation. 6 couleurs sont disponibles et le changement est instantané."
  },
  {
    q: "Comment supprimer mon compte ?",
    a: "Allez dans Paramètres → Zone dangereuse → Supprimer mon compte. Cette action est irréversible et supprimera toutes vos données immédiatement."
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-[#F0EFEB] dark:border-[#2A2A2A] last:border-0">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F8F8F6] dark:hover:bg-[#1E1E1E] transition-colors">
        <span className="text-[13.5px] font-medium text-[#1A1A1A] dark:text-[#F0EFEB]">{q}</span>
        <ChevronDown size={15} className={`shrink-0 text-[#94A3B8] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-4">
          <p className="text-[13px] text-[#555] dark:text-[#AAA] leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

export default function SupportPage() {
  const [form, setForm] = useState({ subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    // Ouvre le client mail natif avec pré-remplissage
    window.location.href = `mailto:support@jobpilot.fr?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`
    setSent(true)
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-[#F0EFEB] text-[13px] outline-none focus:border-[var(--accent)]/60 transition-colors placeholder:text-[#BBB] dark:placeholder:text-[#555]"

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-[32px] text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight mb-1">Support</h1>
        <p className="text-[14px] text-[#888]">Trouvez une réponse ou contactez-nous directement.</p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { icon: MessageCircle, title: 'Chat IA', desc: 'Posez une question à l\'assistant', action: () => {} },
          { icon: Mail, title: 'Email', desc: 'support@jobpilot.fr', action: () => window.location.href = 'mailto:support@jobpilot.fr' },
          { icon: ExternalLink, title: 'Docs', desc: 'Guide d\'utilisation', action: () => {} },
        ].map((item, i) => (
          <button key={i} onClick={item.action}
            className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] hover:border-[var(--accent)]/40 transition-all text-center group">
            <div className="w-9 h-9 rounded-xl accent-bg flex items-center justify-center group-hover:opacity-90 transition-opacity">
              <item.icon size={16} className="text-white" />
            </div>
            <div>
              <p className="text-[12.5px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">{item.title}</p>
              <p className="text-[10.5px] text-[#888] mt-0.5">{item.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* FAQ */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0EFEB] dark:border-[#2A2A2A]">
          <h2 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">Questions fréquentes</h2>
        </div>
        {FAQ.map((item, i) => <FaqItem key={i} q={item.q} a={item.a} />)}
      </div>

      {/* Contact form */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-[#E8E4DC] dark:border-[#2A2A2A] p-6">
        <h2 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB] mb-4">Nous contacter</h2>
        {sent ? (
          <div className="bg-[#ECFDF5] dark:bg-[#0F2419] text-[#065F46] dark:text-[#6EE7B7] border border-[#6EE7B7]/30 rounded-xl px-4 py-3 text-[13px]">
            ✓ Votre client mail s'est ouvert. Envoyez le message pour nous contacter.
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3">
            <input type="text" placeholder="Sujet" required value={form.subject}
              onChange={e => setForm(s => ({ ...s, subject: e.target.value }))} className={inputClass} />
            <textarea placeholder="Décrivez votre problème ou votre question..." required
              value={form.message} onChange={e => setForm(s => ({ ...s, message: e.target.value }))}
              rows={4} className={`${inputClass} resize-none`} />
            <button type="submit"
              className="w-full py-2.5 rounded-full accent-bg text-white text-[13px] font-medium hover:opacity-90 transition-opacity">
              Envoyer le message
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

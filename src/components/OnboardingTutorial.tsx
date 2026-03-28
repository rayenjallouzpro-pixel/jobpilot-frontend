'use client'
import { useState, useEffect } from 'react'
import { X, ArrowRight, Briefcase, FileText, Send, Target, Sparkles } from 'lucide-react'

const STEPS = [
  {
    icon: Sparkles,
    color: 'from-[#7C3AED] to-[#A855F7]',
    title: 'Bienvenue sur JobPilot 🚀',
    description: 'Votre assistant IA pour trouver un emploi pendant que vous dormez. Voici un tour rapide de 30 secondes.',
    tip: null,
  },
  {
    icon: Briefcase,
    color: 'from-[#4F46E5] to-[#7C3AED]',
    title: 'Les offres du jour',
    description: 'Chaque matin à 7h, notre IA scrape les meilleures offres correspondant à votre profil. Vous pouvez aussi lancer une recherche manuelle à tout moment.',
    tip: '→ Sidebar : Offres',
  },
  {
    icon: FileText,
    color: 'from-[#0EA5E9] to-[#4F46E5]',
    title: 'Lettre de motivation IA',
    description: 'Cliquez sur une offre puis "Générer la LM". Notre IA rédige une lettre personnalisée en quelques secondes. Vous pouvez la modifier et l\'exporter en PDF ou l\'envoyer directement via Gmail.',
    tip: '→ Sidebar : Offres → Sélectionner une offre',
  },
  {
    icon: Target,
    color: 'from-[#059669] to-[#0EA5E9]',
    title: 'Score ATS & CV',
    description: 'Uploadez votre CV pour obtenir un score de compatibilité avec chaque offre. Plus votre score est élevé, plus vous avez de chances d\'être sélectionné.',
    tip: '→ Sidebar : Mon CV',
  },
  {
    icon: Send,
    color: 'from-[#D97706] to-[#059669]',
    title: 'Suivez vos candidatures',
    description: 'Marquez les offres où vous avez postulé. Suivez votre pipeline Postulé → Entretien → Offre depuis votre dashboard et la page Candidatures.',
    tip: '→ Sidebar : Candidatures',
  },
]

export default function OnboardingTutorial({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const [animating, setAnimating] = useState(false)

  const goTo = (next: number) => {
    if (animating) return
    setAnimating(true)
    setTimeout(() => {
      setStep(next)
      setAnimating(false)
    }, 200)
  }

  const finish = () => {
    localStorage.setItem('jobpilot_tutorial_v1_done', '1')
    onComplete()
  }

  const current = STEPS[step]
  const Icon = current.icon
  const isLast = step === STEPS.length - 1

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className={`relative w-full max-w-[420px] bg-white dark:bg-[#141418] rounded-3xl shadow-2xl overflow-hidden transition-all duration-200 ${animating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>

        {/* Top gradient bar */}
        <div className={`h-1 bg-gradient-to-r ${current.color} transition-all duration-500`}
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />

        {/* Close */}
        <button
          onClick={finish}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors"
        >
          <X size={15} />
        </button>

        <div className="px-7 py-7">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${current.color} flex items-center justify-center mb-5 shadow-lg`}>
            <Icon size={22} className="text-white" />
          </div>

          {/* Step counter */}
          <p className="text-[10.5px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
            Étape {step + 1} sur {STEPS.length}
          </p>

          {/* Title */}
          <h2 className="text-[20px] font-bold text-[#1A1A1A] dark:text-[#F0EFEB] leading-tight mb-3">
            {current.title}
          </h2>

          {/* Description */}
          <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed mb-4">
            {current.description}
          </p>

          {/* Tip */}
          {current.tip && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F5F3FF] dark:bg-[#1A1525] border border-[#7C3AED]/20">
              <span className="text-[11px] font-medium text-[#7C3AED] dark:text-[#A78BFA]">
                {current.tip}
              </span>
            </div>
          )}

          {/* Dots progress */}
          <div className="flex items-center gap-2 mt-6 mb-5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`transition-all duration-200 rounded-full ${
                  i === step
                    ? 'w-5 h-2 bg-[#7C3AED]'
                    : i < step
                    ? 'w-2 h-2 bg-[#7C3AED]/40'
                    : 'w-2 h-2 bg-[#E2E8F0] dark:bg-[#2A2A3A]'
                }`}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={finish}
              className="text-[12px] text-[#94A3B8] hover:text-[#475569] transition-colors"
            >
              Passer le tutoriel
            </button>
            <button
              onClick={() => isLast ? finish() : goTo(step + 1)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all bg-gradient-to-r ${current.color} hover:opacity-90 shadow-md`}
            >
              {isLast ? 'C\'est parti ! 🚀' : 'Suivant'}
              {!isLast && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

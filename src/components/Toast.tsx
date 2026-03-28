'use client'
import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { useToastStore, type ToastItem } from '@/lib/toast'

const CONFIG = {
  success: {
    icon: CheckCircle,
    cls: 'bg-[#ECFDF5] dark:bg-[#0F2419] border-[#6EE7B7]/40 dark:border-[#064E3B] text-[#065F46] dark:text-[#6EE7B7]',
  },
  error: {
    icon: AlertCircle,
    cls: 'bg-[#FEF2F2] dark:bg-[#2A1010] border-[#FECACA]/40 dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#F87171]',
  },
  warning: {
    icon: AlertTriangle,
    cls: 'bg-[#FFFBEB] dark:bg-[#211A07] border-[#FDE68A]/40 dark:border-[#78350F] text-[#92400E] dark:text-[#FCD34D]',
  },
  info: {
    icon: Info,
    cls: 'bg-[#EFF6FF] dark:bg-[#0F1A2E] border-[#BFDBFE]/40 dark:border-[#1E3A5F] text-[#1E40AF] dark:text-[#93C5FD]',
  },
}

function ToastCard({ toast }: { toast: ToastItem }) {
  const [visible, setVisible] = useState(false)
  const remove = useToastStore((s) => s.remove)
  const cfg = CONFIG[toast.type]
  const Icon = cfg.icon

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  const dismiss = () => {
    setVisible(false)
    setTimeout(() => remove(toast.id), 200)
  }

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-[13px] font-medium
        transition-all duration-200 max-w-sm w-full
        ${cfg.cls}
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
    >
      <Icon size={16} className="shrink-0 mt-0.5" />
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button onClick={dismiss} className="shrink-0 opacity-60 hover:opacity-100 transition-opacity ml-1">
        <X size={13} />
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <ToastCard toast={t} />
        </div>
      ))}
    </div>
  )
}

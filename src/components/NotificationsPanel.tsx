'use client'
import { useState, useEffect, useRef } from 'react'
import { Bell, Check, CheckCheck, Briefcase, Mail, AlertCircle } from 'lucide-react'
import api from '@/lib/api'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

function NotifIcon({ type }: { type: string }) {
  if (type === 'daily_jobs') return <Briefcase size={13} className="text-[#7C3AED]" />
  if (type === 'cover_letter') return <Mail size={13} className="text-[#059669]" />
  return <AlertCircle size={13} className="text-[#D97706]" />
}

export default function NotificationsPanel() {
  const [notifs, setNotifs] = useState<Notification[]>([])
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const unread = notifs.filter(n => !n.is_read).length

  const fetchNotifs = () => {
    api.get('/profile/notifications')
      .then(res => setNotifs(res.data?.notifications ?? []))
      .catch(() => {})
  }

  useEffect(() => {
    fetchNotifs()
    const id = setInterval(fetchNotifs, 60_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const markRead = async (id: string) => {
    try {
      await api.put(`/profile/notifications/${id}/read`)
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch {}
  }

  const markAllRead = async () => {
    const unreadIds = notifs.filter(n => !n.is_read).map(n => n.id)
    await Promise.all(unreadIds.map(id => api.put(`/profile/notifications/${id}/read`).catch(() => {})))
    setNotifs(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const m = Math.floor(diff / 60000)
    if (m < 1) return "À l'instant"
    if (m < 60) return `Il y a ${m}min`
    const h = Math.floor(m / 60)
    if (h < 24) return `Il y a ${h}h`
    return `Il y a ${Math.floor(h / 24)}j`
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] transition-all"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-[15px] h-[15px] rounded-full bg-[#7C3AED] text-white text-[8px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 w-[320px] bg-white dark:bg-[#141418] rounded-2xl border border-[#E8E8F0] dark:border-[#1E1E2E] shadow-2xl shadow-black/15 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9] dark:border-[#1E1E2E]">
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">Notifications</p>
              {unread > 0 && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#7C3AED]/10 text-[#7C3AED] dark:bg-[#7C3AED]/20 dark:text-[#A78BFA]">
                  {unread} non lue{unread > 1 ? 's' : ''}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-[11px] text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
              >
                <CheckCheck size={11} /> Tout lire
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={24} className="text-[#CBD5E1] dark:text-[#334155] mx-auto mb-2" />
                <p className="text-[12px] text-[#94A3B8]">Aucune notification</p>
              </div>
            ) : (
              notifs.slice(0, 20).map(n => (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && markRead(n.id)}
                  className={[
                    'flex items-start gap-3 px-4 py-3 border-b border-[#F8F8F6] dark:border-[#1A1A25] last:border-0 transition-colors',
                    !n.is_read
                      ? 'bg-[#F5F3FF] dark:bg-[#1A1525] cursor-pointer hover:bg-[#EDE9FE] dark:hover:bg-[#1E1A35]'
                      : 'hover:bg-[#F8F8F6] dark:hover:bg-[#1A1A25]',
                  ].join(' ')}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    !n.is_read ? 'bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20' : 'bg-[#F1F5F9] dark:bg-[#1E1E2E]'
                  }`}>
                    <NotifIcon type={n.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-[12.5px] font-medium leading-tight ${!n.is_read ? 'text-[#1A1A1A] dark:text-[#E2E8F0]' : 'text-[#475569] dark:text-[#64748B]'}`}>
                        {n.title}
                      </p>
                      {!n.is_read && <div className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] shrink-0 mt-1" />}
                    </div>
                    <p className="text-[11.5px] text-[#94A3B8] dark:text-[#475569] mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                    <p className="text-[10.5px] text-[#CBD5E1] dark:text-[#334155] mt-1">
                      {timeAgo(n.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifs.length > 0 && (
            <div className="px-4 py-2.5 border-t border-[#F1F5F9] dark:border-[#1E1E2E] text-center">
              <p className="text-[11px] text-[#94A3B8]">
                {notifs.length} notification{notifs.length > 1 ? 's' : ''} au total
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

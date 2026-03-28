'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  LayoutDashboard, Briefcase, FileText, User, Send,
  Settings, HelpCircle, LogOut, Search, Bell,
  Moon, Sun, Menu, X, Zap,
} from 'lucide-react'
import api from '@/lib/api'
import { useTheme } from '@/lib/useTheme'
import AIChat from '@/components/AIChat'
import NotificationsPanel from '@/components/NotificationsPanel'
import OnboardingTutorial from '@/components/OnboardingTutorial'
import ToastContainer from '@/components/Toast'

function LiveClock() {
  const [now, setNow] = useState(new Date())
  const rafRef = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    rafRef.current = setInterval(() => setNow(new Date()), 1000)
    return () => { if (rafRef.current) clearInterval(rafRef.current) }
  }, [])
  const day = now.toLocaleDateString('fr-FR', { weekday: 'short' })
  const date = now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  return (
    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8F8F6] dark:bg-[#1E1E2E] border border-[#E8E8F0] dark:border-[#2A2A3A]">
      <span className="text-[11px] font-medium text-[#64748B] dark:text-[#475569] capitalize">{day}</span>
      <span className="text-[11px] text-[#94A3B8] dark:text-[#475569]">{date}</span>
      <span className="w-px h-3 bg-[#E8E8F0] dark:bg-[#2A2A3A]" />
      <span className="text-[11px] font-mono font-semibold text-[#1A1A1A] dark:text-[#E2E8F0] tabular-nums">{time}</span>
    </div>
  )
}

const MAIN_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/jobs', label: 'Offres', icon: Briefcase, exact: false },
  { href: '/dashboard/applications', label: 'Candidatures', icon: Send, exact: false },
  { href: '/dashboard/cv', label: 'Mon CV', icon: FileText, exact: false },
  { href: '/dashboard/profile', label: 'Profil', icon: User, exact: false },
]

const BOTTOM_NAV = [
  { href: '/dashboard/billing', label: 'Abonnement', icon: Zap, exact: false },
  { href: '/dashboard/settings', label: 'Paramètres', icon: Settings, exact: false },
  { href: '/dashboard/support', label: 'Support', icon: HelpCircle, exact: false },
]

function NavLink({
  href, label, Icon, exact, onClick,
}: {
  href: string; label: string; Icon: React.ElementType; exact: boolean; onClick?: () => void
}) {
  const pathname = usePathname()
  const active = exact ? pathname === href : pathname.startsWith(href)
  return (
    <Link
      href={href}
      onClick={onClick}
      className={[
        'flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150',
        active
          ? 'accent-bg-10 accent-text'
          : 'text-[#64748B] dark:text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0]',
      ].join(' ')}
    >
      <Icon size={16} strokeWidth={active ? 2.2 : 1.8} />
      {label}
    </Link>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { theme, toggle } = useTheme()
  const [userName, setUserName] = useState('')
  const [userInitials, setUserInitials] = useState('U')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [profileCompletion, setProfileCompletion] = useState(0)

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) { router.push('/login'); return }

    // Tutoriel première visite
    if (!localStorage.getItem('jobpilot_tutorial_v1_done')) {
      setShowTutorial(true)
    }

    // Avatar depuis OAuth (Google)
    const storedAvatar = localStorage.getItem('avatar_url')
    if (storedAvatar) setAvatarUrl(storedAvatar)

    Promise.all([
      api.get('/users/me').catch(() => ({ data: {} })),
      api.get('/profile/me').catch(() => ({ data: {} })),
    ]).then(([meRes, profileRes]) => {
      const name = meRes.data?.full_name || meRes.data?.email || ''
      setUserName(name.split(' ')[0])
      if (meRes.data?.full_name) {
        const parts = meRes.data.full_name.split(' ')
        setUserInitials(parts.map((p: string) => p[0]).join('').slice(0, 2).toUpperCase())
      } else if (meRes.data?.email) {
        setUserInitials(meRes.data.email[0].toUpperCase())
      }
      // Avatar depuis le profil
      const av = profileRes.data?.avatar_url || meRes.data?.avatar_url
      if (av) { setAvatarUrl(av); localStorage.setItem('avatar_url', av) }
      // Profile completion
      const p = profileRes.data ?? {}
      const fields = [meRes.data?.full_name, p.phone, p.city, p.linkedin_url, p.desired_job_title, p.summary, p.skills?.length > 0]
      const filled = fields.filter(Boolean).length
      setProfileCompletion(Math.round((filled / fields.length) * 100))
    }).catch(() => {})
  }, [router])

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'n' || e.key === 'N') router.push('/dashboard/jobs')
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    router.push('/')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) router.push(`/dashboard/jobs?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8F8F6] dark:bg-[#0F0F13]">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside className={[
        'fixed lg:static inset-y-0 left-0 z-40 flex flex-col w-[200px] shrink-0',
        'bg-white dark:bg-[#141418] border-r border-[#E8E8F0] dark:border-[#1E1E2E]',
        'transition-transform duration-200 ease-out',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      ].join(' ')}>

        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 h-[60px] border-b border-[#E8E8F0] dark:border-[#1E1E2E] shrink-0">
          <div className="w-7 h-7 rounded-lg accent-bg flex items-center justify-center">
            <span className="text-white text-[13px] font-bold">J</span>
          </div>
          <span className="font-semibold text-[15px] text-[#1A1A1A] dark:text-[#F0EFEB] tracking-tight">
            JobPilot
          </span>
          <span className="ml-auto text-[9px] font-semibold px-1.5 py-0.5 rounded-full accent-bg-10 accent-text uppercase tracking-wide">
            Beta
          </span>
        </div>

        {/* Main nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-semibold text-[#94A3B8] dark:text-[#475569] uppercase tracking-widest px-3 mb-2">
            Menu
          </p>
          {MAIN_NAV.map(item => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              Icon={item.icon}
              exact={item.exact}
              onClick={() => setSidebarOpen(false)}
            />
          ))}
        </nav>

        {/* Bottom nav + user */}
        <div className="px-3 py-3 border-t border-[#E8E8F0] dark:border-[#1E1E2E] space-y-0.5">
          <p className="text-[10px] font-semibold text-[#94A3B8] dark:text-[#475569] uppercase tracking-widest px-3 mb-2">
            Aide
          </p>
          {BOTTOM_NAV.map(item => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              Icon={item.icon}
              exact={item.exact}
              onClick={() => setSidebarOpen(false)}
            />
          ))}

          {/* User section */}
          <div className="mt-3 pt-3 border-t border-[#E8E8F0] dark:border-[#1E1E2E]">
            <Link
              href="/dashboard/profile"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 mb-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors group"
            >
              <div className="w-7 h-7 rounded-full accent-gradient flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                {userInitials}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[12.5px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0] truncate block">
                  {userName || '…'}
                </span>
                {profileCompletion < 100 && (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex-1 h-1 bg-[#E8E8F0] dark:bg-[#2A2A3A] rounded-full overflow-hidden">
                      <div
                        className="h-full accent-bg rounded-full transition-all duration-500"
                        style={{ width: `${profileCompletion}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-[#94A3B8] shrink-0">{profileCompletion}%</span>
                  </div>
                )}
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[12.5px] text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1A1A] transition-all duration-150"
            >
              <LogOut size={14} />
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* ── HEADER ── */}
        <header className="h-[60px] shrink-0 flex items-center gap-3 px-5 bg-white dark:bg-[#141418] border-b border-[#E8E8F0] dark:border-[#1E1E2E]">

          {/* Mobile burger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] transition-colors"
          >
            <Menu size={18} />
          </button>

          {/* Mobile logo */}
          <span className="lg:hidden font-semibold text-[14px] text-[#1A1A1A] dark:text-[#F0EFEB]">
            JobPilot
          </span>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="hidden sm:flex flex-1 max-w-sm items-center gap-2 bg-[#F8F8F6] dark:bg-[#1E1E2E] border border-[#E8E8F0] dark:border-[#2A2A3A] rounded-xl px-3 py-2 transition-all focus-within:border-[#7C3AED]/50 focus-within:ring-2 focus-within:ring-[#7C3AED]/10"
          >
            <Search size={14} className="text-[#94A3B8] shrink-0" />
            <input
              type="text"
              placeholder="Rechercher une offre..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-[13px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none"
            />
          </form>

          {/* Spacer + Live Clock */}
          <div className="flex-1 flex items-center justify-end pr-3">
            <LiveClock />
          </div>

          {/* Dark/light toggle */}
          <button
            onClick={toggle}
            title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] transition-all duration-150"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Notifications */}
          <NotificationsPanel />

          {/* Avatar + name → profile */}
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2 pl-2 border-l border-[#E8E8F0] dark:border-[#1E1E2E] ml-1 hover:opacity-80 transition-opacity"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={userName}
                className="w-7 h-7 rounded-full object-cover shrink-0 border border-[#E8E8F0] dark:border-[#2A2A3A]"
                onError={() => setAvatarUrl(null)}
              />
            ) : (
              <div className="w-7 h-7 rounded-full accent-gradient flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                {userInitials}
              </div>
            )}
            <span className="hidden sm:block text-[13px] font-medium text-[#1A1A1A] dark:text-[#E2E8F0]">
              {userName || '…'}
            </span>
          </Link>
        </header>

        {/* ── CONTENT ── */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* ── AI CHAT WIDGET ── */}
      <AIChat userName={userName} />

      {/* ── ONBOARDING TUTORIAL ── */}
      {showTutorial && (
        <OnboardingTutorial onComplete={() => setShowTutorial(false)} />
      )}

      {/* ── TOAST NOTIFICATIONS ── */}
      <ToastContainer />
    </div>
  )
}

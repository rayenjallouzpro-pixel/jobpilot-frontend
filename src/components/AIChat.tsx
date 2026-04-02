'use client'
import { useState, useRef, useEffect } from 'react'
import { Bot, X, Send, Sparkles } from 'lucide-react'
import api from '@/lib/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Améliore ma lettre pour cette offre',
  'Quels mots-clés ajouter à mon CV ?',
  'Résume cette offre',
  'Comment me préparer à un entretien ?',
]

export default function AIChat({ userName }: { userName?: string }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Bonjour${userName ? ` ${userName}` : ''} ! Je suis votre assistant IA JobPilot. Comment puis-je vous aider dans votre recherche d'emploi ?`,
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Update greeting when userName loads
  useEffect(() => {
    if (userName) {
      setMessages([{
        role: 'assistant',
        content: `Bonjour ${userName} ! Je suis votre assistant IA JobPilot. Comment puis-je vous aider dans votre recherche d'emploi ?`,
      }])
    }
  }, [userName])

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  // Focus input when panel opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150)
  }, [open])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg: Message = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await api.post('/ai/chat', { message: trimmed })
      const reply = res.data?.reply || res.data?.message || res.data?.content || 'Réponse reçue.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Désolé, je n'arrive pas à me connecter au serveur. Vérifiez que le backend est démarré.",
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <>
      {/* ── CHAT PANEL ── */}
      <div className={[
        'fixed bottom-[80px] right-5 z-50 w-[340px] sm:w-[360px]',
        'bg-white dark:bg-[#141418] rounded-2xl shadow-2xl shadow-black/20 dark:shadow-black/50',
        'border border-[#E8E8F0] dark:border-[#1E1E2E]',
        'flex flex-col overflow-hidden',
        'transition-all duration-200 ease-out origin-bottom-right',
        open
          ? 'opacity-100 scale-100 pointer-events-auto'
          : 'opacity-0 scale-95 pointer-events-none',
      ].join(' ')}
        style={{ height: '480px' }}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#E8E8F0] dark:border-[#1E1E2E] shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4338CA] to-[#6366F1] flex items-center justify-center shrink-0">
            <Sparkles size={14} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#1A1A1A] dark:text-[#F0EFEB]">
              Assistant IA
            </p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              <p className="text-[10.5px] text-[#94A3B8]">En ligne · Propulsé par Claude</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1E1E2E] hover:text-[#1A1A1A] dark:hover:text-[#E2E8F0] transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={['flex', msg.role === 'user' ? 'justify-end' : 'justify-start'].join(' ')}
            >
              {msg.role === 'assistant' && (
                <div className="w-6 h-6 rounded-full bg-[#4338CA]/10 dark:bg-[#4338CA]/20 flex items-center justify-center shrink-0 mt-auto mr-2">
                  <Bot size={12} className="text-[#4338CA] dark:text-[#818CF8]" />
                </div>
              )}
              <div className={[
                'max-w-[80%] px-3.5 py-2.5 rounded-2xl text-[12.5px] leading-relaxed',
                msg.role === 'user'
                  ? 'bg-[#4338CA] text-white rounded-br-sm'
                  : 'bg-[#F8F8F6] dark:bg-[#1E1E2E] text-[#1A1A1A] dark:text-[#E2E8F0] rounded-bl-sm',
              ].join(' ')}>
                {msg.content}
              </div>
            </div>
          ))}

          {/* Loading dots */}
          {loading && (
            <div className="flex justify-start">
              <div className="w-6 h-6 rounded-full bg-[#4338CA]/10 flex items-center justify-center shrink-0 mt-auto mr-2">
                <Bot size={12} className="text-[#4338CA]" />
              </div>
              <div className="bg-[#F8F8F6] dark:bg-[#1E1E2E] px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1 items-center h-4">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Suggestions (show only at start) */}
          {messages.length === 1 && !loading && (
            <div className="pt-1 space-y-1.5">
              <p className="text-[10px] font-medium text-[#94A3B8] uppercase tracking-wider px-1">
                Suggestions
              </p>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="w-full text-left px-3 py-2 rounded-xl text-[11.5px] text-[#475569] dark:text-[#64748B] bg-[#F8F8F6] dark:bg-[#1E1E2E] hover:bg-[#EEF2FF] dark:hover:bg-[#1E1A30] hover:text-[#4338CA] dark:hover:text-[#818CF8] border border-[#E8E8F0] dark:border-[#2A2A3A] transition-all duration-150"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-3 pb-3 pt-2 border-t border-[#E8E8F0] dark:border-[#1E1E2E] shrink-0">
          <div className="flex items-end gap-2 bg-[#F8F8F6] dark:bg-[#1E1E2E] rounded-xl border border-[#E8E8F0] dark:border-[#2A2A3A] px-3 py-2 focus-within:border-[#4338CA]/50 focus-within:ring-2 focus-within:ring-[#4338CA]/10 transition-all">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Posez votre question…"
              rows={1}
              className="flex-1 resize-none bg-transparent text-[12.5px] text-[#1A1A1A] dark:text-[#E2E8F0] placeholder:text-[#94A3B8] outline-none max-h-[80px]"
              style={{ lineHeight: '1.5' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="shrink-0 w-7 h-7 rounded-lg bg-[#4338CA] flex items-center justify-center text-white hover:bg-[#3730A3] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <Send size={12} />
            </button>
          </div>
          <p className="text-[10px] text-[#CBD5E1] dark:text-[#334155] text-center mt-1.5">
            Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
          </p>
        </div>
      </div>

      {/* ── TOGGLE BUTTON ── */}
      <button
        onClick={() => setOpen(o => !o)}
        className={[
          'fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full shadow-lg transition-all duration-200',
          'flex items-center justify-center',
          open
            ? 'bg-[#1A1A1A] dark:bg-[#F0EFEB] rotate-180 shadow-black/20'
            : 'bg-gradient-to-br from-[#4338CA] to-[#6366F1] hover:scale-110 shadow-[#4338CA]/40',
        ].join(' ')}
        title="Assistant IA"
      >
        {open ? (
          <X size={18} className="text-white dark:text-[#1A1A1A]" />
        ) : (
          <Bot size={20} className="text-white" />
        )}
      </button>
    </>
  )
}

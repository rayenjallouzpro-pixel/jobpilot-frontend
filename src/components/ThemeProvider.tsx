'use client'
import { useEffect } from 'react'
import { applyTheme } from '@/lib/useTheme'

export default function ThemeProvider() {
  useEffect(() => {
    // Apply saved theme immediately (localStorage first for instant load)
    const saved = localStorage.getItem('jobpilot-theme') as 'light' | 'dark' | null
    if (saved) {
      applyTheme(saved)
      return
    }
    // Fallback: fetch from API settings
    const token = localStorage.getItem('access_token')
    if (!token) return
    fetch('http://localhost:8001/settings/', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (data.theme === 'dark' || data.theme === 'light') {
          applyTheme(data.theme)
          localStorage.setItem('jobpilot-theme', data.theme)
        }
      })
      .catch(() => {})
  }, [])
  return null
}

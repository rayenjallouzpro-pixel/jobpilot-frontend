'use client'
import { useState, useEffect } from 'react'

export type AccentColor = 'violet' | 'rose' | 'blue' | 'emerald' | 'orange' | 'red'

export const ACCENT_PRESETS: { id: AccentColor; label: string; hex: string }[] = [
  { id: 'violet',  label: 'Violet',   hex: '#7C3AED' },
  { id: 'rose',    label: 'Rose',     hex: '#E11D48' },
  { id: 'blue',    label: 'Bleu',     hex: '#2563EB' },
  { id: 'emerald', label: 'Émeraude', hex: '#059669' },
  { id: 'orange',  label: 'Orange',   hex: '#EA580C' },
  { id: 'red',     label: 'Rouge',    hex: '#DC2626' },
]

export function applyTheme(theme: 'light' | 'dark') {
  if (typeof document === 'undefined') return
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}

export function applyAccent(accent: AccentColor) {
  if (typeof document === 'undefined') return
  if (accent === 'violet') {
    document.documentElement.removeAttribute('data-accent')
  } else {
    document.documentElement.setAttribute('data-accent', accent)
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [accent, setAccent] = useState<AccentColor>('violet')

  useEffect(() => {
    const savedTheme = (localStorage.getItem('jobpilot-theme') as 'light' | 'dark') || 'light'
    const savedAccent = (localStorage.getItem('jobpilot-accent') as AccentColor) || 'violet'
    setTheme(savedTheme)
    setAccent(savedAccent)
    applyTheme(savedTheme)
    applyAccent(savedAccent)
  }, [])

  const toggle = () => {
    const next: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('jobpilot-theme', next)
    applyTheme(next)
  }

  const changeAccent = (next: AccentColor) => {
    setAccent(next)
    localStorage.setItem('jobpilot-accent', next)
    applyAccent(next)
  }

  return { theme, toggle, accent, changeAccent }
}

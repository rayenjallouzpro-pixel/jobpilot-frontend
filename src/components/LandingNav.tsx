'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function LandingNav() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('access_token'))
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '20px 60px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', background: 'rgba(8,8,16,0.8)',
      backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(120,80,255,0.15)',
    }}>
      <div style={{
        fontFamily: 'var(--font-syne)', fontSize: '20px', fontWeight: 800,
        background: 'linear-gradient(135deg, #fff 0%, #a78bfa 100%)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.5px',
      }}>
        JobPilot
      </div>

      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        <a href="#features" style={{ color: 'rgba(232,230,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Fonctionnalités</a>
        <a href="#how" style={{ color: 'rgba(232,230,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Comment ça marche</a>
        <a href="#pricing" style={{ color: 'rgba(232,230,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>Tarifs</a>
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        {isLoggedIn ? (
          <Link
            href="/dashboard"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              border: 'none', color: 'white', padding: '9px 20px',
              borderRadius: '8px', fontSize: '14px', fontWeight: 500,
              textDecoration: 'none', display: 'inline-block',
              fontFamily: 'var(--font-dm-sans)',
            }}
          >
            Dashboard →
          </Link>
        ) : (
          <>
            <Link
              href="/login"
              style={{
                background: 'rgba(120,80,255,0.15)', border: '1px solid rgba(120,80,255,0.4)',
                color: '#a78bfa', padding: '9px 20px', borderRadius: '8px',
                fontSize: '14px', fontWeight: 500, textDecoration: 'none',
                fontFamily: 'var(--font-dm-sans)', display: 'inline-block',
              }}
            >
              Connexion
            </Link>
            <Link
              href="/register"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                border: 'none', color: 'white', padding: '9px 20px',
                borderRadius: '8px', fontSize: '14px', fontWeight: 500,
                textDecoration: 'none', fontFamily: 'var(--font-dm-sans)',
                display: 'inline-block',
              }}
            >
              Commencer →
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

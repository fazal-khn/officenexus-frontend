import React from 'react'
import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--bg-primary)',
      overflow: 'auto',
    }}>
      {/* Left panel - branding */}
      <div style={{
        width: '45%',
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
        position: 'relative',
        overflow: 'hidden',
      }} className="auth-hero">
        {/* Background decorations */}
        <div style={{
          position: 'absolute', top: '-60px', right: '-60px',
          width: 240, height: 240, borderRadius: '50%',
          background: 'rgba(99,102,241,0.2)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-40px', left: '-40px',
          width: 180, height: 180, borderRadius: '50%',
          background: 'rgba(139,92,246,0.2)',
        }} />
        <div style={{
          position: 'absolute', top: '40%', left: '10%',
          width: 100, height: 100, borderRadius: '50%',
          background: 'rgba(236,72,153,0.15)',
        }} />

        {/* Logo */}
        <div style={{ textAlign: 'center', zIndex: 1, marginBottom: 48 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 18,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(99,102,241,0.5)',
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
          </div>
          <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.5px' }}>
            OfficeNexus
          </h1>
          <p style={{ color: 'rgba(199,210,254,0.8)', fontSize: 14, margin: 0 }}>
            Your complete cloud office suite
          </p>
        </div>

        {/* Features */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, zIndex: 1, width: '100%', maxWidth: 320 }}>
          {[
            { icon: '📝', label: 'Rich Document Editor', desc: 'Create beautiful documents with powerful formatting' },
            { icon: '📊', label: 'Smart Spreadsheets', desc: 'Analyze data with 20+ built-in formulas & charts' },
            { icon: '🎯', label: 'Presentation Studio', desc: 'Design stunning slides with animations & themes' },
          ].map(f => (
            <div key={f.label} style={{
              display: 'flex', gap: 14, alignItems: 'flex-start',
              background: 'rgba(255,255,255,0.07)', borderRadius: 12,
              padding: '14px 16px', border: '1px solid rgba(255,255,255,0.1)',
            }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{f.icon}</span>
              <div>
                <div style={{ color: 'white', fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{f.label}</div>
                <div style={{ color: 'rgba(199,210,254,0.7)', fontSize: 12, lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <style>{`
          @media (max-width: 768px) { .auth-hero { display: none !important; } }
        `}</style>
      </div>

      {/* Right panel - form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 32px',
        overflow: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <Outlet />
        </div>
      </div>
    </div>
  )
}

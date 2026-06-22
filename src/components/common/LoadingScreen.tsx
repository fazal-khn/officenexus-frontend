import React from 'react'

export default function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', zIndex: 9999
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(99,102,241,0.4)'
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
          </svg>
        </div>
        <span style={{
          fontSize: 22, fontWeight: 700, color: 'var(--text-primary)',
          letterSpacing: '-0.5px'
        }}>OfficeNexus</span>
      </div>
      <div style={{
        width: 180, height: 3, borderRadius: 2,
        background: 'var(--bg-tertiary)', overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
          borderRadius: 2,
          animation: 'loadingBar 1.2s ease-in-out infinite',
        }} />
      </div>
      <style>{`
        @keyframes loadingBar {
          0% { width: 0; margin-left: 0; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0; margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}

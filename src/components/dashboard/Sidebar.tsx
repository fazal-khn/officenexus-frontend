import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import { 
  FileText, 
  Layers, 
  PlaySquare, 
  Trash2, 
  Users, 
  FolderOpen, 
  LayoutDashboard, 
  User, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  X
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface SidebarProps {
  collapsed: boolean
  onCollapse: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

export default function Sidebar({ collapsed, onCollapse, mobileOpen, onMobileClose }: SidebarProps) {
  const { user } = useAuth()

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/files', label: 'My Files', icon: FolderOpen },
    { to: '/shared', label: 'Shared with me', icon: Users },
    { to: '/trash', label: 'Trash', icon: Trash2 },
  ]

  const sidebarStyle: React.CSSProperties = {
    width: collapsed ? '72px' : '260px',
    height: '100vh',
    background: 'var(--sidebar-bg)',
    color: 'var(--sidebar-text)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: 50,
    position: 'relative',
    borderRight: '1px solid rgba(255,255,255,0.05)',
  }

  const mobileSidebarStyle: React.CSSProperties = {
    position: 'fixed',
    left: mobileOpen ? 0 : '-280px',
    top: 0,
    width: '260px',
    height: '100vh',
    background: 'var(--sidebar-bg)',
    color: 'var(--sidebar-text)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: 100,
  }

  const renderContent = (isMobile = false) => (
    <>
      {/* Sidebar Header */}
      <div style={{
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }} onClick={isMobile ? onMobileClose : undefined}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
          </div>
          {(!collapsed || isMobile) && (
            <span style={{ fontSize: 18, fontWeight: 700, color: 'white', letterSpacing: '-0.3px' }}>OfficeNexus</span>
          )}
        </Link>
        {isMobile && (
          <button onClick={onMobileClose} style={{ background: 'none', border: 'none', color: 'var(--sidebar-text)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <div style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              style={{
                justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
                padding: collapsed && !isMobile ? '12px 0' : '10px 14px',
              }}
              onClick={isMobile ? onMobileClose : undefined}
            >
              <Icon size={20} style={{ flexShrink: 0 }} />
              {(!collapsed || isMobile) && <span>{item.label}</span>}
            </NavLink>
          )
        })}

        {user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
          <NavLink
            to="/admin"
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            style={{
              justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
              padding: collapsed && !isMobile ? '12px 0' : '10px 14px',
              marginTop: '12px',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              paddingTop: '16px',
            }}
            onClick={isMobile ? onMobileClose : undefined}
          >
            <Shield size={20} style={{ flexShrink: 0 }} />
            {(!collapsed || isMobile) && <span>Admin Panel</span>}
          </NavLink>
        )}
      </div>

      {/* Storage Quota Panel */}
      {(!collapsed || isMobile) && user && (
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 6 }}>
            <span>Storage Used</span>
            <span>{Math.round((user.storageUsed / user.storageQuota) * 100)}%</span>
          </div>
          <div className="progress-bar" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="progress-bar-fill" style={{ width: `${Math.min(100, (user.storageUsed / user.storageQuota) * 100)}%` }} />
          </div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 6 }}>
            {Math.round(user.storageUsed / 1024 / 1024)} MB of {Math.round(user.storageQuota / 1024 / 1024 / 1024)} GB
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      {!isMobile && (
        <button 
          onClick={onCollapse}
          style={{
            height: '48px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255,255,255,0.4)',
            background: 'none',
            border: 'none',
            borderRight: 'none',
            cursor: 'pointer',
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      )}
    </>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside style={sidebarStyle} className="desktop-sidebar-only">
        {renderContent(false)}
      </aside>

      {/* Mobile Sidebar */}
      <aside style={mobileSidebarStyle} className="mobile-sidebar-only">
        {renderContent(true)}
      </aside>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar-only { display: none !important; }
          .mobile-sidebar-only { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-sidebar-only { display: none !important; }
        }
      `}</style>
    </>
  )
}

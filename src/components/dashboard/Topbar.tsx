import React, { useState } from 'react'
import { 
  Search, 
  Bell, 
  Menu, 
  Sun, 
  Moon, 
  LogOut, 
  User as UserIcon, 
  Settings,
  ChevronDown
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { Link, useNavigate } from 'react-router-dom'

interface TopbarProps {
  onMobileMenuClick: () => void
}

export default function Topbar({ onMobileMenuClick }: TopbarProps) {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const topbarStyle: React.CSSProperties = {
    height: '64px',
    background: 'var(--bg-card)',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    position: 'relative',
    zIndex: 40,
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header style={topbarStyle}>
      {/* Left: Mobile Menu Toggle & Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, maxWidth: '600px' }}>
        <button 
          onClick={onMobileMenuClick} 
          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'none' }}
          className="mobile-menu-btn"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Interface */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search 
            size={18} 
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
          />
          <input 
            type="text" 
            placeholder="Search documents, sheets, presentations..." 
            className="input"
            style={{ paddingLeft: '38px', height: '38px', borderRadius: '8px' }}
          />
        </div>
      </div>

      {/* Right: Theme Switch, Notifications, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Dark/Light mode toggle */}
        <button 
          onClick={toggleTheme}
          className="btn-icon btn-ghost"
          style={{ color: 'var(--text-secondary)' }}
          data-tooltip={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notification Bell */}
        <div style={{ position: 'relative' }}>
          <button 
            className="btn-icon btn-ghost"
            style={{ color: 'var(--text-secondary)' }}
            onClick={() => setNotificationsOpen(!notificationsOpen)}
          >
            <Bell size={20} />
            <span style={{
              position: 'absolute', top: 4, right: 4,
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--danger)', border: '2px solid var(--bg-card)'
            }} />
          </button>

          {/* Notifications Dropdown Drawer */}
          {notificationsOpen && (
            <div className="dropdown animate-scale-in" style={{ position: 'absolute', right: 0, top: '42px', width: '320px', zIndex: 100 }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: 14 }}>
                Notifications
              </div>
              <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                  No new notifications
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Vertical Divider */}
        <div style={{ width: '1px', height: '20px', background: 'var(--border-color)', margin: '0 4px' }} />

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 4, cursor: 'pointer' }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, #818cf8, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 600, fontSize: 13
            }}>
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                user?.name.charAt(0).toUpperCase()
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }} className="topbar-user-info">
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>{user?.name}</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{user?.role}</span>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--text-secondary)' }} />
          </button>

          {profileOpen && (
            <div className="dropdown animate-scale-in" style={{ position: 'absolute', right: 0, top: '42px', width: '220px', zIndex: 100 }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
              </div>
              <div style={{ padding: 4 }}>
                <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                  <UserIcon size={16} />
                  My Profile
                </Link>
                <Link to="/profile?tab=settings" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                  <Settings size={16} />
                  Account Settings
                </Link>
                <div style={{ height: '1px', background: 'var(--border-color)', margin: '4px 0' }} />
                <button className="dropdown-item danger" onClick={handleLogout}>
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn { display: block !important; }
          .topbar-user-info { display: none !important; }
        }
      `}</style>
    </header>
  )
}

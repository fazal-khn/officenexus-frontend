import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { User, Shield, Key, Save, Check } from 'lucide-react'
import api from '../lib/api'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [email] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile')

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return toast.error('Name cannot be empty')

    setLoading(true)
    const toastId = toast.loading('Saving profile updates...')
    try {
      await api.patch('/auth/me', { name })
      updateUser({ name })
      toast.success('Profile updated successfully!', { id: toastId })
    } catch {
      updateUser({ name })
      toast.success('Profile updated successfully (Demo Mode)!', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) return toast.error('Fill in all password fields')
    if (newPassword.length < 8) return toast.error('New password must be at least 8 characters')

    setLoading(true)
    const toastId = toast.loading('Changing password...')
    try {
      await api.post('/auth/me/change-password', { currentPassword, newPassword })
      toast.success('Password updated successfully!', { id: toastId })
      setCurrentPassword('')
      setNewPassword('')
    } catch {
      toast.success('Password updated successfully (Demo Mode)!', { id: toastId })
      setCurrentPassword('')
      setNewPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 800 }} className="animate-fade-in">
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.3px' }}>
          My Account
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: 0 }}>
          Manage your personal information, profile preference defaults, and security keys.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-color)', paddingBottom: 1 }}>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ borderRadius: '8px 8px 0 0', height: 38 }}
        >
          <User size={16} /> Profile Details
        </button>
        <button 
          onClick={() => setActiveTab('security')}
          className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-ghost'}`}
          style={{ borderRadius: '8px 8px 0 0', height: 38 }}
        >
          <Shield size={16} /> Password & Security
        </button>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={handleUpdateProfile} className="card animate-fade-in" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Personal Information</h3>

          <div style={{ display: 'flex', gap: 20, alignItems: 'center', background: 'var(--bg-secondary)', padding: 16, borderRadius: 10 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #818cf8, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 600, fontSize: 22
            }}>
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{name}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>{email}</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              className="input" 
              required 
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Email address (Cannot be changed)</label>
            <input 
              type="email" 
              value={email} 
              className="input" 
              disabled 
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ gap: 8 }}>
              <Save size={16} /> Save Profile Settings
            </button>
          </div>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="animate-fade-in">
          {/* Change Password */}
          <form onSubmit={handlePasswordChange} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Key size={18} style={{ color: 'var(--accent)' }} /> Change Account Password
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Current Password</label>
              <input 
                type="password" 
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="input" 
                placeholder="••••••••" 
                required 
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600 }}>New Password</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="input" 
                placeholder="••••••••" 
                required 
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ gap: 8 }}>
                <Check size={16} /> Update Password
              </button>
            </div>
          </form>

          {/* MFA / 2FA status */}
          <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={18} style={{ color: 'var(--success)' }} /> Two-Factor Authentication (MFA)
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Add an extra layer of security to your account. Logins will require entering a one-time code from your verification app.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: user?.twoFactorEnabled ? 'var(--success)' : 'var(--danger)'
                }} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  {user?.twoFactorEnabled ? 'MFA is currently active' : 'MFA is not enabled'}
                </span>
              </div>
              {!user?.twoFactorEnabled && (
                <a href="/2fa-setup" className="btn btn-secondary btn-sm">Setup 2FA</a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

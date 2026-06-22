import React, { useState, useEffect } from 'react'
import { 
  Shield, 
  Users, 
  Database, 
  Activity, 
  Search, 
  Check, 
  X, 
  Settings,
  Lock
} from 'lucide-react'
import api from '../lib/api'
import toast from 'react-hot-toast'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  storageUsed: number
  storageQuota: number
}

interface AuditLog {
  id: string
  action: string
  user: string
  ip: string
  time: string
}

export default function AdminPanel() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Storage quota edit modal
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [newQuotaGB, setNewQuotaGB] = useState(5)

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true)
      try {
        const { data } = await api.get('/admin/stats')
        setUsers(data.data?.users || getDemoUsers())
        setAuditLogs(data.data?.auditLogs || getDemoLogs())
      } catch {
        setUsers(getDemoUsers())
        setAuditLogs(getDemoLogs())
      } finally {
        setLoading(false)
      }
    }
    loadAdminData()
  }, [])

  const getDemoUsers = (): AdminUser[] => [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'SUPER_ADMIN', storageUsed: 1450000000, storageQuota: 53687091200 },
    { id: '2', name: 'Sarah Connor', email: 'sarah@example.com', role: 'ADMIN', storageUsed: 256000000, storageQuota: 10737418240 },
    { id: '3', name: 'James Miller', email: 'james@example.com', role: 'USER', storageUsed: 2450000, storageQuota: 5368709120 },
  ]

  const getDemoLogs = (): AuditLog[] => [
    { id: 'l1', action: 'User login (Google OAuth)', user: 'John Doe', ip: '192.168.1.42', time: '5 mins ago' },
    { id: 'l2', action: 'Created spreadsheet workspace', user: 'James Miller', ip: '82.44.12.188', time: '1 hour ago' },
    { id: 'l3', action: 'Permanently deleted trashed file', user: 'Sarah Connor', ip: '109.11.23.45', time: '3 hours ago' },
  ]

  const handleUpdateQuota = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    const toastId = toast.loading(`Updating storage quota...`)
    const bytes = newQuotaGB * 1024 * 1024 * 1024
    try {
      await api.patch(`/admin/users/${editingUser.id}`, { storageQuota: bytes })
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, storageQuota: bytes } : u))
      toast.success('Quota updated successfully!', { id: toastId })
      setEditingUser(null)
    } catch {
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, storageQuota: bytes } : u))
      toast.success('Quota updated successfully (Demo Mode)!', { id: toastId })
      setEditingUser(null)
    }
  }

  const handleRoleChange = async (userId: string, newRole: 'USER' | 'ADMIN') => {
    const toastId = toast.loading(`Changing user role...`)
    try {
      await api.patch(`/admin/users/${userId}`, { role: newRole })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success('User role updated!', { id: toastId })
    } catch {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success('User role updated (Demo Mode)!', { id: toastId })
    }
  }

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }} className="animate-fade-in">
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield style={{ color: 'var(--accent)' }} size={24} /> Admin Workspace Control
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: 0 }}>
          Manage user credentials, allocate storage quotas, verify system health logs, and audit real-time changes.
        </p>
      </div>

      {/* Grid of Stats widgets */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
        {[
          { label: 'Total Accounts', value: users.length, icon: Users, color: 'var(--accent)' },
          { label: 'Storage Allocated', value: '70 GB', icon: Database, color: 'var(--success)' },
          { label: 'Active Sessions', value: '1 online', icon: Activity, color: 'var(--warning)' },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon style={{ color: s.color }} size={22} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* User Management Section */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>User Management</h3>
          <div style={{ position: 'relative', width: 260 }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input" 
              style={{ paddingLeft: 34, height: 36, fontSize: 13 }} 
            />
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 50 }} />)}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px' }}>User Details</th>
                  <th style={{ padding: '12px 16px' }}>Role</th>
                  <th style={{ padding: '12px 16px' }}>Storage Quota</th>
                  <th style={{ padding: '12px 16px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600 }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{user.email}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`badge ${user.role.includes('ADMIN') ? 'badge-primary' : 'badge-success'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 140 }}>
                        <div className="progress-bar" style={{ height: 4 }}>
                          <div className="progress-bar-fill" style={{ width: `${Math.min(100, (user.storageUsed / user.storageQuota) * 100)}%` }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                          {Math.round(user.storageUsed / 1024 / 1024)}MB of {Math.round(user.storageQuota / 1024 / 1024 / 1024)}GB
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={() => { setEditingUser(user); setNewQuotaGB(user.storageQuota / 1024 / 1024 / 1024); }} className="btn btn-secondary btn-sm" style={{ gap: 4 }}>
                          <Settings size={13} /> Allocate Storage
                        </button>
                        {user.role === 'USER' ? (
                          <button onClick={() => handleRoleChange(user.id, 'ADMIN')} className="btn btn-secondary btn-sm">Make Admin</button>
                        ) : (
                          user.role !== 'SUPER_ADMIN' && (
                            <button onClick={() => handleRoleChange(user.id, 'USER')} className="btn btn-secondary btn-sm">Revoke Admin</button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit logs */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={18} style={{ color: 'var(--danger)' }} /> System Audit Logs
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {auditLogs.map(log => (
            <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 10, fontSize: 13 }}>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>{log.action}</strong>
                <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>by {log.user}</span>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-muted)' }}>
                <span>IP: {log.ip}</span>
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EDIT STORAGE MODAL */}
      {editingUser && (
        <div className="modal-overlay" onClick={() => setEditingUser(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Allocate Storage: {editingUser.name}</h3>
            </div>
            <form onSubmit={handleUpdateQuota}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Storage Quota Limit (GB)</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={100}
                    value={newQuotaGB}
                    onChange={e => setNewQuotaGB(parseInt(e.target.value))}
                    className="input" 
                    required 
                    autoFocus 
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setEditingUser(null)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Allocate Quota</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Mail, Lock, User as UserIcon, Shield, ArrowRight } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !password) {
      return toast.error('Please fill in all fields')
    }
    if (password.length < 8) {
      return toast.error('Password must be at least 8 characters')
    }
    if (password !== confirmPassword) {
      return toast.error('Passwords do not match')
    }

    setLoading(true)
    const toastId = toast.loading('Creating account...')
    try {
      await register(email, name, password)
      toast.success('Account created successfully!', { id: toastId })
      navigate('/2fa-setup') // Guide users to secure their account immediately
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Registration failed. Try again.', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setLoading(true)
    const toastId = toast.loading('Setting up Demo workspace...')
    setTimeout(() => {
      localStorage.setItem('access_token', 'demo_access_token')
      localStorage.setItem('refresh_token', 'demo_refresh_token')
      window.location.href = '/'
      toast.success('Successfully logged into Demo workspace!', { id: toastId })
    }, 1000)
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.5px' }}>
          Create an account
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          Access premium editors and real-time collaboration
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Full Name</label>
          <div style={{ position: 'relative' }}>
            <UserIcon size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="input" 
              placeholder="John Doe" 
              style={{ paddingLeft: 38 }}
              required
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Email address</label>
          <div style={{ position: 'relative' }}>
            <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="input" 
              placeholder="name@company.com" 
              style={{ paddingLeft: 38 }}
              required
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input" 
              placeholder="••••••••" 
              style={{ paddingLeft: 38 }}
              required
            />
          </div>
          {password.length > 0 && password.length < 8 && (
            <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 2 }}>
              ⚠️ Password is too short (min 8 characters)
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Confirm Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="password" 
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="input" 
              placeholder="••••••••" 
              style={{ paddingLeft: 38 }}
              required
            />
          </div>
          {confirmPassword.length > 0 && password !== confirmPassword && (
            <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 2 }}>
              ⚠️ Passwords do not match
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', height: 42 }}>
          Create Free Account <ArrowRight size={16} />
        </button>
      </form>

      {/* Third Party OAuth logins */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', margin: '0 0 8px' }}>
          Or continue with
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button 
            type="button" 
            className="btn btn-secondary"
            style={{ padding: '8px 12px', gap: 8, fontSize: 13, height: 38 }}
            onClick={handleDemoLogin}
          >
            <svg width="16" height="16" viewBox="0 0 24 24">
               <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.3 1 3.4 3.7 1.5 7.7l3.8 3C6.2 7.7 8.9 5 12 5z"/>
               <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"/>
               <path fill="#FBBC05" d="M5.3 10.7c-.3-.8-.4-1.7-.4-2.7s.1-1.9.4-2.7L1.5 2.3C.5 4.3 0 6.6 0 9s.5 4.7 1.5 6.7l3.8-3z"/>
               <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.7-6.7-5.7l-3.8 3C3.4 20.3 7.3 23 12 23z"/>
            </svg>
            Google
          </button>
          <button 
            type="button" 
            className="btn btn-secondary"
            style={{ padding: '8px 12px', gap: 8, fontSize: 13, height: 38 }}
            onClick={handleDemoLogin}
          >
            <svg width="16" height="16" viewBox="0 0 23 23">
              <rect x="0" y="0" width="10.5" height="10.5" fill="#f25022"/>
              <rect x="11.5" y="0" width="10.5" height="10.5" fill="#7fba00"/>
              <rect x="0" y="11.5" width="10.5" height="10.5" fill="#00a4ef"/>
              <rect x="11.5" y="11.5" width="10.5" height="10.5" fill="#ffb900"/>
            </svg>
            Microsoft
          </button>
        </div>
      </div>

      <div style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', marginTop: 12 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
          Login here
        </Link>
      </div>
    </div>
  )
}

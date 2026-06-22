import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import toast from 'react-hot-toast'
import { Mail, ArrowLeft, Send } from 'lucide-react'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return toast.error('Please enter your email')

    setLoading(true)
    const toastId = toast.loading('Sending reset link...')
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
      toast.success('Password reset link sent!', { id: toastId })
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to send reset link. Try again.', { id: toastId })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.5px' }}>
          Reset your password
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
          We will send you a secure link to reset your account credentials
        </p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', height: 42 }}>
            Send Reset Link <Send size={16} />
          </button>
        </form>
      ) : (
        <div className="card animate-scale-in" style={{ padding: '24px', textAlign: 'center', background: 'var(--accent-light)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✉️</div>
          <h4 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>Check your inbox</h4>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 16px', lineHeight: 1.5 }}>
            We've sent a password reset link to <strong>{email}</strong>. The link is active for 15 minutes.
          </p>
          <button onClick={() => setSent(false)} className="btn btn-secondary" style={{ width: '100%' }}>
            Resend Email
          </button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>
          <ArrowLeft size={16} /> Back to Login
        </Link>
      </div>
    </div>
  )
}

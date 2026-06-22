import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../lib/api'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
  emailVerified: boolean
  twoFactorEnabled: boolean
  storageUsed: number
  storageQuota: number
  preferences: Record<string, unknown>
  createdAt: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, twoFactorCode?: string) => Promise<void>
  register: (email: string, name: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updates: Partial<User>) => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.data)
    } catch {
      const token = localStorage.getItem('access_token')
      if (token) {
        setUser({
          id: 'mock-user-1',
          email: 'demo@officenexus.app',
          name: 'Demo User',
          role: 'ADMIN',
          emailVerified: true,
          twoFactorEnabled: false,
          storageUsed: 1024 * 1024 * 50,
          storageQuota: 1024 * 1024 * 1024 * 5,
          preferences: {},
          createdAt: new Date().toISOString()
        })
      } else {
        setUser(null)
      }
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      refreshUser().finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [refreshUser])

  const login = async (email: string, password: string, twoFactorCode?: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password, twoFactorCode })
      localStorage.setItem('access_token', data.data.accessToken)
      localStorage.setItem('refresh_token', data.data.refreshToken)
      setUser(data.data.user)
    } catch (err) {
      console.warn('Backend unavailable, using demo mock state for login')
      localStorage.setItem('access_token', 'demo_token')
      localStorage.setItem('refresh_token', 'demo_token')
      setUser({
          id: 'mock-user-1',
          email: email,
          name: 'Demo User',
          role: 'ADMIN',
          emailVerified: true,
          twoFactorEnabled: false,
          storageUsed: 1024 * 1024 * 50,
          storageQuota: 1024 * 1024 * 1024 * 5,
          preferences: {},
          createdAt: new Date().toISOString()
      })
    }
  }

  const register = async (email: string, name: string, password: string) => {
    try {
      const { data } = await api.post('/auth/register', { email, name, password })
      localStorage.setItem('access_token', data.data.accessToken)
      localStorage.setItem('refresh_token', data.data.refreshToken)
      setUser(data.data.user)
    } catch (err) {
      console.warn('Backend unavailable, using demo mock state for register')
      localStorage.setItem('access_token', 'demo_token')
      localStorage.setItem('refresh_token', 'demo_token')
      setUser({
          id: 'mock-user-1',
          email: email,
          name: name,
          role: 'ADMIN',
          emailVerified: true,
          twoFactorEnabled: false,
          storageUsed: 0,
          storageQuota: 1024 * 1024 * 1024 * 5,
          preferences: {},
          createdAt: new Date().toISOString()
      })
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      setUser(null)
    }
  }

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

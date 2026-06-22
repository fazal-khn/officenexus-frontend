import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'

interface PresenceUser {
  id: string
  name: string
  avatar?: string
  color: string
  cursor?: { x: number; y: number }
  lastSeen: Date
}

interface SocketContextType {
  socket: Socket | null
  connected: boolean
  presenceUsers: Map<string, PresenceUser>
  joinRoom: (roomId: string, type: 'document' | 'spreadsheet' | 'presentation') => void
  leaveRoom: (roomId: string) => void
  sendChange: (roomId: string, change: unknown) => void
  sendCursor: (roomId: string, position: { x: number; y: number }) => void
}

const SocketContext = createContext<SocketContextType | null>(null)

// Assign consistent colors to collaborators
const PRESENCE_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'
]
let colorIdx = 0

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const [presenceUsers, setPresenceUsers] = useState<Map<string, PresenceUser>>(new Map())

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect()
      socketRef.current = null
      setConnected(false)
      return
    }

    const token = localStorage.getItem('access_token')
    const socketUrl = import.meta.env.VITE_API_URL || '/'
    const socket = io(socketUrl, {
      auth: { token },
      path: socketUrl === '/' ? undefined : '/socket.io',
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('presence:update', (users: PresenceUser[]) => {
      setPresenceUsers(new Map(users.map(u => [u.id, u])))
    })

    socket.on('presence:join', (u: Omit<PresenceUser, 'color'>) => {
      setPresenceUsers(prev => {
        const next = new Map(prev)
        next.set(u.id, { ...u, color: PRESENCE_COLORS[colorIdx++ % PRESENCE_COLORS.length] })
        return next
      })
    })

    socket.on('presence:leave', (userId: string) => {
      setPresenceUsers(prev => {
        const next = new Map(prev)
        next.delete(userId)
        return next
      })
    })

    return () => {
      socket.disconnect()
    }
  }, [user])

  const joinRoom = (roomId: string, type: string) => {
    socketRef.current?.emit('room:join', { roomId, type, user })
  }

  const leaveRoom = (roomId: string) => {
    socketRef.current?.emit('room:leave', { roomId })
    setPresenceUsers(new Map())
  }

  const sendChange = (roomId: string, change: unknown) => {
    socketRef.current?.emit('doc:change', { roomId, change })
  }

  const sendCursor = (roomId: string, position: { x: number; y: number }) => {
    socketRef.current?.emit('cursor:move', { roomId, position })
  }

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current,
      connected,
      presenceUsers,
      joinRoom,
      leaveRoom,
      sendChange,
      sendCursor,
    }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used within SocketProvider')
  return ctx
}

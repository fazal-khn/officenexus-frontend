import React, { useState, useEffect } from 'react'
import { 
  FileText, 
  Layers, 
  PlaySquare, 
  Plus, 
  Star, 
  Clock, 
  MoreVertical, 
  ArrowRight,
  TrendingUp,
  FolderPlus,
  ArrowUpRight
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

interface DocumentItem {
  id: string
  title: string
  type: 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION'
  updatedAt: string
  isStarred: boolean
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recentDocs, setRecentDocs] = useState<DocumentItem[]>([])
  const [starredDocs, setStarredDocs] = useState<DocumentItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const { data } = await api.get('/files?limit=6')
        // In real backend, these are resolved from our Prisma file structure
        setRecentDocs(data.data?.recent || [
          { id: '1', title: 'Q2 Marketing Growth Strategy', type: 'DOCUMENT', updatedAt: '2 hours ago', isStarred: true },
          { id: '2', title: 'Product Launch Roadmap & Timelines', type: 'PRESENTATION', updatedAt: '1 day ago', isStarred: false },
          { id: '3', title: 'Financial Budget Forecast FY27', type: 'SPREADSHEET', updatedAt: '3 days ago', isStarred: true },
        ])
        setStarredDocs(data.data?.starred || [
          { id: '1', title: 'Q2 Marketing Growth Strategy', type: 'DOCUMENT', updatedAt: '2 hours ago', isStarred: true },
          { id: '3', title: 'Financial Budget Forecast FY27', type: 'SPREADSHEET', updatedAt: '3 days ago', isStarred: true },
        ])
      } catch (err) {
        // Fallback for demo
        setRecentDocs([
          { id: '1', title: 'Q2 Marketing Growth Strategy', type: 'DOCUMENT', updatedAt: '2 hours ago', isStarred: true },
          { id: '2', title: 'Product Launch Roadmap & Timelines', type: 'PRESENTATION', updatedAt: '1 day ago', isStarred: false },
          { id: '3', title: 'Financial Budget Forecast FY27', type: 'SPREADSHEET', updatedAt: '3 days ago', isStarred: true },
        ])
        setStarredDocs([
          { id: '1', title: 'Q2 Marketing Growth Strategy', type: 'DOCUMENT', updatedAt: '2 hours ago', isStarred: true },
          { id: '3', title: 'Financial Budget Forecast FY27', type: 'SPREADSHEET', updatedAt: '3 days ago', isStarred: true },
        ])
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  const createDocument = async (type: 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION') => {
    const toastId = toast.loading(`Creating new ${type.toLowerCase()}...`)
    try {
      const endpoint = type === 'DOCUMENT' ? 'documents' : type === 'SPREADSHEET' ? 'spreadsheets' : 'presentations'
      const { data } = await api.post(`/${endpoint}`, {
        title: `Untitled ${type.charAt(0) + type.slice(1).toLowerCase()}`
      })
      toast.success('Document created successfully!', { id: toastId })
      
      const routePrefix = type === 'DOCUMENT' ? 'doc' : type === 'SPREADSHEET' ? 'sheet' : 'ppt'
      navigate(`/${routePrefix}/${data.data.id}`)
    } catch {
      // Mock creation for UI demonstration when backend is not running
      toast.dismiss(toastId)
      const mockId = Math.random().toString(36).substring(7)
      const routePrefix = type === 'DOCUMENT' ? 'doc' : type === 'SPREADSHEET' ? 'sheet' : 'ppt'
      toast.success(`Demo mode: Navigating to temporary ${type.toLowerCase()} editor`)
      navigate(`/${routePrefix}/${mockId}`)
    }
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'DOCUMENT': return <FileText className="file-icon-doc" size={20} />
      case 'SPREADSHEET': return <Layers className="file-icon-sheet" size={20} />
      case 'PRESENTATION': return <PlaySquare className="file-icon-ppt" size={20} />
      default: return <FileText className="file-icon-other" size={20} />
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }} className="animate-fade-in">
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        borderRadius: '16px',
        padding: '32px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: 180, height: 180, borderRadius: '50%',
          background: 'rgba(99,102,241,0.15)'
        }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.5px' }}>
            Good day, {user?.name || 'User'}!
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, margin: '0 0 24px', maxWidth: '480px', lineHeight: 1.5 }}>
            Welcome to your premium cloud office. Access, create, and collaborate on your spreadsheets, docs, and presentations in real-time.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button onClick={() => createDocument('DOCUMENT')} className="btn btn-primary" style={{ padding: '10px 20px', borderRadius: '8px' }}>
              <Plus size={16} /> New Document
            </button>
            <button onClick={() => createDocument('SPREADSHEET')} className="btn btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'transparent' }}>
              <Plus size={16} /> New Sheet
            </button>
            <button onClick={() => createDocument('PRESENTATION')} className="btn btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'transparent' }}>
              <Plus size={16} /> New Presentation
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Templates & Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        {/* Quick Create Studio */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={18} style={{ color: 'var(--accent)' }} /> Create Studio
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div onClick={() => createDocument('DOCUMENT')} className="card card-clickable" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer' }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText style={{ color: '#3b82f6' }} size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Interactive Document</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Word processing, rich templates, letters</div>
              </div>
              <ArrowUpRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>

            <div onClick={() => createDocument('SPREADSHEET')} className="card card-clickable" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer' }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers style={{ color: '#10b981' }} size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Analytical Spreadsheet</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Data tracking, formula charts, budgeting</div>
              </div>
              <ArrowUpRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>

            <div onClick={() => createDocument('PRESENTATION')} className="card card-clickable" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', cursor: 'pointer' }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PlaySquare style={{ color: '#f59e0b' }} size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Visual Presentation</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Design slides, pitch decks, animations</div>
              </div>
              <ArrowUpRight size={16} style={{ color: 'var(--text-muted)' }} />
            </div>
          </div>
        </div>

        {/* Cloud Stats */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={18} style={{ color: 'var(--success)' }} /> Workspace Overview
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div style={{ padding: '16px', background: 'var(--bg-secondary)', borderRadius: 10 }}>
              <div style={{ fontSize: 24, fontWeight: 800 }}>8</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Total Documents</div>
            </div>
            <div style={{ padding: '16px', background: 'var(--bg-secondary)', borderRadius: 10 }}>
              <div style={{ fontSize: 24, fontWeight: 800 }}>3</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Collaborators</div>
            </div>
          </div>
          <div style={{ padding: '14px', background: 'var(--accent-light)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>💡</span>
            <div style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.4 }}>
              <strong>Pro Tip:</strong> Double click on folders to navigate. Right-click on file names to view history, lock, or export!
            </div>
          </div>
        </div>
      </div>

      {/* Recent & Starred Docs tabbed list */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
            <Clock size={18} style={{ color: 'var(--text-secondary)' }} /> Recent Activity
          </h3>
          <Link to="/files" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
            View all files <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton" style={{ height: '56px', width: '100%' }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentDocs.map(doc => (
              <div 
                key={doc.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyItems: 'center', gap: 14,
                  padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 10,
                  transition: 'background 0.15s'
                }}
                className="hover:bg-tertiary"
              >
                {getFileIcon(doc.type)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link 
                    to={`/${doc.type === 'DOCUMENT' ? 'doc' : doc.type === 'SPREADSHEET' ? 'sheet' : 'ppt'}/${doc.id}`}
                    style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {doc.title}
                  </Link>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Edited {doc.updatedAt}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="btn-icon btn-ghost" style={{ color: doc.isStarred ? 'var(--warning)' : 'var(--text-muted)' }}>
                    <Star size={16} fill={doc.isStarred ? 'var(--warning)' : 'none'} />
                  </button>
                  <button className="btn-icon btn-ghost">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import { FileText, Layers, PlaySquare, Folder, Link as LinkIcon, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../lib/api'

interface SharedItem {
  id: string
  name: string
  type: 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION' | 'FOLDER'
  sharedBy: string
  sharedAt: string
}

export default function SharedWithMe() {
  const [sharedItems, setSharedItems] = useState<SharedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadShared() {
      setLoading(true)
      try {
        const { data } = await api.get('/files/shared')
        setSharedItems(data.data || getDemoShared())
      } catch {
        setSharedItems(getDemoShared())
      } finally {
        setLoading(false)
      }
    }
    loadShared()
  }, [])

  const getDemoShared = (): SharedItem[] => [
    { id: 's1', name: 'Global Brand Guidelines.pptx', type: 'PRESENTATION', sharedBy: 'Sarah Connor', sharedAt: 'Yesterday' },
    { id: 's2', name: 'Annual Performance Review.docx', type: 'DOCUMENT', sharedBy: 'John Miller (CEO)', sharedAt: '3 days ago' },
  ]

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'FOLDER': return <Folder style={{ color: '#818cf8' }} size={24} />
      case 'DOCUMENT': return <FileText className="file-icon-doc" size={22} />
      case 'SPREADSHEET': return <Layers className="file-icon-sheet" size={22} />
      case 'PRESENTATION': return <PlaySquare className="file-icon-ppt" size={22} />
      default: return <FileText className="file-icon-other" size={22} />
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }} className="animate-fade-in">
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.3px' }}>
          Shared with me
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: 0 }}>
          Files and templates shared by your team members. You can access and edit them in real-time according to your permissions.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 60 }} />)}
        </div>
      ) : sharedItems.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔗</div>
          <h4>No shared files yet</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: '6px 0 0' }}>Files shared by others will automatically appear here.</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px' }}>Name</th>
                <th style={{ padding: '12px 16px' }}>Shared By</th>
                <th style={{ padding: '12px 16px' }}>Shared On</th>
                <th style={{ padding: '12px 16px' }}>Open</th>
              </tr>
            </thead>
            <tbody>
              {sharedItems.map(item => {
                const r = item.type === 'DOCUMENT' ? 'doc' : item.type === 'SPREADSHEET' ? 'sheet' : 'ppt'
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }} className="hover:bg-tertiary">
                    <td style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      {getFileIcon(item.type)}
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{item.sharedBy}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{item.sharedAt}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <Link to={`/${r}/${item.id}`} className="btn btn-secondary btn-sm" style={{ gap: 4 }}>
                        Open Workspace <ExternalLink size={13} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

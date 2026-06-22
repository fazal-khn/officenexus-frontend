import React, { useState, useEffect } from 'react'
import { FileText, Layers, PlaySquare, Folder, RotateCcw, Trash2 } from 'lucide-react'
import api from '../lib/api'
import toast from 'react-hot-toast'

interface TrashedItem {
  id: string
  name: string
  type: 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION' | 'FOLDER'
  trashedAt: string
}

export default function Trash() {
  const [trashedItems, setTrashedItems] = useState<TrashedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTrash() {
      setLoading(true)
      try {
        const { data } = await api.get('/files/trash')
        setTrashedItems(data.data || getDemoTrash())
      } catch {
        setTrashedItems(getDemoTrash())
      } finally {
        setLoading(false)
      }
    }
    loadTrash()
  }, [])

  const getDemoTrash = (): TrashedItem[] => [
    { id: 't1', name: 'Obsolete Marketing Brief.docx', type: 'DOCUMENT', trashedAt: '3 days ago' },
    { id: 't2', name: 'Q1 Budget Final Copy.xlsx', type: 'SPREADSHEET', trashedAt: '1 week ago' },
  ]

  const handleRestore = async (item: TrashedItem) => {
    const toastId = toast.loading(`Restoring ${item.name}...`)
    try {
      await api.post(`/files/${item.id}/restore`)
      setTrashedItems(prev => prev.filter(i => i.id !== item.id))
      toast.success('Item restored successfully!', { id: toastId })
    } catch {
      setTrashedItems(prev => prev.filter(i => i.id !== item.id))
      toast.success('Item restored successfully (Demo)!', { id: toastId })
    }
  }

  const handlePermanentDelete = async (item: TrashedItem) => {
    if (!confirm(`Are you absolutely sure you want to permanently delete "${item.name}"? This action is irreversible.`)) return
    const toastId = toast.loading(`Deleting ${item.name}...`)
    try {
      await api.delete(`/files/${item.id}/permanent`)
      setTrashedItems(prev => prev.filter(i => i.id !== item.id))
      toast.success('Permanently deleted.', { id: toastId })
    } catch {
      setTrashedItems(prev => prev.filter(i => i.id !== item.id))
      toast.success('Permanently deleted (Demo).', { id: toastId })
    }
  }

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
          Trash Bin
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: 0 }}>
          Items in the trash will be permanently deleted after 30 days. Restored items go back to their original folder.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 60 }} />)}
        </div>
      ) : trashedItems.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
          <h4>Trash is empty</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: '6px 0 0' }}>Deleted files or folders will appear here.</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px' }}>Name</th>
                <th style={{ padding: '12px 16px' }}>Deleted On</th>
                <th style={{ padding: '12px 16px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trashedItems.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    {getFileIcon(item.type)}
                    <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{item.name}</span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{item.trashedAt}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button onClick={() => handleRestore(item)} className="btn btn-secondary btn-sm" style={{ gap: 4 }}>
                        <RotateCcw size={14} /> Restore
                      </button>
                      <button onClick={() => handlePermanentDelete(item)} className="btn btn-danger btn-sm" style={{ gap: 4 }}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

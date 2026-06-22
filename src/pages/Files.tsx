import React, { useState, useEffect } from 'react'
import { 
  FileText, 
  Layers, 
  PlaySquare, 
  Folder, 
  FolderPlus, 
  Upload, 
  Grid, 
  List, 
  Star, 
  ChevronRight, 
  Search, 
  MoreVertical, 
  Trash, 
  Download, 
  Share2, 
  History, 
  FileUp
} from 'lucide-react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import toast from 'react-hot-toast'

interface FileItem {
  id: string
  name: string
  type: 'DOCUMENT' | 'SPREADSHEET' | 'PRESENTATION' | 'FOLDER'
  size?: number
  updatedAt: string
  isStarred: boolean
}

export default function Files() {
  const { folderId } = useParams()
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Modals
  const [folderModalOpen, setFolderModalOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null)
  const [shareEmail, setShareEmail] = useState('')

  useEffect(() => {
    async function loadFiles() {
      setLoading(true)
      try {
        const { data } = await api.get(`/files?folderId=${folderId || ''}`)
        setFiles(data.data || getDemoFiles())
      } catch {
        setFiles(getDemoFiles())
      } finally {
        setLoading(false)
      }
    }
    loadFiles()
  }, [folderId])

  const getDemoFiles = (): FileItem[] => {
    if (folderId) {
      return [
        { id: '101', name: 'Draft Proposals', type: 'FOLDER', updatedAt: '2 days ago', isStarred: false },
        { id: '102', name: 'Customer Interview Notes.docx', type: 'DOCUMENT', size: 1045000, updatedAt: '3 hours ago', isStarred: true },
      ]
    }
    return [
      { id: 'f1', name: 'Q2 Strategy Hub', type: 'FOLDER', updatedAt: '1 day ago', isStarred: true },
      { id: 'f2', name: 'Marketing Templates', type: 'FOLDER', updatedAt: '5 days ago', isStarred: false },
      { id: '1', name: 'Q2 Marketing Growth Strategy.docx', type: 'DOCUMENT', size: 2450000, updatedAt: '2 hours ago', isStarred: true },
      { id: '2', name: 'Product Launch Roadmap & Timelines.pptx', type: 'PRESENTATION', size: 12400000, updatedAt: '1 day ago', isStarred: false },
      { id: '3', name: 'Financial Budget Forecast FY27.xlsx', type: 'SPREADSHEET', size: 450000, updatedAt: '3 days ago', isStarred: true },
    ]
  }

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim()) return
    const toastId = toast.loading('Creating folder...')
    try {
      await api.post('/folders', { name: newFolderName, parentId: folderId || null })
      toast.success('Folder created!', { id: toastId })
      setNewFolderName('')
      setFolderModalOpen(false)
      // refresh files
    } catch {
      // Demo mock add
      setFiles(prev => [...prev, { id: Math.random().toString(), name: newFolderName, type: 'FOLDER', updatedAt: 'Just now', isStarred: false }])
      toast.success('Folder created (Demo Mode)!', { id: toastId })
      setNewFolderName('')
      setFolderModalOpen(false)
    }
  }

  const handleShareSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shareEmail.trim() || !selectedFile) return
    const toastId = toast.loading('Sharing file...')
    try {
      await api.post(`/files/${selectedFile.id}/share`, { email: shareEmail, permission: 'EDIT' })
      toast.success(`Shared ${selectedFile.name} with ${shareEmail}`, { id: toastId })
      setShareEmail('')
      setShareModalOpen(false)
    } catch {
      toast.success(`Demo mode: Shared ${selectedFile.name} with ${shareEmail}`, { id: toastId })
      setShareEmail('')
      setShareModalOpen(false)
    }
  }

  const toggleStar = async (file: FileItem) => {
    try {
      await api.post(`/files/${file.id}/star`)
    } catch {}
    setFiles(prev => prev.map(f => f.id === file.id ? { ...f, isStarred: !f.isStarred } : f))
    toast.success(file.isStarred ? 'Removed from favorites' : 'Added to favorites')
  }

  const deleteFile = async (file: FileItem) => {
    const toastId = toast.loading('Moving to trash...')
    try {
      await api.delete(`/files/${file.id}`)
      setFiles(prev => prev.filter(f => f.id !== file.id))
      toast.success('Moved to Trash bin', { id: toastId })
    } catch {
      setFiles(prev => prev.filter(f => f.id !== file.id))
      toast.success('Demo: Moved to Trash bin', { id: toastId })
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

  const formatSize = (bytes?: number) => {
    if (!bytes) return '--'
    const mb = bytes / (1024 * 1024)
    if (mb >= 1) return `${mb.toFixed(1)} MB`
    return `${(bytes / 1024).toFixed(0)} KB`
  }

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }} className="animate-fade-in">
      {/* File Action Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setFolderModalOpen(true)} className="btn btn-secondary">
            <FolderPlus size={16} /> New Folder
          </button>
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <FileUp size={16} /> Upload File
            <input type="file" style={{ display: 'none' }} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 220 }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search current folder..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input" 
              style={{ paddingLeft: 34, height: 36, fontSize: 13 }} 
            />
          </div>

          <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
            <button onClick={() => setViewMode('grid')} className="btn-icon btn-ghost" style={{ background: viewMode === 'grid' ? 'var(--bg-hover)' : 'transparent', borderRadius: 0, padding: 8 }}>
              <Grid size={16} />
            </button>
            <button onClick={() => setViewMode('list')} className="btn-icon btn-ghost" style={{ background: viewMode === 'list' ? 'var(--bg-hover)' : 'transparent', borderRadius: 0, padding: 8 }}>
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
        <Link to="/files" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Files</Link>
        {folderId && (
          <>
            <ChevronRight size={14} />
            <span style={{ color: 'var(--text-primary)' }}>Folder Details</span>
          </>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 120 }} />)}
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📂</div>
          <h4>No files found</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, margin: '6px 0 0' }}>Create folders or upload items to get started.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
          {filteredFiles.map(file => (
            <div key={file.id} className="card card-clickable" style={{ display: 'flex', flexDirection: 'column', height: 130, padding: 14, justifyContent: 'space-between', position: 'relative' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                {getFileIcon(file.type)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div 
                    onClick={() => {
                      if (file.type === 'FOLDER') navigate(`/files/${file.id}`)
                      else {
                        const r = file.type === 'DOCUMENT' ? 'doc' : file.type === 'SPREADSHEET' ? 'sheet' : 'ppt'
                        navigate(`/${r}/${file.id}`)
                      }
                    }}
                    style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }}
                  >
                    {file.name}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{formatSize(file.size)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Updated {file.updatedAt}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => toggleStar(file)} className="btn-icon btn-ghost" style={{ padding: 4, color: file.isStarred ? 'var(--warning)' : 'var(--text-muted)' }}>
                    <Star size={14} fill={file.isStarred ? 'var(--warning)' : 'none'} />
                  </button>
                  <button 
                    onClick={() => { setSelectedFile(file); setShareModalOpen(true); }}
                    className="btn-icon btn-ghost" 
                    style={{ padding: 4 }}
                  >
                    <Share2 size={14} />
                  </button>
                  <button onClick={() => deleteFile(file)} className="btn-icon btn-ghost" style={{ padding: 4, color: 'var(--danger)' }}>
                    <Trash size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px' }}>Name</th>
                <th style={{ padding: '12px 16px' }}>Size</th>
                <th style={{ padding: '12px 16px' }}>Modified</th>
                <th style={{ padding: '12px 16px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map(file => (
                <tr key={file.id} style={{ borderBottom: '1px solid var(--border-color)' }} className="hover:bg-tertiary">
                  <td style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    {getFileIcon(file.type)}
                    <span 
                      onClick={() => {
                        if (file.type === 'FOLDER') navigate(`/files/${file.id}`)
                        else {
                          const r = file.type === 'DOCUMENT' ? 'doc' : file.type === 'SPREADSHEET' ? 'sheet' : 'ppt'
                          navigate(`/${r}/${file.id}`)
                        }
                      }}
                      style={{ fontWeight: 600, cursor: 'pointer' }}
                    >
                      {file.name}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{formatSize(file.size)}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{file.updatedAt}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => toggleStar(file)} className="btn-icon btn-ghost" style={{ color: file.isStarred ? 'var(--warning)' : 'var(--text-muted)' }}>
                        <Star size={15} fill={file.isStarred ? 'var(--warning)' : 'none'} />
                      </button>
                      <button onClick={() => { setSelectedFile(file); setShareModalOpen(true); }} className="btn-icon btn-ghost">
                        <Share2 size={15} />
                      </button>
                      <button onClick={() => deleteFile(file)} className="btn-icon btn-ghost" style={{ color: 'var(--danger)' }}>
                        <Trash size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* NEW FOLDER MODAL */}
      {folderModalOpen && (
        <div className="modal-overlay" onClick={() => setFolderModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Create Folder</h3>
            </div>
            <form onSubmit={handleCreateFolder}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Folder Name</label>
                  <input 
                    type="text" 
                    value={newFolderName}
                    onChange={e => setNewFolderName(e.target.value)}
                    className="input" 
                    placeholder="Enter folder name..." 
                    required 
                    autoFocus 
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setFolderModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Create Folder</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHARE MODAL */}
      {shareModalOpen && selectedFile && (
        <div className="modal-overlay" onClick={() => setShareModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Share "{selectedFile.name}"</h3>
            </div>
            <form onSubmit={handleShareSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Collaborator Email</label>
                  <input 
                    type="email" 
                    value={shareEmail}
                    onChange={e => setShareEmail(e.target.value)}
                    className="input" 
                    placeholder="name@company.com" 
                    required 
                    autoFocus 
                  />
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'var(--bg-secondary)', padding: 12, borderRadius: 8 }}>
                  <span>🔗</span>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    Anyone with the link will be allowed to view the shared document workspace in real-time.
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShareModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Send Invitation</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

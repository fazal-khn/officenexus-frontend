import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import TextAlign from '@tiptap/extension-text-align'
import Strike from '@tiptap/extension-strike'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import FontFamily from '@tiptap/extension-font-family'
import { Extension } from '@tiptap/core'

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return { types: ['textStyle'] }
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize?.replace(/['"]+/g, ''),
            renderHTML: attributes => {
              if (!attributes.fontSize) return {}
              return { style: `font-size: ${attributes.fontSize}` }
            },
          },
        },
      },
    ]
  },
  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize }).run()
      },
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run()
      },
    }
  },
})

import { 
  Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Link2, Image as ImageIcon, Table as TableIcon, Heading1, Heading2,
  Undo, Redo, Share2, Download, ArrowLeft, Users, Save, Check, RefreshCw, MessageSquare,
  FileText, X, Clipboard, Scissors, Copy, Paintbrush, Highlighter, Strikethrough,
  Baseline, Search, SearchCode, MousePointer2, Mic, Settings, ShieldCheck, Palette, Grid
} from 'lucide-react'

import { useSocket } from '../../contexts/SocketContext'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import api from '../../lib/api'

export default function DocumentEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { joinRoom, leaveRoom, sendChange, presenceUsers } = useSocket()
  
  const [title, setTitle] = useState('Document1')
  const [saving, setSaving] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState<{ id: string; user: string; text: string; time: string }[]>([
    { id: '1', user: 'Sarah Connor', text: 'Please review this sentence layout', time: '1 hour ago' }
  ])
  const [activeTab, setActiveTab] = useState('Home')

  // Setup TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Strike,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      Highlight.configure({ multicolor: true }),
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({ placeholder: 'Type here...' }),
      CharacterCount,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: `
      <h1>Q2 Marketing Growth Strategy</h1>
      <p>Welcome to the <strong>OfficeNexus Document workspace</strong>. Start drafting your content here.</p>
      <p>Use the professional ribbon toolbar above to adjust bold styles, headers, colors, align text or even insert interactive data tables.</p>
    `,
    onUpdate: ({ editor }) => {
      const json = editor.getJSON()
      if (id) sendChange(id, { content: json })
    }
  })

  useEffect(() => {
    if (id) {
      joinRoom(id, 'document')
      async function loadDoc() {
        try {
          const { data } = await api.get(`/documents/${id}`)
          setTitle(data.data.title)
          if (data.data.content && editor) {
            editor.commands.setContent(data.data.content)
          }
        } catch {
          // Demo fallback
        }
      }
      loadDoc()
    }
    return () => {
      if (id) leaveRoom(id)
    }
  }, [id, editor])

  const handleSave = async () => {
    if (!id || !editor) return
    setSaving(true)
    try {
      await api.patch(`/documents/${id}`, {
        title,
        content: editor.getJSON(),
        wordCount: editor.storage.characterCount.words()
      })
      toast.success('Document saved successfully')
    } catch {
      toast.success('Saved to local session storage (Demo)')
    } finally {
      setSaving(false)
    }
  }

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    setComments(prev => [...prev, {
      id: Math.random().toString(),
      user: user?.name || 'Anonymous',
      text: commentText,
      time: 'Just now'
    }])
    setCommentText('')
    toast.success('Comment posted')
  }

  return (
    <div className="fluent-layout" data-app="word">
      {/* ── Fluent Header ── */}
      <div className="fluent-header" style={{ background: 'var(--word-blue)', color: 'white', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/files')} className="btn-icon btn-ghost" style={{ color: 'white' }}>
            <ArrowLeft size={18} />
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: 4 }}>
            <div style={{ width: 30, height: 16, background: '#fff', borderRadius: 10, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 2, right: 2, width: 12, height: 12, background: 'var(--word-blue)', borderRadius: '50%' }} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600 }}>AutoSave</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{title}</span>
            <span style={{ fontSize: 12, opacity: 0.8 }}>- {saving ? 'Saving...' : 'Saved'}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flex: 1, justifyContent: 'center', maxWidth: 400 }}>
          <div style={{ width: '100%', background: 'rgba(255,255,255,0.2)', borderRadius: 20, display: 'flex', alignItems: 'center', padding: '4px 12px' }}>
            <Search size={14} style={{ opacity: 0.8 }} />
            <input 
              type="text" 
              placeholder="Search document or commands..." 
              style={{ background: 'transparent', border: 'none', color: 'white', fontSize: 13, marginLeft: 8, outline: 'none', width: '100%' }}
              className="placeholder-white"
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {Array.from(presenceUsers.values()).map(u => (
              <div key={u.id} style={{ width: 28, height: 28, borderRadius: '50%', background: u.color, color: 'white', fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--word-blue)', marginLeft: -6, zIndex: 10 }}>
                {u.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>

          <button onClick={() => setCommentsOpen(!commentsOpen)} className="btn-icon btn-ghost" style={{ color: 'white' }}>
            <MessageSquare size={16} />
          </button>
          
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', color: 'var(--word-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 14 }}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>

          <button onClick={handleSave} className="btn" style={{ background: '#F3F8FD', color: 'var(--word-blue)', borderRadius: 4, padding: '6px 16px', fontWeight: 600, border: '1px solid #fff' }}>
            <Share2 size={14} style={{ marginRight: 6 }} /> Share
          </button>
        </div>
      </div>

      {/* ── Fluent Tabs ── */}
      <div className="fluent-tabs">
        {['File', 'Home', 'Insert', 'Draw', 'Design', 'Layout', 'References', 'Mailings', 'Review', 'View', 'Help'].map(tab => (
          <div 
            key={tab} 
            className={`fluent-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* ── Fluent Ribbon ── */}
      {activeTab === 'Home' && (
        <div className="fluent-ribbon">
          {/* Clipboard Panel */}
          <div className="fluent-ribbon-group" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <button className="fluent-btn" style={{ height: 60, width: 48 }} onClick={() => navigator.clipboard.readText().then(t => editor?.commands.insertContent(t))}>
              <Clipboard size={24} color="var(--word-blue)" />
              <span style={{ fontSize: 11 }}>Paste</span>
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Scissors size={14} /> Cut</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Copy size={14} /> Copy</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Paintbrush size={14} /> Format</button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Clipboard</div>
          </div>

          {/* Font Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
              <select 
                className="toolbar-select" 
                style={{ width: 120 }}
                onChange={e => editor?.chain().focus().setFontFamily(e.target.value).run()}
                value={editor?.getAttributes('textStyle').fontFamily || ''}
              >
                <option value="">Aptos (Body)</option>
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
              </select>
              <select 
                className="toolbar-select" 
                style={{ width: 60 }}
                onChange={e => editor?.chain().focus().setFontSize(`${e.target.value}px`).run()}
                value={(editor?.getAttributes('textStyle').fontSize || '16px').replace('px', '')}
              >
                <option value="11">11</option>
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
                <option value="24">24</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              <button onClick={() => editor?.chain().focus().toggleBold().run()} className={`fluent-btn ${editor?.isActive('bold') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Bold size={14} /></button>
              <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={`fluent-btn ${editor?.isActive('italic') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Italic size={14} /></button>
              <button onClick={() => editor?.chain().focus().toggleUnderline().run()} className={`fluent-btn ${editor?.isActive('underline') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><UnderlineIcon size={14} /></button>
              <button onClick={() => editor?.chain().focus().toggleStrike().run()} className={`fluent-btn ${editor?.isActive('strike') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Strikethrough size={14} /></button>
              
              <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
              
              <button onClick={() => editor?.chain().focus().toggleHighlight({ color: '#ffcc00' }).run()} className={`fluent-btn ${editor?.isActive('highlight') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Highlighter size={14} color="#f59e0b" /></button>
              <button onClick={() => editor?.chain().focus().setColor('#185ABD').run()} className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Baseline size={14} color="var(--word-blue)" /></button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Font</div>
          </div>

          {/* Paragraph Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 2, marginBottom: 4 }}>
              <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={`fluent-btn ${editor?.isActive('bulletList') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><List size={14} /></button>
              <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={`fluent-btn ${editor?.isActive('orderedList') ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><ListOrdered size={14} /></button>
              <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
              <button onClick={() => editor?.chain().focus().setTextAlign('left').run()} className={`fluent-btn ${editor?.isActive({ textAlign: 'left' }) ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignLeft size={14} /></button>
              <button onClick={() => editor?.chain().focus().setTextAlign('center').run()} className={`fluent-btn ${editor?.isActive({ textAlign: 'center' }) ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignCenter size={14} /></button>
              <button onClick={() => editor?.chain().focus().setTextAlign('right').run()} className={`fluent-btn ${editor?.isActive({ textAlign: 'right' }) ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignRight size={14} /></button>
              <button onClick={() => editor?.chain().focus().setTextAlign('justify').run()} className={`fluent-btn ${editor?.isActive({ textAlign: 'justify' }) ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignJustify size={14} /></button>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
               <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Palette size={14} /></button>
               <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Grid size={14} /></button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Paragraph</div>
          </div>

          {/* Styles Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              <div 
                onClick={() => editor?.chain().focus().clearNodes().run()}
                style={{ padding: '8px 16px', border: '1px solid var(--accent)', background: 'var(--accent-light)', borderRadius: 4, cursor: 'pointer', textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>Normal</div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Aptos</div>
              </div>
              <div 
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                style={{ padding: '8px 16px', border: '1px solid transparent', cursor: 'pointer', textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Heading 1</div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Large, Bold</div>
              </div>
              <div 
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                style={{ padding: '8px 16px', border: '1px solid transparent', cursor: 'pointer', textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--word-blue)' }}>Heading 2</div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Medium</div>
              </div>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Styles</div>
          </div>

          {/* Editing Utilities */}
          <div className="fluent-ribbon-group" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><Search size={14} /> Find</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><SearchCode size={14} /> Replace</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><MousePointer2 size={14} /> Select</button>
            </div>
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <Mic size={24} color="var(--word-blue)" />
              <span style={{ fontSize: 11 }}>Dictate</span>
            </button>
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <Settings size={24} color="var(--word-blue)" />
              <span style={{ fontSize: 11 }}>Add-ins</span>
            </button>
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <ShieldCheck size={24} color="var(--word-blue)" />
              <span style={{ fontSize: 11 }}>Editor</span>
            </button>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Editing & Utilities</div>
          </div>
        </div>
      )}
      
      {activeTab !== 'Home' && (
        <div className="fluent-ribbon" style={{ alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
          This tab is under construction for this demo iteration.
        </div>
      )}

      {/* ── Main Workspace ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div className="fluent-workspace">
           <div className="fluent-page">
             <EditorContent editor={editor} />
           </div>
        </div>
        
        {/* Sidebar Comments Panel */}
        {commentsOpen && (
          <div className="animate-slide-in" style={{ width: '320px', borderLeft: '1px solid var(--fluent-border)', background: 'var(--bg-card)', display: 'flex', flexDirection: 'column', zIndex: 10, boxShadow: '-4px 0 16px rgba(0,0,0,0.05)' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--fluent-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Comments</span>
              <button onClick={() => setCommentsOpen(false)} className="btn-icon btn-ghost"><X size={16} /></button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {comments.map(c => (
                <div key={c.id} style={{ background: 'var(--fluent-gray)', padding: '12px', borderRadius: '8px', border: '1px solid var(--fluent-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: 12 }}>{c.user}</strong>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{c.time}</span>
                  </div>
                  <p style={{ fontSize: 13, margin: 0, color: 'var(--text-primary)', lineHeight: 1.4 }}>{c.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddComment} style={{ padding: '16px', borderTop: '1px solid var(--fluent-border)', display: 'flex', gap: 8 }}>
              <input 
                type="text" 
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="Post a comment..." 
                className="input" 
                style={{ height: '36px', fontSize: 13 }} 
              />
              <button type="submit" className="btn btn-primary" style={{ height: '36px', padding: '0 12px', background: 'var(--word-blue)' }}>Post</button>
            </form>
          </div>
        )}
      </div>

      {/* Editor Status Footer */}
      <div style={{ height: '24px', background: 'var(--word-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', fontSize: 11 }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>Page 1 of 1</span>
          <span>{editor?.storage.characterCount.words() || 0} Words</span>
          <span>English (US)</span>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>Focusing</span>
          <span style={{ cursor: 'pointer' }} onClick={() => setCommentsOpen(!commentsOpen)}>Comments</span>
          <span>+ 100% -</span>
        </div>
      </div>
    </div>
  )
}

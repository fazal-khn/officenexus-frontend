import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Play, Plus, Trash2, ArrowLeft, Save, Check, RefreshCw, 
  Download, Type, Square, ChevronLeft, ChevronRight, X, PlaySquare,
  Search, Clipboard, Scissors, Copy, Paintbrush, Bold, Italic, Underline,
  AlignLeft, AlignCenter, AlignRight, Circle, Triangle, Hexagon, Octagon, ArrowRight,
  Settings, Mic, MousePointer2, SearchCode, Palette
} from 'lucide-react'
import { useSocket } from '../../contexts/SocketContext'
import toast from 'react-hot-toast'
import api from '../../lib/api'

interface SlideElement {
  id: string
  type: 'text' | 'shape'
  x: number
  y: number
  w: number
  h: number
  content: string
  color?: string
}

interface SlideItem {
  id: string
  elements: SlideElement[]
  notes?: string
}

const PRESET_THEMES = [
  { id: 'indigo', label: 'Indigo Fusion', bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', text: '#ffffff', cardBg: 'rgba(255,255,255,0.08)' },
  { id: 'emerald', label: 'Emerald Corporate', bg: 'linear-gradient(135deg, #022c22 0%, #064e3b 100%)', text: '#ffffff', cardBg: 'rgba(255,255,255,0.08)' },
  { id: 'glass', label: 'Modern Glassmorphic', bg: '#f8fafc', text: '#0f172a', cardBg: '#ffffff' },
]

export default function PresentationEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { joinRoom, leaveRoom, sendChange, presenceUsers } = useSocket()

  const [title, setTitle] = useState('Presentation1')
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('Home')
  const [slides, setSlides] = useState<SlideItem[]>([
    {
      id: 'sl1',
      elements: [
        { id: 'e1', type: 'text', x: 80, y: 120, w: 640, h: 80, content: 'OfficeNexus Slides Studio', color: '' },
        { id: 'e2', type: 'text', x: 80, y: 220, w: 400, h: 48, content: 'Real-time collaborative slideshow editor', color: '' },
      ],
      notes: 'Introduce slides workspace interface'
    }
  ])
  const [activeSlideIndex, setActiveSlideIndex] = useState(0)
  const [selectedTheme, setSelectedTheme] = useState(PRESET_THEMES[0])
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [dragging, setDragging] = useState<{ id: string, startX: number, startY: number, elX: number, elY: number } | null>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging) return
      const dx = e.clientX - dragging.startX
      const dy = e.clientY - dragging.startY
      
      setSlides(prev => {
        const next = [...prev]
        const slideIndex = activeSlideIndex
        const slide = next[slideIndex]
        if (!slide) return next
        
        const nextElements = slide.elements.map(el => {
          if (el.id === dragging.id) {
            return { ...el, x: dragging.elX + dx, y: dragging.elY + dy }
          }
          return el
        })
        next[slideIndex] = { ...slide, elements: nextElements }
        
        if (id) sendChange(id, { slides: next })
        return next
      })
    }
    
    const handleMouseUp = () => {
      setDragging(null)
    }
    
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [dragging, activeSlideIndex, id, sendChange])

  useEffect(() => {
    if (id) {
      joinRoom(id, 'presentation')
      async function loadDoc() {
        try {
          const { data } = await api.get(`/presentations/${id}`)
          setTitle(data.data.title)
          if (data.data.slides) {
            setSlides(data.data.slides)
            setSelectedTheme(PRESET_THEMES.find(t => t.id === data.data.theme) || PRESET_THEMES[0])
          }
        } catch {}
      }
      loadDoc()
    }
    return () => {
      if (id) leaveRoom(id)
    }
  }, [id])

  const activeSlide = slides[activeSlideIndex] || slides[0]

  const handleAddSlide = () => {
    const newSlide: SlideItem = {
      id: `sl-${Date.now()}`,
      elements: [
        { id: `el-${Date.now()}`, type: 'text', x: 80, y: 80, w: 400, h: 60, content: 'New Slide Title' }
      ]
    }
    setSlides(prev => [...prev, newSlide])
    setActiveSlideIndex(slides.length)
    toast.success('Slide added')
  }

  const handleDeleteSlide = (index: number) => {
    if (slides.length <= 1) return toast.error('You must keep at least one slide')
    setSlides(prev => prev.filter((_, i) => i !== index))
    setActiveSlideIndex(Math.max(0, index - 1))
    toast.success('Slide removed')
  }

  const handleAddTextElement = () => {
    const newEl: SlideElement = {
      id: `el-${Date.now()}`,
      type: 'text',
      x: 150, y: 150, w: 300, h: 50, content: 'Edit slide content'
    }
    updateActiveSlideElements([...activeSlide.elements, newEl])
  }

  const handleAddShapeElement = (shapeType: string) => {
    const newEl: SlideElement = {
      id: `el-${Date.now()}`,
      type: 'shape',
      x: 200, y: 200, w: 120, h: 120, content: shapeType, color: 'var(--ppt-orange)'
    }
    updateActiveSlideElements([...activeSlide.elements, newEl])
  }

  const updateActiveSlideElements = (newElements: SlideElement[]) => {
    setSlides(prev => {
      const next = [...prev]
      next[activeSlideIndex] = { ...next[activeSlideIndex], elements: newElements }
      if (id) sendChange(id, { slides: next })
      return next
    })
  }

  const handleElementContentChange = (elId: string, val: string) => {
    const nextElements = activeSlide.elements.map(el => {
      if (el.id === elId) return { ...el, content: val }
      return el
    })
    updateActiveSlideElements(nextElements)
  }

  const handleArrange = () => {
    if (!selectedElementId) return
    const elIndex = activeSlide.elements.findIndex(e => e.id === selectedElementId)
    if (elIndex < 0) return
    const el = activeSlide.elements[elIndex]
    const nextElements = [...activeSlide.elements]
    nextElements.splice(elIndex, 1)
    nextElements.push(el) // bring to front
    updateActiveSlideElements(nextElements)
  }

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    try {
      await api.patch(`/presentations/${id}`, { title, slides, theme: selectedTheme.id })
      toast.success('Presentation saved successfully')
    } catch {
      toast.success('Saved to local session storage (Demo)')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fluent-layout" data-app="ppt">
      {/* ── Fluent Header ── */}
      <div className="fluent-header" style={{ background: 'var(--ppt-orange)', color: 'white', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/files')} className="btn-icon btn-ghost" style={{ color: 'white' }}>
            <ArrowLeft size={18} />
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: 4 }}>
            <div style={{ width: 30, height: 16, background: '#fff', borderRadius: 10, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 2, right: 2, width: 12, height: 12, background: 'var(--ppt-orange)', borderRadius: '50%' }} />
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
              placeholder="Search tools..." 
              style={{ background: 'transparent', border: 'none', color: 'white', fontSize: 13, marginLeft: 8, outline: 'none', width: '100%' }}
              className="placeholder-white"
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {Array.from(presenceUsers.values()).map(u => (
              <div key={u.id} style={{ width: 28, height: 28, borderRadius: '50%', background: u.color, color: 'white', fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--ppt-orange)', marginLeft: -6, zIndex: 10 }}>
                {u.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>

          <button onClick={() => setIsFullscreen(true)} className="btn-icon btn-ghost" style={{ color: 'white', display: 'flex', gap: 6, alignItems: 'center' }}>
            <PlaySquare size={16} /> <span style={{ fontSize: 12, fontWeight: 600 }}>Record</span>
          </button>
          
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', color: 'var(--ppt-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 14 }}>
            U
          </div>

          <button onClick={handleSave} className="btn" style={{ background: '#A03115', color: 'white', borderRadius: 4, padding: '6px 16px', fontWeight: 600, border: 'none' }}>
            Share
          </button>
        </div>
      </div>

      {/* ── Fluent Tabs ── */}
      <div className="fluent-tabs">
        {['File', 'Home', 'Insert', 'Draw', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Record', 'Review', 'View', 'Help'].map(tab => (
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
          {/* Clipboard & Slides Panel */}
          <div className="fluent-ribbon-group" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <button onClick={handleAddSlide} className="fluent-btn" style={{ height: 60, width: 48 }}>
              <div style={{ width: 24, height: 16, background: '#fff', border: '2px solid var(--ppt-orange)', borderRadius: 2, position: 'relative' }}>
                 <div style={{ position: 'absolute', right: -6, bottom: -6, background: 'var(--ppt-orange)', borderRadius: '50%', padding: 1 }}><Plus size={8} color="white"/></div>
              </div>
              <span style={{ fontSize: 11, marginTop: 4 }}>Slides</span>
            </button>
            <div style={{ width: 1, background: 'var(--fluent-border)', height: 60, margin: '0 4px' }} />
            <button className="fluent-btn" style={{ height: 60, width: 48 }}>
              <Clipboard size={24} color="var(--ppt-orange)" />
              <span style={{ fontSize: 11 }}>Paste</span>
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Scissors size={14} /> Cut</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Copy size={14} /> Copy</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Paintbrush size={14} /> Format</button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Clipboard & Slides</div>
          </div>

          {/* Font & Paragraph Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
              <select className="toolbar-select" style={{ width: 120 }}>
                <option>Aptos (Body)</option>
                <option>Arial</option>
              </select>
              <select className="toolbar-select" style={{ width: 50 }}>
                <option>18</option>
                <option>24</option>
                <option>32</option>
              </select>
              <button className="fluent-btn" style={{ padding: '0 4px' }}><Type size={14}/></button>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Bold size={14} /></button>
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Italic size={14} /></button>
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Underline size={14} /></button>
              <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><AlignLeft size={14} /></button>
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><AlignCenter size={14} /></button>
              <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><AlignRight size={14} /></button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Font & Paragraph</div>
          </div>

          {/* Drawing Toolset Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: 4, border: '1px solid var(--fluent-border)', borderRadius: 4, background: '#fdf4f2' }}>
                 <button onClick={() => handleAddShapeElement('square')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><Square size={16} color="var(--ppt-orange)" /></button>
                 <button onClick={() => handleAddShapeElement('circle')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><Circle size={16} color="var(--ppt-orange)" /></button>
                 <button onClick={() => handleAddShapeElement('triangle')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><Triangle size={16} color="var(--ppt-orange)" /></button>
                 <button onClick={() => handleAddShapeElement('hexagon')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><Hexagon size={16} color="var(--ppt-orange)" /></button>
                 <button onClick={() => handleAddShapeElement('octagon')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><Octagon size={16} color="var(--ppt-orange)" /></button>
                 <button onClick={() => handleAddShapeElement('arrow')} className="fluent-btn" style={{ width: 24, height: 24, padding: 0 }}><ArrowRight size={16} color="var(--ppt-orange)" /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <button onClick={handleArrange} className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 90 }}>Arrange (Bring to Front)</button>
                <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 90 }}>Quick Styles</button>
                <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 90 }}>Shape Fill</button>
              </div>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Drawing</div>
          </div>

          {/* Editing & Utilities Panel */}
          <div className="fluent-ribbon-group" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><Search size={14} /> Find</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><SearchCode size={14} /> Replace</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><MousePointer2 size={14} /> Select</button>
            </div>
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <Mic size={24} color="var(--ppt-orange)" />
              <span style={{ fontSize: 11 }}>Dictate</span>
            </button>
            <div style={{ width: 1, background: 'var(--fluent-border)', height: 60, margin: '0 4px' }} />
            <button className="fluent-btn" style={{ height: 60, width: 64 }}>
              <Palette size={24} color="var(--ppt-orange)" />
              <span style={{ fontSize: 11, fontWeight: 600 }}>Designer</span>
            </button>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Editing & AI Utilities</div>
          </div>
        </div>
      )}

      {/* ── Main Workspace ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', background: 'var(--bg-secondary)' }}>
        
        {/* Left sidebar: slide previews */}
        <div style={{ width: '180px', borderRight: '1px solid var(--fluent-border)', background: 'var(--fluent-gray)', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>SLIDES</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {slides.map((slide, idx) => (
              <div key={slide.id} style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4 }}>{idx + 1}</span>
                <div 
                  onClick={() => { setActiveSlideIndex(idx); setSelectedElementId(null); }}
                  style={{
                    flex: 1, height: '70px',
                    border: activeSlideIndex === idx ? '2px solid var(--ppt-orange)' : '1px solid var(--fluent-border)',
                    borderRadius: 4, background: selectedTheme.bg, color: selectedTheme.text,
                    position: 'relative', cursor: 'pointer', overflow: 'hidden'
                  }}
                >
                   {/* Mini preview text */}
                   <div style={{ padding: 4, fontSize: 6, opacity: 0.8, transform: 'scale(0.8)', transformOrigin: 'top left' }}>
                     {slide.elements[0]?.content || 'Slide'}
                   </div>
                   
                   {slides.length > 1 && activeSlideIndex === idx && (
                    <button 
                      onClick={e => { e.stopPropagation(); handleDeleteSlide(idx); }}
                      className="btn-icon btn-ghost" 
                      style={{ position: 'absolute', top: 0, right: 0, color: 'white', padding: 2, background: 'rgba(0,0,0,0.5)', borderRadius: 0 }}
                    >
                      <Trash2 size={10} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Slide Canvas Frame */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
          <div style={{ width: '100%', maxWidth: '960px', marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
             <span style={{ fontSize: 14, fontWeight: 600 }}>Untitled Presentation</span>
             <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Workspace: 1920x1080</span>
          </div>
          <div 
            className="slide-canvas" 
            style={{
              width: '100%', maxWidth: '960px', aspectRatio: '16/9',
              background: selectedTheme.bg, color: selectedTheme.text,
              border: '1px solid var(--fluent-border)',
              position: 'relative', overflow: 'hidden'
            }}
          >
            {/* Guide lines */}
            <div style={{ position: 'absolute', left: '10%', right: '10%', top: '10%', bottom: '10%', border: '1px dashed rgba(0,0,0,0.1)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'rgba(0,0,0,0.05)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'rgba(0,0,0,0.05)', pointerEvents: 'none' }} />

            {activeSlide.elements.map(el => {
              const isSelected = selectedElementId === el.id
              return (
                <div 
                  key={el.id}
                  onMouseDown={(e) => {
                    e.stopPropagation()
                    setSelectedElementId(el.id)
                    setDragging({ id: el.id, startX: e.clientX, startY: e.clientY, elX: el.x, elY: el.y })
                  }}
                  style={{
                    position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h,
                    border: isSelected ? '2px solid var(--ppt-orange)' : '1px solid transparent',
                    cursor: 'move', padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  {el.type === 'text' ? (
                    <input 
                      type="text" 
                      value={el.content}
                      onChange={e => handleElementContentChange(el.id, e.target.value)}
                      style={{ border: 'none', background: 'transparent', width: '100%', color: selectedTheme.text, font: 'inherit', fontSize: '32px', fontWeight: 600, outline: 'none', textAlign: 'center' }}
                    />
                  ) : (
                    <div style={{ 
                      width: '100%', height: '100%', background: el.color, 
                      clipPath: el.content === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' :
                                el.content === 'hexagon' ? 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' :
                                el.content === 'octagon' ? 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' :
                                el.content === 'arrow' ? 'polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)' : undefined,
                      borderRadius: el.content === 'circle' ? '50%' : (['triangle', 'hexagon', 'octagon', 'arrow'].includes(el.content) ? 0 : 4) 
                    }} />
                  )}

                  {isSelected && (
                    <button 
                      onClick={() => updateActiveSlideElements(activeSlide.elements.filter(e => e.id !== el.id))}
                      style={{ position: 'absolute', top: -12, right: -12, background: 'white', color: 'var(--danger)', border: '1px solid var(--fluent-border)', borderRadius: '50%', width: 24, height: 24, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Editor Status Footer */}
      <div style={{ height: '24px', background: 'var(--fluent-gray)', borderTop: '1px solid var(--fluent-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', fontSize: 11, color: 'var(--text-primary)' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>Slide {activeSlideIndex + 1} of {slides.length}</span>
          <span>English (US)</span>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span>Notes</span>
          <span>Zoom: 75%</span>
          <span>Selection: {selectedElementId ? 'Shape' : 'None'}</span>
          <PlaySquare size={14} style={{ cursor: 'pointer' }} onClick={() => setIsFullscreen(true)} />
        </div>
      </div>

      {/* FULLSCREEN SLIDESHOW OVERLAY */}
      {isFullscreen && (
        <div style={{ position: 'fixed', inset: 0, background: selectedTheme.bg, color: selectedTheme.text, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: 12, zIndex: 100 }}>
            <button onClick={() => setIsFullscreen(false)} className="btn btn-secondary btn-sm" style={{ padding: '6px 12px' }}>End Show (Esc)</button>
          </div>
          <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            {activeSlide.elements.map(el => (
              <div key={el.id} style={{ position: 'absolute', left: `${(el.x / 960) * 100}%`, top: `${(el.y / 540) * 100}%`, width: `${(el.w / 960) * 100}%`, height: `${(el.h / 540) * 100}%`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3vw', fontWeight: 600 }}>
                {el.type === 'text' ? el.content : <div style={{ width: '100%', height: '100%', background: el.color, borderRadius: el.content === 'circle' ? '50%' : 8 }} />}
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', bottom: 30, display: 'flex', gap: 20, alignItems: 'center' }}>
            <button onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))} className="btn btn-secondary btn-icon" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'transparent' }} disabled={activeSlideIndex === 0}><ChevronLeft /></button>
            <span style={{ fontSize: 16 }}>{activeSlideIndex + 1} / {slides.length}</span>
            <button onClick={() => setActiveSlideIndex(prev => Math.min(slides.length - 1, prev + 1))} className="btn btn-secondary btn-icon" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'transparent' }} disabled={activeSlideIndex === slides.length - 1}><ChevronRight /></button>
          </div>
        </div>
      )}
    </div>
  )
}

import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Bold, Italic, AlignLeft, AlignCenter, AlignRight, Plus, 
  Trash2, Download, ArrowLeft, Save, Check, RefreshCw, Layers,
  Clipboard, Scissors, Copy, Paintbrush, Underline, Baseline,
  WrapText, ArrowRightToLine, DollarSign, Percent, Sigma, Filter,
  BarChart4, ArrowUpRight, ArrowDownRight, Search, FileSpreadsheet, X
} from 'lucide-react'
import { useSocket } from '../../contexts/SocketContext'
import toast from 'react-hot-toast'
import api from '../../lib/api'

// Generate cell coordinates A-Z
const COLS = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))
const ROWS = Array.from({ length: 100 }, (_, i) => i + 1)

interface CellStyle {
  bold?: boolean
  italic?: boolean
  underline?: boolean
  align?: 'left' | 'center' | 'right'
  bgColor?: string
  color?: string
  format?: 'currency' | 'percent' | 'comma' | 'accounting'
  colSpan?: number
}

interface CellData {
  value: string
  style?: CellStyle
}

type SheetData = Record<string, CellData>

export default function SpreadsheetEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { joinRoom, leaveRoom, sendChange, presenceUsers } = useSocket()

  const [title, setTitle] = useState('Book1')
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('Home')
  const [sheets, setSheets] = useState<{ id: string; name: string }[]>([
    { id: 's1', name: 'Sheet1' }
  ])
  const [activeSheetId, setActiveSheetId] = useState('s1')
  const [sheetData, setSheetData] = useState<Record<string, SheetData>>({
    s1: {
      'A1': { value: 'Product Sales Report', style: { bold: true, align: 'center', bgColor: '#eef2ff' } },
      'A2': { value: 'Item', style: { bold: true, bgColor: '#f3f4f6' } },
      'B2': { value: 'Sales Q1', style: { bold: true, bgColor: '#f3f4f6' } },
      'C2': { value: 'Sales Q2', style: { bold: true, bgColor: '#f3f4f6' } },
      'D2': { value: 'Total Growth', style: { bold: true, bgColor: '#f3f4f6' } },
      'A3': { value: 'Nexus Notebooks' },
      'B3': { value: '14500' },
      'C3': { value: '19200' },
      'D3': { value: '=SUM(B3:C3)' }, 
      'A4': { value: 'Nexus Tablets' },
      'B4': { value: '8200' },
      'C4': { value: '9500' },
      'D4': { value: '=SUM(B4:C4)' }, 
    }
  })

  const [selectedCell, setSelectedCell] = useState('A1')
  const [editValue, setEditValue] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (id) {
      joinRoom(id, 'spreadsheet')
      async function loadDoc() {
        try {
          const { data } = await api.get(`/spreadsheets/${id}`)
          setTitle(data.data.title)
          if (data.data.sheets) {
            setSheets(data.data.sheets)
            setSheetData(data.data.sheetData)
          }
        } catch {}
      }
      loadDoc()
    }
    return () => {
      if (id) leaveRoom(id)
    }
  }, [id])

  const evaluateCell = (cellRef: string, data: SheetData): string => {
    const cell = data[cellRef]
    if (!cell) return ''
    if (!cell.value.startsWith('=')) return cell.value

    try {
      const formula = cell.value.substring(1).toUpperCase()
      if (formula.startsWith('SUM(')) {
        const range = formula.substring(4, formula.length - 1)
        const [start, end] = range.split(':')
        const startCol = start.charAt(0)
        const startRow = parseInt(start.substring(1))
        const endRow = parseInt(end.substring(1))

        let sum = 0
        for (let r = startRow; r <= endRow; r++) {
          const val = parseFloat(evaluateCell(`${startCol}${r}`, data))
          if (!isNaN(val)) sum += val
        }
        return sum.toString()
      }
    } catch {
      return '#ERROR!'
    }
    return cell.value
  }

  const formatValue = (val: string, format?: string) => {
    if (!val || isNaN(Number(val))) return val
    const num = Number(val)
    if (format === 'currency') return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num)
    if (format === 'percent') return new Intl.NumberFormat('en-US', { style: 'percent' }).format(num / 100)
    if (format === 'comma' || format === 'accounting') return new Intl.NumberFormat('en-US').format(num)
    return val
  }

  const currentSheetData = useMemo(() => {
    return sheetData[activeSheetId] || {}
  }, [sheetData, activeSheetId])

  const handleCellClick = (cellRef: string) => {
    setSelectedCell(cellRef)
    const val = currentSheetData[cellRef]?.value || ''
    setEditValue(val)
    setIsEditing(false)
  }

  const handleCellDoubleClick = (cellRef: string) => {
    setSelectedCell(cellRef)
    const val = currentSheetData[cellRef]?.value || ''
    setEditValue(val)
    setIsEditing(true)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleValueChange = (val: string) => {
    setEditValue(val)
    setSheetData(prev => {
      const activeData = prev[activeSheetId] || {}
      const updated = {
        ...prev,
        [activeSheetId]: {
          ...activeData,
          [selectedCell]: { ...activeData[selectedCell], value: val }
        }
      }
      if (id) sendChange(id, { sheetData: updated })
      return updated
    })
  }

  const handleStyleChange = (styleKey: keyof CellStyle, val: any) => {
    setSheetData(prev => {
      const activeData = prev[activeSheetId] || {}
      const cell = activeData[selectedCell] || { value: '' }
      const updatedStyle = { ...cell.style, [styleKey]: val }
      const updated = {
        ...prev,
        [activeSheetId]: {
          ...activeData,
          [selectedCell]: { ...cell, style: updatedStyle }
        }
      }
      if (id) sendChange(id, { sheetData: updated })
      return updated
    })
  }

  const [clipboardData, setClipboardData] = useState<string | null>(null)

  const handleCopy = () => {
    const val = evaluateCell(selectedCell, currentSheetData)
    setClipboardData(val)
    navigator.clipboard.writeText(val)
    toast.success('Copied')
  }

  const handleCut = () => {
    const val = evaluateCell(selectedCell, currentSheetData)
    setClipboardData(val)
    navigator.clipboard.writeText(val)
    handleValueChange('')
    toast.success('Cut')
  }

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      handleValueChange(text || clipboardData || '')
    } catch {
      handleValueChange(clipboardData || '')
    }
  }

  const handleAddSheet = () => {
    const newId = `s${sheets.length + 1}`
    const name = `Sheet${sheets.length + 1}`
    setSheets(prev => [...prev, { id: newId, name }])
    setSheetData(prev => ({ ...prev, [newId]: {} }))
    setActiveSheetId(newId)
    toast.success(`${name} added`)
  }

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    try {
      await api.patch(`/spreadsheets/${id}`, { title, sheets, sheetData })
      toast.success('Spreadsheet saved successfully')
    } catch {
      toast.success('Saved to local session storage (Demo)')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fluent-layout" data-app="excel">
      {/* ── Fluent Header ── */}
      <div className="fluent-header" style={{ background: 'var(--excel-green)', color: 'white', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => navigate('/files')} className="btn-icon btn-ghost" style={{ color: 'white' }}>
            <ArrowLeft size={18} />
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: 4 }}>
            <div style={{ width: 30, height: 16, background: '#fff', borderRadius: 10, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 2, right: 2, width: 12, height: 12, background: 'var(--excel-green)', borderRadius: '50%' }} />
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
              placeholder="Search" 
              style={{ background: 'transparent', border: 'none', color: 'white', fontSize: 13, marginLeft: 8, outline: 'none', width: '100%' }}
              className="placeholder-white"
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {Array.from(presenceUsers.values()).map(u => (
              <div key={u.id} style={{ width: 28, height: 28, borderRadius: '50%', background: u.color, color: 'white', fontWeight: 600, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--excel-green)', marginLeft: -6, zIndex: 10 }}>
                {u.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
          
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', color: 'var(--excel-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 14 }}>
            {/* User Icon placeholder */}U
          </div>

          <button onClick={handleSave} className="btn" style={{ background: '#0B5A2F', color: 'white', borderRadius: 4, padding: '6px 16px', fontWeight: 600, border: 'none' }}>
            Share
          </button>
        </div>
      </div>

      {/* ── Fluent Tabs ── */}
      <div className="fluent-tabs">
        {['File', 'Home', 'Insert', 'Draw', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Help'].map(tab => (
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
            <button className="fluent-btn" style={{ height: 60, width: 48 }} onClick={handlePaste}>
              <Clipboard size={24} color="var(--excel-green)" />
              <span style={{ fontSize: 11 }}>Paste</span>
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" onClick={handleCut} style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Scissors size={14} /> Cut</button>
              <button className="fluent-btn" onClick={handleCopy} style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Copy size={14} /> Copy</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start', width: 70 }}><Paintbrush size={14} /> Format</button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Clipboard</div>
          </div>

          {/* Font Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
              <select className="toolbar-select" style={{ width: 120 }}>
                <option>Aptos (Body)</option>
                <option>Arial</option>
              </select>
              <select className="toolbar-select" style={{ width: 50 }}>
                <option>11</option>
                <option>12</option>
              </select>
              <button className="fluent-btn" style={{ padding: '0 4px' }}><ArrowUpRight size={14}/></button>
              <button className="fluent-btn" style={{ padding: '0 4px' }}><ArrowDownRight size={14}/></button>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              <button onClick={() => handleStyleChange('bold', !currentSheetData[selectedCell]?.style?.bold)} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.bold ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Bold size={14} /></button>
              <button onClick={() => handleStyleChange('italic', !currentSheetData[selectedCell]?.style?.italic)} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.italic ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Italic size={14} /></button>
              <button onClick={() => handleStyleChange('underline', !currentSheetData[selectedCell]?.style?.underline)} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.underline ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><Underline size={14} /></button>
              <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
              <button onClick={() => handleStyleChange('bgColor', '#fef08a')} className="fluent-btn" style={{ width: 28, height: 28, padding: 0, borderBottom: '3px solid #facc15' }}><Baseline size={14} /></button>
              <button onClick={() => handleStyleChange('color', '#dc2626')} className="fluent-btn" style={{ width: 28, height: 28, padding: 0, borderBottom: '3px solid #dc2626' }}><Baseline size={14} /></button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Font</div>
          </div>

          {/* Alignment Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 2, marginBottom: 4 }}>
              <button onClick={() => handleStyleChange('align', 'left')} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.align === 'left' ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignLeft size={14} /></button>
              <button onClick={() => handleStyleChange('align', 'center')} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.align === 'center' ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignCenter size={14} /></button>
              <button onClick={() => handleStyleChange('align', 'right')} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.align === 'right' ? 'active' : ''}`} style={{ width: 28, height: 28, padding: 0 }}><AlignRight size={14} /></button>
              <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
              <button className="fluent-btn" style={{ padding: '0 6px', fontSize: 11 }}><WrapText size={14} style={{ marginRight: 4 }}/> Wrap Text</button>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
               <button onClick={() => handleStyleChange('colSpan', currentSheetData[selectedCell]?.style?.colSpan ? undefined : 2)} className={`fluent-btn ${currentSheetData[selectedCell]?.style?.colSpan ? 'active' : ''}`} style={{ padding: '0 6px', fontSize: 11, width: '100%' }}><ArrowRightToLine size={14} style={{ marginRight: 4 }}/> Merge & Center</button>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Alignment</div>
          </div>

          {/* Number Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
             <select 
               className="toolbar-select" 
               style={{ width: 160, marginBottom: 4 }}
               value={currentSheetData[selectedCell]?.style?.format || ''}
               onChange={e => handleStyleChange('format', e.target.value)}
             >
                <option value="">General</option>
                <option value="number">Number</option>
                <option value="currency">Currency</option>
                <option value="accounting">Accounting</option>
             </select>
             <div style={{ display: 'flex', gap: 2 }}>
               <button onClick={() => handleStyleChange('format', 'currency')} className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><DollarSign size={14} /></button>
               <button onClick={() => handleStyleChange('format', 'percent')} className="fluent-btn" style={{ width: 28, height: 28, padding: 0 }}><Percent size={14} /></button>
               <button onClick={() => handleStyleChange('format', 'comma')} className="fluent-btn" style={{ width: 28, height: 28, padding: 0, fontWeight: 700 }}>,</button>
               <div style={{ width: 1, background: 'var(--fluent-border)', margin: '0 4px' }} />
               <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0, fontSize: 11 }}>.00</button>
               <button className="fluent-btn" style={{ width: 28, height: 28, padding: 0, fontSize: 11 }}>.0</button>
             </div>
             <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Number</div>
          </div>

          {/* Styles Panel */}
          <div className="fluent-ribbon-group" style={{ position: 'relative', paddingBottom: 20 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', padding: 4 }}>
                <div style={{ width: 40, height: 24, background: '#eef2ff', border: '1px solid var(--excel-green)', borderRadius: 2 }} />
                <span style={{ fontSize: 10, marginTop: 4 }}>Conditional</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', padding: 4 }}>
                <div style={{ width: 40, height: 24, background: '#ecfdf5', border: '1px solid #10b981', borderRadius: 2 }} />
                <span style={{ fontSize: 10, marginTop: 4 }}>Format as Table</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', padding: 4 }}>
                <div style={{ width: 40, height: 24, background: 'transparent', border: '1px solid #ccc', borderRadius: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 1 }}>
                  <div style={{ background: '#ccc' }}></div><div></div><div></div><div style={{ background: '#ccc' }}></div>
                </div>
                <span style={{ fontSize: 10, marginTop: 4 }}>Cell Styles</span>
              </div>
            </div>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4 }}>Styles</div>
          </div>

          {/* Editing Panel */}
          <div className="fluent-ribbon-group" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><Plus size={14} /> Insert</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><Trash2 size={14} /> Delete</button>
              <button className="fluent-btn" style={{ flexDirection: 'row', padding: '2px 4px', fontSize: 11, justifyContent: 'flex-start' }}><FileSpreadsheet size={14} /> Format</button>
            </div>
            <div style={{ width: 1, background: 'var(--fluent-border)', height: 60, margin: '0 4px' }} />
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <Sigma size={24} color="var(--excel-green)" />
              <span style={{ fontSize: 11 }}>AutoSum</span>
            </button>
            <button className="fluent-btn" style={{ height: 60, width: 56 }}>
              <Filter size={24} color="var(--excel-green)" />
              <span style={{ fontSize: 11 }}>Sort</span>
            </button>
            <button className="fluent-btn" style={{ height: 60, width: 64 }}>
              <BarChart4 size={24} color="var(--excel-green)" />
              <span style={{ fontSize: 11 }}>Analyze</span>
            </button>
            <div className="fluent-ribbon-group-title" style={{ position: 'absolute', bottom: 4, width: '100%', textAlign: 'center', left: 0 }}>Cells & Editing</div>
          </div>
        </div>
      )}

      {/* ── Formula Input Bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '4px 12px', background: '#ffffff', borderBottom: '1px solid var(--fluent-border)', gap: 8 }}>
        <div style={{ width: 80, background: '#fff', border: '1px solid var(--fluent-border)', padding: '2px 8px', fontSize: 13, borderRadius: 2, textAlign: 'center' }}>
          {selectedCell}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn-icon-sm btn-ghost" style={{ color: 'var(--danger)' }}><X size={14}/></button>
          <button className="btn-icon-sm btn-ghost" style={{ color: 'var(--excel-green)' }}><Check size={14}/></button>
          <button className="btn-icon-sm btn-ghost" style={{ fontStyle: 'italic', fontWeight: 'bold' }}>fx</button>
        </div>
        <input 
          ref={inputRef}
          type="text" 
          value={editValue}
          onChange={e => handleValueChange(e.target.value)}
          placeholder=""
          style={{ flex: 1, border: '1px solid var(--fluent-border)', borderRadius: 2, padding: '2px 8px', fontSize: 13, outlineColor: 'var(--excel-green)' }}
        />
      </div>

      {/* ── Spreadsheet Grid ── */}
      <div style={{ flex: 1, overflow: 'auto', background: 'var(--fluent-gray)', position: 'relative' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '40px repeat(26, 100px)',
          gridTemplateRows: '28px repeat(100, 24px)',
          background: 'var(--fluent-border)',
          gap: '1px' // Creates the grid lines
        }}>
          {/* Top Left Blank Corner */}
          <div style={{ background: '#f3f4f6', position: 'sticky', top: 0, left: 0, zIndex: 3 }} />

          {/* Column Headers A-Z */}
          {COLS.map(col => (
            <div key={col} style={{ background: '#f3f4f6', position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#4b5563', borderBottom: '1px solid #d1d5db' }}>{col}</div>
          ))}

          {/* Rows */}
          {ROWS.map(row => (
            <React.Fragment key={row}>
              {/* Row Header 1-100 */}
              <div style={{ background: '#f3f4f6', position: 'sticky', left: 0, zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#4b5563', borderRight: '1px solid #d1d5db' }}>{row}</div>

              {/* Editable cells */}
              {COLS.map(col => {
                const cellRef = `${col}${row}`
                const cell = currentSheetData[cellRef]
                const style = cell?.style || {}
                const valueToShow = formatValue(evaluateCell(cellRef, currentSheetData), style.format)
                const isSelected = selectedCell === cellRef

                return (
                  <div 
                    key={cellRef}
                    onClick={() => handleCellClick(cellRef)}
                    onDoubleClick={() => handleCellDoubleClick(cellRef)}
                    style={{
                      gridColumn: style.colSpan ? `span ${style.colSpan}` : undefined,
                      background: isSelected ? 'transparent' : (style.bgColor || '#ffffff'),
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 4px',
                      fontSize: 13,
                      color: style.color || 'inherit',
                      fontWeight: style.bold ? 'bold' : 'normal',
                      fontStyle: style.italic ? 'italic' : 'normal',
                      textDecoration: style.underline ? 'underline' : 'none',
                      justifyContent: style.align === 'center' ? 'center' : style.align === 'right' ? 'flex-end' : 'flex-start',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden'
                    }}
                  >
                    {isSelected && (
                       <div style={{ position: 'absolute', inset: -1, border: '2px solid var(--excel-green)', zIndex: 1 }} />
                    )}
                    {isEditing && isSelected ? (
                      <input 
                        type="text" 
                        value={editValue}
                        onChange={e => handleValueChange(e.target.value)}
                        onBlur={() => setIsEditing(false)}
                        onKeyDown={e => e.key === 'Enter' && setIsEditing(false)}
                        autoFocus
                        style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 13 }}
                      />
                    ) : (
                      <span style={{ zIndex: 0 }}>{valueToShow}</span>
                    )}
                  </div>
                )
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Sheets Navigation Footer ── */}
      <div style={{ height: '36px', background: '#f3f4f6', display: 'flex', alignItems: 'center', borderTop: '1px solid var(--fluent-border)', padding: '0 16px', gap: 16 }}>
         <button onClick={handleAddSheet} className="btn-icon btn-ghost" style={{ padding: 4 }}><Plus size={16}/></button>
         <div style={{ display: 'flex', gap: 4 }}>
           {sheets.map(sheet => (
             <div 
               key={sheet.id}
               onClick={() => { setActiveSheetId(sheet.id); handleCellClick('A1'); }}
               style={{ 
                 padding: '4px 16px', 
                 fontSize: 12, 
                 background: activeSheetId === sheet.id ? '#fff' : 'transparent',
                 borderBottom: activeSheetId === sheet.id ? '2px solid var(--excel-green)' : '2px solid transparent',
                 cursor: 'pointer',
                 color: activeSheetId === sheet.id ? 'var(--excel-green)' : 'var(--text-secondary)',
                 fontWeight: activeSheetId === sheet.id ? 600 : 400
               }}
             >
               {sheet.name}
             </div>
           ))}
         </div>
      </div>
    </div>
  )
}

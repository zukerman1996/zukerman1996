import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toPng } from 'html-to-image'
import { useEditor } from '../contexts/EditorContext'
import { templates } from '../data/templates'
import Toolbar from '../components/editor/Toolbar'
import SettingsPanel from '../components/editor/SettingsPanel'
import Canvas from '../components/editor/Canvas'
import SlotPanel from '../components/editor/SlotPanel'
import SlotEditModal from '../components/editor/SlotEditModal'

export default function EditorPage() {
  const { templateId } = useParams<{ templateId: string }>()
  const { state, dispatch } = useEditor()
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLDivElement>(null)
  const [editingSlotId, setEditingSlotId] = useState<number | null>(null)
  const [exporting, setExporting] = useState(false)

  // If no template loaded yet, init from URL param
  if (!state.template) {
    const found = templates.find(t => t.id === templateId)
    if (found) {
      dispatch({ type: 'INIT_TEMPLATE', template: found })
    } else {
      return (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center">
            <p className="text-lg font-medium text-white mb-2">Template not found</p>
            <button
              onClick={() => navigate('/templates')}
              className="text-sm text-purple-400 hover:text-purple-300"
            >
              ← Back to templates
            </button>
          </div>
        </div>
      )
    }
  }

  async function handleExport() {
    const el = canvasRef.current
    if (!el) return
    setExporting(true)
    try {
      const dataUrl = await toPng(el, { pixelRatio: 3, cacheBust: true })
      const a = document.createElement('a')
      a.download = `${state.template?.name ?? 'magnet-sheet'}.png`
      a.href = dataUrl
      a.click()
    } catch (err) {
      console.error('Export failed', err)
      alert('Export failed. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  function handleEditSlot(slotId: number) {
    const slot = state.slots.find(s => s.id === slotId)
    if (slot?.photoUrl) {
      setEditingSlotId(slotId)
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#111]">
      {/* Toolbar */}
      <Toolbar canvasRef={canvasRef} onExport={handleExport} />

      {/* Main 3-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        <SettingsPanel />

        {/* Canvas area */}
        <div className="flex-1 overflow-auto relative">
          {exporting && (
            <div className="absolute inset-0 z-40 bg-black/60 flex items-center justify-center">
              <div className="text-white text-sm font-medium animate-pulse">Exporting…</div>
            </div>
          )}
          <Canvas ref={canvasRef} onEditSlot={handleEditSlot} />
        </div>

        <SlotPanel onEditSlot={handleEditSlot} />
      </div>

      {/* Slot edit modal */}
      {editingSlotId !== null && (
        <SlotEditModal
          slotId={editingSlotId}
          onClose={() => setEditingSlotId(null)}
        />
      )}
    </div>
  )
}

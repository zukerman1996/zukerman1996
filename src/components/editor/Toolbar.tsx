import { Undo2, LayoutGrid, Trash2, Share2, Maximize2, Download } from 'lucide-react'
import { useEditor } from '../../contexts/EditorContext'

interface Props {
  canvasRef: React.RefObject<HTMLDivElement | null>
  onExport: () => void
}

export default function Toolbar({ onExport }: Props) {
  const { state, dispatch } = useEditor()
  const { template, slots } = state

  const filled = slots.filter(s => s.photoUrl).length
  const total = slots.length

  function handleClearAll() {
    if (confirm('Clear all photos?')) {
      dispatch({ type: 'CLEAR_ALL_PHOTOS' })
    }
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-[#2a2a2a] bg-[#1a1a1a]">
      {/* Left: template info */}
      <div>
        <span className="text-sm font-semibold text-white">{template?.name}</span>
        <span className="text-xs text-gray-500 ml-2">
          {template?.cols}×{template?.rows} • {template?.dpi} DPI
        </span>
      </div>

      {/* Center: icon toolbar */}
      <div className="flex items-center gap-1">
        <ToolBtn title="Undo" onClick={() => dispatch({ type: 'UNDO' })}>
          <Undo2 size={15} />
        </ToolBtn>
        <ToolBtn title="Grid view">
          <LayoutGrid size={15} />
        </ToolBtn>
        <ToolBtn title="Clear all photos" onClick={handleClearAll}>
          <Trash2 size={15} />
        </ToolBtn>
        <ToolBtn title="Share">
          <Share2 size={15} />
        </ToolBtn>
        <ToolBtn title="Fullscreen">
          <Maximize2 size={15} />
        </ToolBtn>

        {/* Progress pill */}
        <div className="ml-3 text-xs text-gray-400 bg-[#2a2a2a] px-2 py-1 rounded-full">
          {filled}/{total} filled
        </div>
      </div>

      {/* Right: Export */}
      <button
        onClick={onExport}
        className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition-colors"
      >
        <Download size={14} />
        Export
      </button>
    </div>
  )
}

function ToolBtn({
  children,
  title,
  onClick,
}: {
  children: React.ReactNode
  title: string
  onClick?: () => void
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-[#2a2a2a] transition-colors"
    >
      {children}
    </button>
  )
}

import { useRef } from 'react'
import { Upload, X } from 'lucide-react'
import { useEditor } from '../../contexts/EditorContext'

interface Props {
  onEditSlot: (slotId: number) => void
}

export default function SlotPanel({ onEditSlot }: Props) {
  const { state, dispatch } = useEditor()
  const { slots, template } = state
  const dropRef = useRef<HTMLDivElement>(null)

  function handleDropZone(e: React.DragEvent) {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    if (!files.length) return
    const readers = files.map(
      f =>
        new Promise<string>(resolve => {
          const reader = new FileReader()
          reader.onload = ev => resolve(ev.target?.result as string)
          reader.readAsDataURL(f)
        })
    )
    Promise.all(readers).then(photos => {
      dispatch({ type: 'ADD_PHOTOS', photos })
      dispatch({ type: 'FILL_ALL_SLOTS' })
    })
  }

  return (
    <aside className="w-52 flex-shrink-0 bg-[#1a1a1a] border-l border-[#2a2a2a] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#2a2a2a] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 grid grid-cols-2 gap-0.5 opacity-60">
            {[0,1,2,3].map(i => <div key={i} className="bg-white rounded-sm" />)}
          </div>
          <span className="text-sm font-semibold text-white">Sheet 1</span>
        </div>
        <span className="text-xs text-gray-500">
          {slots.filter(s => s.photoUrl).length}/{slots.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={dropRef}
        onDrop={handleDropZone}
        onDragOver={e => e.preventDefault()}
        className="mx-3 mt-3 mb-2 border-2 border-dashed border-[#333] rounded-lg p-3 text-center cursor-pointer hover:border-purple-500 transition-colors"
      >
        <Upload size={16} className="mx-auto text-gray-500 mb-1" />
        <p className="text-xs text-gray-500 leading-tight">
          Drop images or folders<br />or tap to browse
        </p>
      </div>

      {/* Slot list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
        {slots.map(slot => (
          <SlotRow
            key={slot.id}
            slot={slot}
            shape={template?.shape ?? 'rect'}
            onEdit={() => onEditSlot(slot.id)}
            onRemove={() => dispatch({ type: 'REMOVE_SLOT_PHOTO', slotId: slot.id })}
          />
        ))}
      </div>
    </aside>
  )
}

function SlotRow({
  slot,
  shape,
  onEdit,
  onRemove,
}: {
  slot: ReturnType<typeof useEditor>['state']['slots'][number]
  shape: 'rect' | 'round'
  onEdit: () => void
  onRemove: () => void
}) {
  return (
    <div
      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#222] cursor-pointer group transition-colors"
      onClick={onEdit}
    >
      {/* Number */}
      <span
        className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded text-xs font-bold text-white"
        style={{ background: slot.photoUrl ? '#7c3aed' : '#2a2a2a' }}
      >
        {slot.id}
      </span>

      {/* Thumbnail */}
      <div
        className="w-10 h-10 flex-shrink-0 overflow-hidden bg-[#2a2a2a] flex items-center justify-center"
        style={{ borderRadius: shape === 'round' ? '50%' : 4 }}
      >
        {slot.photoUrl ? (
          <img src={slot.photoUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-[10px] text-gray-600">Empty</span>
        )}
      </div>

      {/* Label */}
      <span className="flex-1 text-xs text-gray-400 truncate">
        {slot.photoUrl ? 'Photo added' : 'Empty slot'}
      </span>

      {/* Remove */}
      {slot.photoUrl && (
        <button
          title="Remove photo"
          onClick={e => { e.stopPropagation(); onRemove() }}
          className="opacity-0 group-hover:opacity-100 w-5 h-5 flex items-center justify-center rounded text-gray-500 hover:text-red-400 transition-all"
        >
          <X size={12} />
        </button>
      )}
    </div>
  )
}

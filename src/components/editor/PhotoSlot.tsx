import { useRef, useState, useCallback } from 'react'
import { ImagePlus, Pencil, X, Copy } from 'lucide-react'
import { Slot } from '../../types'
import { useEditor } from '../../contexts/EditorContext'

interface Props {
  slot: Slot
  borderColor: string
  shape: 'rect' | 'round'
  onEdit: (slotId: number) => void
}

export default function PhotoSlot({ slot, borderColor, shape, onEdit }: Props) {
  const { dispatch } = useEditor()
  const fileRef = useRef<HTMLInputElement>(null)
  const [hovered, setHovered] = useState(false)

  const borderRadius = shape === 'round' ? '50%' : 6

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      dispatch({ type: 'SET_SLOT_PHOTO', slotId: slot.id, photoUrl: ev.target?.result as string })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file?.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = ev => {
          dispatch({ type: 'SET_SLOT_PHOTO', slotId: slot.id, photoUrl: ev.target?.result as string })
        }
        reader.readAsDataURL(file)
      }
    },
    [slot.id, dispatch]
  )

  return (
    <div
      className="relative overflow-hidden cursor-pointer select-none"
      style={{
        background: borderColor,
        borderRadius,
        aspectRatio: '1',
        width: '100%',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
      onClick={() => !slot.photoUrl && fileRef.current?.click()}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {slot.photoUrl ? (
        <>
          {/* Photo */}
          <div className="absolute inset-0 overflow-hidden" style={{ borderRadius }}>
            <img
              src={slot.photoUrl}
              alt=""
              draggable={false}
              style={{
                position: 'absolute',
                width: `${slot.zoom * 100}%`,
                height: `${slot.zoom * 100}%`,
                maxWidth: 'none',
                maxHeight: 'none',
                objectFit: 'cover',
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${slot.offsetX}px), calc(-50% + ${slot.offsetY}px)) rotate(${slot.rotation}deg)`,
                filter: `brightness(${slot.brightness}%) contrast(${slot.contrast}%)`,
              }}
            />
          </div>

          {/* Text overlay */}
          {slot.text && (
            <div
              className="absolute left-0 right-0 text-center px-1 pointer-events-none"
              style={{
                ...(slot.textPosition === 'top'
                  ? { top: 4 }
                  : slot.textPosition === 'bottom'
                  ? { bottom: 4 }
                  : { top: '50%', transform: 'translateY(-50%)' }),
                color: slot.textColor,
                fontSize: slot.textSize,
                fontWeight: 700,
                textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {slot.text}
            </div>
          )}

          {/* Hover controls */}
          {hovered && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-2" style={{ borderRadius }}>
              <ActionBtn title="Edit photo" onClick={() => onEdit(slot.id)}>
                <Pencil size={12} />
              </ActionBtn>
              <ActionBtn
                title="Duplicate to all"
                onClick={() => dispatch({ type: 'FILL_ALL_WITH_SAME', photoUrl: slot.photoUrl! })}
              >
                <Copy size={12} />
              </ActionBtn>
              <ActionBtn
                title="Remove photo"
                onClick={() => dispatch({ type: 'REMOVE_SLOT_PHOTO', slotId: slot.id })}
              >
                <X size={12} />
              </ActionBtn>
            </div>
          )}
        </>
      ) : (
        /* Empty slot */
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 hover:text-gray-300 transition-colors"
          style={{ borderRadius }}
        >
          <ImagePlus size={18} className="mb-1 opacity-50" />
          <span className="text-[10px] opacity-50">{slot.id}</span>
        </div>
      )}
    </div>
  )
}

function ActionBtn({
  children,
  title,
  onClick,
}: {
  children: React.ReactNode
  title: string
  onClick: () => void
}) {
  return (
    <button
      title={title}
      onClick={e => {
        e.stopPropagation()
        onClick()
      }}
      className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition-colors backdrop-blur-sm"
    >
      {children}
    </button>
  )
}

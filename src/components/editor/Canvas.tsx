import { forwardRef } from 'react'
import { useEditor } from '../../contexts/EditorContext'
import PhotoSlot from './PhotoSlot'

interface Props {
  onEditSlot: (slotId: number) => void
}

const Canvas = forwardRef<HTMLDivElement, Props>(function Canvas({ onEditSlot }, ref) {
  const { state } = useEditor()
  const { template, slots, settings } = state

  if (!template) return null

  const gapSize = settings.cutGuide === 'none' ? 0 : 2
  const containerBg = settings.cutGuide === 'none' ? '#fff' : settings.lineColor

  // Outer border style
  const outerBorder =
    settings.outerTrimLine && settings.cutGuide !== 'none'
      ? `2px solid ${settings.lineColor}`
      : settings.cutGuide === 'cutter'
      ? '2px dashed ' + settings.lineColor
      : 'none'

  return (
    <div className="flex-1 overflow-auto flex items-center justify-center bg-[#111] p-8">
      {/* Sheet */}
      <div
        ref={ref}
        id="snap-canvas"
        style={{
          width: 'min(100%, 560px)',
          aspectRatio: '8.5 / 11',
          background: containerBg,
          border: outerBorder,
          borderRadius: 4,
          boxShadow: '0 4px 40px rgba(0,0,0,0.7)',
          display: 'grid',
          gridTemplateColumns: `repeat(${template.cols}, 1fr)`,
          gridTemplateRows: `repeat(${template.rows}, 1fr)`,
          gap: gapSize,
          padding: gapSize,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {slots.map(slot => (
          <PhotoSlot
            key={slot.id}
            slot={slot}
            borderColor={settings.borderColor}
            shape={template.shape}
            onEdit={onEditSlot}
          />
        ))}

        {/* Cutter crop marks overlay */}
        {settings.cutGuide === 'cutter' && (
          <CropMarks cols={template.cols} rows={template.rows} color={settings.lineColor} />
        )}
      </div>
    </div>
  )
})

export default Canvas

// Simple crop mark crosses at each corner of every cell
function CropMarks({
  cols,
  rows,
  color,
}: {
  cols: number
  rows: number
  color: string
}) {
  const marks: { x: number; y: number }[] = []
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      marks.push({ x: (c / cols) * 100, y: (r / rows) * 100 })
    }
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 10 }}
    >
      {marks.map((m, i) => (
        <g key={i}>
          <line
            x1={`${m.x}%`} y1={`calc(${m.y}% - 6px)`}
            x2={`${m.x}%`} y2={`calc(${m.y}% + 6px)`}
            stroke={color} strokeWidth="1"
          />
          <line
            x1={`calc(${m.x}% - 6px)`} y1={`${m.y}%`}
            x2={`calc(${m.x}% + 6px)`} y2={`${m.y}%`}
            stroke={color} strokeWidth="1"
          />
        </g>
      ))}
    </svg>
  )
}

import { useState, useRef, useCallback, useEffect } from 'react'
import { X, RotateCcw, RotateCw, ZoomIn, ZoomOut, Copy, Check } from 'lucide-react'
import { Slot } from '../../types'
import { useEditor } from '../../contexts/EditorContext'

interface Props {
  slotId: number
  onClose: () => void
}

export default function SlotEditModal({ slotId, onClose }: Props) {
  const { state, dispatch } = useEditor()
  const slot = state.slots.find(s => s.id === slotId)!

  const [local, setLocal] = useState<Slot>({ ...slot })
  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0 })
  const offsetStart = useRef({ x: 0, y: 0 })
  const [saved, setSaved] = useState(false)

  // Sync if slot changes externally
  useEffect(() => {
    setLocal({ ...slot })
  }, [slotId])

  function handleSave() {
    dispatch({ type: 'UPDATE_SLOT', slotId, changes: { ...local } })
    setSaved(true)
    setTimeout(() => { setSaved(false); onClose() }, 600)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDragging.current = true
    dragStart.current = { x: e.clientX, y: e.clientY }
    offsetStart.current = { x: local.offsetX, y: local.offsetY }
  }, [local.offsetX, local.offsetY])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return
    const dx = e.clientX - dragStart.current.x
    const dy = e.clientY - dragStart.current.y
    setLocal(prev => ({
      ...prev,
      offsetX: offsetStart.current.x + dx,
      offsetY: offsetStart.current.y + dy,
    }))
  }, [])

  const handleMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  function rotate(deg: number) {
    setLocal(prev => ({ ...prev, rotation: ((prev.rotation + deg) % 360 + 360) % 360 }))
  }

  const TEXT_POSITIONS: Slot['textPosition'][] = ['top', 'center', 'bottom']

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#1a1a1a] border border-[#333] rounded-2xl w-[720px] max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2a2a]">
          <div>
            <h2 className="font-semibold text-white">Edit Photo — Slot {slotId}</h2>
            <p className="text-xs text-gray-500 mt-0.5">Drag to reposition • Scroll to zoom</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#2a2a2a] hover:bg-[#333] flex items-center justify-center text-gray-400 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="flex gap-5 p-5">
          {/* Photo preview */}
          <div className="flex-shrink-0">
            <div
              className="relative overflow-hidden rounded-xl bg-[#111] cursor-grab active:cursor-grabbing"
              style={{ width: 300, height: 300 }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={e => {
                e.preventDefault()
                setLocal(prev => ({ ...prev, zoom: Math.max(1, Math.min(4, prev.zoom - e.deltaY * 0.002)) }))
              }}
            >
              {local.photoUrl && (
                <img
                  src={local.photoUrl}
                  alt=""
                  draggable={false}
                  style={{
                    position: 'absolute',
                    width: `${local.zoom * 100}%`,
                    height: `${local.zoom * 100}%`,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    objectFit: 'cover',
                    left: '50%',
                    top: '50%',
                    transform: `translate(calc(-50% + ${local.offsetX}px), calc(-50% + ${local.offsetY}px)) rotate(${local.rotation}deg)`,
                    filter: `brightness(${local.brightness}%) contrast(${local.contrast}%)`,
                    userSelect: 'none',
                  }}
                />
              )}
              {/* Text preview */}
              {local.text && (
                <div
                  className="absolute left-0 right-0 text-center px-2 pointer-events-none"
                  style={{
                    ...(local.textPosition === 'top'
                      ? { top: 8 }
                      : local.textPosition === 'bottom'
                      ? { bottom: 8 }
                      : { top: '50%', transform: 'translateY(-50%)' }),
                    color: local.textColor,
                    fontSize: local.textSize,
                    fontWeight: 700,
                    textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                  }}
                >
                  {local.text}
                </div>
              )}
              <div className="absolute bottom-2 right-2 text-xs text-white/40 pointer-events-none">drag to pan</div>
            </div>

            {/* Rotate & Reset */}
            <div className="flex items-center justify-center gap-2 mt-3">
              <CtrlBtn title="Rotate left" onClick={() => rotate(-90)}><RotateCcw size={14} /></CtrlBtn>
              <CtrlBtn title="Rotate right" onClick={() => rotate(90)}><RotateCw size={14} /></CtrlBtn>
              <CtrlBtn title="Zoom out" onClick={() => setLocal(p => ({ ...p, zoom: Math.max(1, p.zoom - 0.2) }))}><ZoomOut size={14} /></CtrlBtn>
              <CtrlBtn title="Zoom in" onClick={() => setLocal(p => ({ ...p, zoom: Math.min(4, p.zoom + 0.2) }))}><ZoomIn size={14} /></CtrlBtn>
              <CtrlBtn
                title="Reset position"
                onClick={() => setLocal(p => ({ ...p, offsetX: 0, offsetY: 0, zoom: 1, rotation: 0 }))}
              >
                <RotateCcw size={14} />
              </CtrlBtn>
            </div>
          </div>

          {/* Controls */}
          <div className="flex-1 space-y-4 min-w-0">
            {/* Zoom slider */}
            <SliderRow
              label={`Zoom — ${Math.round(local.zoom * 100)}%`}
              min={100} max={400} step={5}
              value={local.zoom * 100}
              onChange={v => setLocal(p => ({ ...p, zoom: v / 100 }))}
            />

            {/* Brightness */}
            <SliderRow
              label={`Brightness — ${local.brightness}%`}
              min={50} max={150} step={1}
              value={local.brightness}
              onChange={v => setLocal(p => ({ ...p, brightness: v }))}
            />

            {/* Contrast */}
            <SliderRow
              label={`Contrast — ${local.contrast}%`}
              min={50} max={150} step={1}
              value={local.contrast}
              onChange={v => setLocal(p => ({ ...p, contrast: v }))}
            />

            {/* Divider */}
            <div className="border-t border-[#2a2a2a]" />

            {/* Text overlay */}
            <div>
              <label className="text-xs font-semibold text-gray-500 tracking-widest block mb-1.5">TEXT OVERLAY</label>
              <input
                type="text"
                placeholder="Add text (name, date, quote…)"
                value={local.text}
                onChange={e => setLocal(p => ({ ...p, text: e.target.value }))}
                className="w-full bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500"
              />
              <div className="flex gap-2 mt-2">
                {/* Text color */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-gray-500">Color</label>
                  <input
                    type="color"
                    value={local.textColor}
                    onChange={e => setLocal(p => ({ ...p, textColor: e.target.value }))}
                    className="w-7 h-7 rounded cursor-pointer border border-[#3a3a3a] bg-transparent"
                  />
                </div>
                {/* Font size */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-gray-500">Size</label>
                  <input
                    type="number"
                    value={local.textSize}
                    min={8} max={72}
                    onChange={e => setLocal(p => ({ ...p, textSize: Number(e.target.value) }))}
                    className="w-14 bg-[#2a2a2a] border border-[#3a3a3a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                {/* Position */}
                <div className="flex gap-1">
                  {TEXT_POSITIONS.map(pos => (
                    <button
                      key={pos}
                      onClick={() => setLocal(p => ({ ...p, textPosition: pos }))}
                      className={`px-2 py-1 rounded text-xs capitalize transition-colors ${
                        local.textPosition === pos
                          ? 'bg-purple-600 text-white'
                          : 'bg-[#2a2a2a] text-gray-400 hover:text-white'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Apply to all */}
            <button
              onClick={() => {
                dispatch({ type: 'FILL_ALL_WITH_SAME', photoUrl: local.photoUrl! })
                onClose()
              }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#2a2a2a] hover:bg-[#333] text-gray-300 text-sm transition-colors border border-[#3a3a3a]"
            >
              <Copy size={14} />
              Apply photo to all slots
            </button>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-lg bg-[#2a2a2a] hover:bg-[#333] text-gray-300 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors ${
                  saved ? 'bg-emerald-600' : 'bg-purple-600 hover:bg-purple-500'
                }`}
              >
                {saved ? <><Check size={14} /> Saved!</> : 'Apply Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SliderRow({
  label, min, max, step, value, onChange,
}: {
  label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs text-gray-400">{label}</label>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full accent-purple-600 cursor-pointer"
      />
    </div>
  )
}

function CtrlBtn({ children, title, onClick }: { children: React.ReactNode; title: string; onClick: () => void }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="w-8 h-8 rounded-lg bg-[#2a2a2a] hover:bg-[#333] flex items-center justify-center text-gray-400 hover:text-white transition-colors"
    >
      {children}
    </button>
  )
}

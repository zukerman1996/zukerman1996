import { useRef } from 'react'
import { Upload, FolderOpen, Wand2 } from 'lucide-react'
import { useEditor } from '../../contexts/EditorContext'
import { CutGuide, DPI, PrintSize } from '../../types'

const LINE_COLORS = ['#ffffff', '#333333', '#888888', '#ef4444']
const BORDER_COLORS = [
  '#ffffff', '#111111', '#3b82f6', '#ef4444',
  '#22c55e', '#6b7280', '#f59e0b', '#a855f7', '#ec4899',
]

export default function SettingsPanel() {
  const { state, dispatch } = useEditor()
  const { settings, uploadedPhotos, slots } = state
  const fileRef = useRef<HTMLInputElement>(null)
  const folderRef = useRef<HTMLInputElement>(null)

  function readFiles(files: FileList) {
    const readers: Promise<string>[] = Array.from(files)
      .filter(f => f.type.startsWith('image/'))
      .map(
        f =>
          new Promise(resolve => {
            const reader = new FileReader()
            reader.onload = e => resolve(e.target?.result as string)
            reader.readAsDataURL(f)
          })
      )
    Promise.all(readers).then(photos => {
      dispatch({ type: 'ADD_PHOTOS', photos })
    })
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) readFiles(e.target.files)
  }

  const emptyCount = slots.filter(s => !s.photoUrl).length
  const canFill = uploadedPhotos.length > 0 && emptyCount > 0

  return (
    <aside className="w-60 flex-shrink-0 bg-[#1a1a1a] border-r border-[#2a2a2a] overflow-y-auto flex flex-col">
      <div className="px-4 py-3 border-b border-[#2a2a2a] flex items-center gap-2">
        <div className="w-4 h-4 grid grid-cols-2 gap-0.5 opacity-60">
          {[0,1,2,3].map(i => <div key={i} className="bg-white rounded-sm" />)}
        </div>
        <span className="text-sm font-semibold text-white">Settings</span>
      </div>

      <div className="p-4 space-y-5 flex-1">
        {/* Print Size */}
        <Section label="PRINT SIZE">
          <select
            value={settings.printSize}
            onChange={e => dispatch({ type: 'UPDATE_SETTINGS', changes: { printSize: e.target.value as PrintSize } })}
            className="w-full bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
          >
            <option value="letter">US Letter (8.5 × 11 in)</option>
            <option value="a4">A4 (210 × 297 mm)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Sheet: {settings.printSize === 'letter' ? '2550 × 3300 px' : '2480 × 3508 px'}
          </p>
        </Section>

        {/* Resolution */}
        <Section label="RESOLUTION (DPI)">
          <select
            value={settings.dpi}
            onChange={e => dispatch({ type: 'UPDATE_SETTINGS', changes: { dpi: Number(e.target.value) as DPI } })}
            className="w-full bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
          >
            <option value={300}>300 DPI (Print Quality)</option>
            <option value={150}>150 DPI (Draft)</option>
            <option value={72}>72 DPI (Screen)</option>
          </select>
        </Section>

        {/* Cut Guides */}
        <Section label="CUT GUIDES">
          <p className="text-xs text-gray-500 mb-2">Cutting Line Type</p>
          {(['scissors', 'cutter', 'none'] as CutGuide[]).map(val => (
            <label
              key={val}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg cursor-pointer mb-1.5 border transition-colors ${
                settings.cutGuide === val
                  ? 'border-purple-600 bg-purple-600/10'
                  : 'border-transparent hover:bg-[#2a2a2a]'
              }`}
            >
              <input
                type="radio"
                name="cutGuide"
                value={val}
                checked={settings.cutGuide === val}
                onChange={() => dispatch({ type: 'UPDATE_SETTINGS', changes: { cutGuide: val } })}
                className="mt-0.5 accent-purple-600"
              />
              <div>
                <div className="text-sm text-white font-medium capitalize">
                  {val === 'scissors' ? 'For Scissors' : val === 'cutter' ? 'For Cutter' : 'No Line'}
                </div>
                <div className="text-xs text-gray-500">
                  {val === 'scissors'
                    ? 'Full lines between tiles'
                    : val === 'cutter'
                    ? 'Crop marks outside artwork'
                    : 'Artwork only'}
                </div>
              </div>
            </label>
          ))}
        </Section>

        {/* Line Color */}
        <Section label="LINE COLOR">
          <div className="flex gap-2 flex-wrap">
            {LINE_COLORS.map(c => (
              <button
                key={c}
                onClick={() => dispatch({ type: 'UPDATE_SETTINGS', changes: { lineColor: c } })}
                className={`w-7 h-7 rounded-full border-2 transition-all ${
                  settings.lineColor === c ? 'border-purple-500 scale-110' : 'border-transparent'
                }`}
                style={{ background: c, outline: c === '#ffffff' ? '1px solid #444' : undefined }}
              />
            ))}
          </div>
        </Section>

        {/* Outer Trim Line */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-white">Outer Trim Line</span>
          <button
            onClick={() => dispatch({ type: 'UPDATE_SETTINGS', changes: { outerTrimLine: !settings.outerTrimLine } })}
            className={`w-10 h-5 rounded-full transition-colors relative ${
              settings.outerTrimLine ? 'bg-purple-600' : 'bg-[#3a3a3a]'
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                settings.outerTrimLine ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Border Color */}
        <Section label="BORDER COLOR">
          <div className="flex gap-1.5 flex-wrap">
            {BORDER_COLORS.map(c => (
              <button
                key={c}
                onClick={() => dispatch({ type: 'UPDATE_SETTINGS', changes: { borderColor: c } })}
                className={`w-7 h-7 rounded-full border-2 transition-all ${
                  settings.borderColor === c ? 'border-purple-500 scale-110' : 'border-transparent'
                }`}
                style={{
                  background: c,
                  outline: c === '#ffffff' ? '1px solid #444' : undefined,
                }}
              />
            ))}
          </div>
        </Section>

        {/* Upload */}
        <div className="space-y-2">
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
          <input ref={folderRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />

          <button
            onClick={() => fileRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold transition-colors"
          >
            <Upload size={15} />
            Upload Photos
          </button>
          <button
            onClick={() => folderRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#2a2a2a] hover:bg-[#333] text-gray-300 text-sm font-medium transition-colors border border-[#3a3a3a]"
          >
            <FolderOpen size={15} />
            Upload Folder
          </button>

          {canFill && (
            <button
              onClick={() => dispatch({ type: 'FILL_ALL_SLOTS' })}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              <Wand2 size={15} />
              Fill All ({uploadedPhotos.length} photos)
            </button>
          )}
        </div>

        {/* Uploaded photos queue */}
        {uploadedPhotos.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 mb-2">{uploadedPhotos.length} photo{uploadedPhotos.length !== 1 ? 's' : ''} ready to fill</p>
            <div className="flex gap-1 flex-wrap max-h-24 overflow-y-auto">
              {uploadedPhotos.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt=""
                  className="w-10 h-10 object-cover rounded border border-[#333]"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 tracking-widest mb-2">{label}</p>
      {children}
    </div>
  )
}

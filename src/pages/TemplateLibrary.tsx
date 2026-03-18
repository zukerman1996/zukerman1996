import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Heart } from 'lucide-react'
import { templates, categoryMeta } from '../data/templates'
import { Template } from '../types'
import { useEditor } from '../contexts/EditorContext'

export default function TemplateLibrary() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const { dispatch } = useEditor()
  const navigate = useNavigate()

  const filtered = useMemo(() => {
    return templates.filter(t => {
      const matchCat = activeCategory === 'all' || t.category === activeCategory
      const matchQ = !query || t.name.toLowerCase().includes(query.toLowerCase())
      return matchCat && matchQ
    })
  }, [activeCategory, query])

  function handleUseTemplate(template: Template) {
    dispatch({ type: 'INIT_TEMPLATE', template })
    navigate(`/editor/${template.id}`)
  }

  function toggleFav(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    setFavorites(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="h-full overflow-y-auto bg-[#111] px-8 py-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Template Library</h1>
          <p className="text-gray-400 text-sm mt-1">Choose a template to start designing your custom magnet</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg bg-[#1e1e1e] border border-[#333] text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 w-52"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {categoryMeta.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              activeCategory === cat.id
                ? 'bg-purple-600 border-purple-600 text-white'
                : 'bg-transparent border-[#333] text-gray-400 hover:text-white hover:border-[#555]'
            }`}
          >
            {cat.emoji && <span className="text-xs">{cat.emoji}</span>}
            {cat.label}
          </button>
        ))}
      </div>

      {/* Count */}
      <p className="text-gray-500 text-sm mb-4">{filtered.length} templates found</p>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map(template => (
          <TemplateCard
            key={template.id}
            template={template}
            isFav={favorites.has(template.id)}
            onFav={e => toggleFav(template.id, e)}
            onUse={() => handleUseTemplate(template)}
          />
        ))}
      </div>
    </div>
  )
}

// ── Template Card ──────────────────────────────────────────────────────────

interface CardProps {
  template: Template
  isFav: boolean
  onFav: (e: React.MouseEvent) => void
  onUse: () => void
}

function TemplateCard({ template, isFav, onFav, onUse }: CardProps) {
  const count = template.cols * template.rows

  return (
    <div className="rounded-xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#444] transition-all group">
      {/* Preview */}
      <div className="relative cursor-pointer" onClick={onUse}>
        <div
          className="w-full"
          style={{ background: template.gradient, aspectRatio: '0.77' }}
        >
          {/* Mini grid preview */}
          <div
            className="absolute inset-3"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${template.cols}, 1fr)`,
              gridTemplateRows: `repeat(${template.rows}, 1fr)`,
              gap: 4,
            }}
          >
            {Array.from({ length: count }).map((_, i) => (
              <div
                key={i}
                className="rounded"
                style={{
                  background: 'rgba(255,255,255,0.20)',
                  borderRadius: template.shape === 'round' ? '50%' : 6,
                }}
              />
            ))}
          </div>

          {/* Count badge */}
          <div className="absolute bottom-0 left-0 right-0 text-center pb-2 text-xs text-white/80 font-medium">
            {count} image{count !== 1 ? 's' : ''} per sheet
          </div>
        </div>

        {/* Fav button */}
        <button
          onClick={onFav}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 transition-colors"
        >
          <Heart
            size={14}
            className={isFav ? 'fill-red-400 text-red-400' : 'text-white/80'}
          />
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="font-semibold text-sm text-white leading-tight">{template.name}</div>
        <div className="text-xs text-gray-500 mt-0.5">{template.size}</div>
        <button
          onClick={onUse}
          className="mt-3 w-full py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors"
        >
          Use Template
        </button>
      </div>
    </div>
  )
}

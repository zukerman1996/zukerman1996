import { NavLink, useNavigate } from 'react-router-dom'
import {
  Plus,
  LayoutGrid,
  FolderOpen,
  Upload,
  Heart,
  User,
  ExternalLink,
  Sun,
  LogOut,
  Magnet,
} from 'lucide-react'

const navItems = [
  { to: '/projects', icon: FolderOpen, label: 'My Projects' },
  { to: '/uploads', icon: Upload, label: 'Uploads' },
  { to: '/favorites', icon: Heart, label: 'Favorites' },
  { to: '/account', icon: User, label: 'Account' },
  { to: '/community', icon: ExternalLink, label: 'Community', external: true },
]

export default function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside className="w-52 flex-shrink-0 bg-[#1a1a1a] flex flex-col h-full border-r border-[#2a2a2a]">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-[#2a2a2a]">
        <Magnet size={20} className="text-orange-400" />
        <span className="font-bold text-white text-base tracking-tight">SnapStudio</span>
      </div>

      {/* Create button */}
      <div className="px-3 pt-3 pb-1">
        <button
          onClick={() => navigate('/templates')}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-white font-semibold text-sm transition-colors"
        >
          <Plus size={16} />
          Create
        </button>
      </div>

      {/* Templates */}
      <div className="px-3 pb-1">
        <NavLink
          to="/templates"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-[#2a2a2a] text-white' : 'text-gray-400 hover:text-white hover:bg-[#222]'
            }`
          }
        >
          <LayoutGrid size={16} />
          Templates
        </NavLink>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-[#2a2a2a] text-white' : 'text-gray-400 hover:text-white hover:bg-[#222]'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 space-y-0.5 border-t border-[#2a2a2a] pt-3">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-[#222] transition-colors">
          <Sun size={16} />
          Light Mode
        </button>
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-[#222] transition-colors">
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

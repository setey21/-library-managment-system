import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Library,
  RotateCcw,
  Search,
  Settings,
  Tags,
  TimerReset,
  Users,
  ClipboardCheck,
  X,
} from 'lucide-react'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/books/discover', label: 'Discover', icon: Search },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/borrowing', label: 'Borrowing', icon: ClipboardCheck },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/reservations', label: 'Reservations', icon: Library },
  { to: '/overdue', label: 'Overdue', icon: TimerReset },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  return (
    <aside
      className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
      aria-label="Primary navigation"
    >
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">
          <Library size={21} />
        </span>
        <span className="brand-copy">
          <strong>Erkab</strong>
          <small>Library</small>
        </span>
        <button className="sidebar-close" type="button" onClick={onClose} aria-label="Close navigation">
          <X size={20} />
        </button>
      </div>
      <nav className="sidebar-nav">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="system-status">
          <span className="status-dot" />
          <span>Local system active</span>
        </div>
      </div>
    </aside>
  )
}

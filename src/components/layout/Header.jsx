import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu, Search, UserRound } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import useLibrary from '../../hooks/useLibrary'

const routeLabels = {
  dashboard: 'Dashboard',
  books: 'Books',
  discover: 'Book Discovery',
  categories: 'Categories',
  members: 'Members',
  borrowing: 'Borrowing',
  returns: 'Returns',
  reservations: 'Reservations',
  overdue: 'Overdue',
  reports: 'Reports',
  settings: 'Settings',
}

export default function Header({ onToggleSidebar }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const profileRef = useRef(null)
  const notificationRef = useRef(null)
  const { state } = useLibrary()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const segments = location.pathname.split('/').filter(Boolean)
  const currentLabel = routeLabels[segments.at(-1)] || 'Library'

  useEffect(() => {
    const closeMenus = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false)
      if (!notificationRef.current?.contains(event.target)) setNotificationsOpen(false)
    }
    document.addEventListener('mousedown', closeMenus)
    return () => document.removeEventListener('mousedown', closeMenus)
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    if (!searchQuery.trim()) return
    navigate('/books')
    setSearchOpen(false)
  }

  const searchResults = searchQuery.trim()
    ? [
        ...state.books.filter((item) => `${item.title} ${item.author} ${item.isbn}`.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map((item) => ({ id: item.id, label: item.title, detail: 'Book', route: '/books' })),
        ...state.members.filter((item) => `${item.fullName} ${item.studentId} ${item.email}`.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map((item) => ({ id: item.id, label: item.fullName, detail: 'Member', route: '/members' })),
        ...state.borrowings.filter((item) => item.id.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3).map((item) => ({ id: item.id, label: item.id, detail: 'Transaction', route: '/borrowing' })),
      ].slice(0, 6)
    : []
  const overdueCount = state.borrowings.filter((item) => item.status === 'Borrowed' && new Date(`${item.dueDate}T23:59:59`) < new Date()).length

  return (
    <header className="top-header">
      <div className="header-left">
        <button className="icon-button menu-button" type="button" onClick={onToggleSidebar} aria-label="Toggle navigation">
          <Menu size={21} />
        </button>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={() => navigate('/dashboard')}>Erkab Library</button>
          {segments.length > 0 && (
            <>
              <span>/</span>
              <strong>{currentLabel}</strong>
            </>
          )}
        </nav>
      </div>

      <div className="header-actions">
        <form className="global-search" onSubmit={submitSearch} role="search">
          <Search size={18} aria-hidden="true" />
          <input aria-label="Global search" placeholder="Search library..." value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setSearchOpen(true) }} onFocus={() => setSearchOpen(true)} />
          <kbd>/</kbd>
          {searchOpen && searchQuery.trim() && (
            <div className="header-popover global-search-results">
              {searchResults.length ? searchResults.map((item) => (
                <button type="button" key={`${item.detail}-${item.id}`} onClick={() => { navigate(item.route); setSearchOpen(false); setSearchQuery('') }}>
                  <strong>{item.label}</strong><small>{item.detail}</small>
                </button>
              )) : <p className="popover-empty">No matching records.</p>}
            </div>
          )}
        </form>

        <div className="header-menu" ref={notificationRef}>
          <button
            className="icon-button notification-button"
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
          >
            <Bell size={20} />
            <span className="notification-dot" />
          </button>
          {notificationsOpen && (
            <div className="header-popover notification-popover">
              <div className="popover-heading">
                <strong>Notifications</strong>
                  <span>{overdueCount} new</span>
              </div>
              <p className="popover-empty">{overdueCount ? `${overdueCount} overdue transaction${overdueCount === 1 ? '' : 's'} need attention.` : "You're all caught up."}</p>
            </div>
          )}
        </div>

        <div className="header-menu" ref={profileRef}>
          <button
            className="profile-button"
            type="button"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((open) => !open)}
          >
            <span className="avatar"><UserRound size={17} /></span>
            <span className="profile-copy">
              <strong>Administrator</strong>
              <small>Library Admin</small>
            </span>
            <ChevronDown size={15} />
          </button>
          {profileOpen && (
            <div className="header-popover profile-popover">
              <button type="button" onClick={() => navigate('/settings')}>Account settings</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

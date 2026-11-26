import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

export default function Reservations() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [memberId, setMemberId] = useState('')
  const [bookId, setBookId] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => state.reservations.filter((item) => {
    const member = state.members.find((entry) => entry.id === item.memberId)
    const book = state.books.find((entry) => entry.id === item.bookId)
    return `${item.id} ${member?.fullName || ''} ${book?.title || ''} ${item.status}`.toLowerCase().includes(query.toLowerCase())
  }), [state, query])

  const createReservation = (event) => {
    event.preventDefault()
    if (!memberId || !bookId) { setError('Select a member and a book.'); return }
    const member = state.members.find((item) => item.id === memberId)
    const book = state.books.find((item) => item.id === bookId)
    if (member.status !== 'Active') { setError('Only active members can reserve books.'); return }
    if (state.reservations.some((item) => item.memberId === memberId && item.bookId === bookId && item.status === 'Pending')) { setError('This member already has an active reservation for this book.'); return }
    dispatch({ type: 'SET_DOMAIN', domain: 'reservations', value: [...state.reservations, { id: `RSV-${Date.now().toString().slice(-8)}`, memberId, bookId, status: 'Pending', createdAt: new Date().toISOString() }] })
    dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: 'Reservation', description: `${member.fullName} reserved ${book.title}`, timestamp: new Date().toISOString() } })
    setOpen(false); setMemberId(''); setBookId('')
  }

  const updateStatus = (item, status) => {
    dispatch({ type: 'SET_DOMAIN', domain: 'reservations', value: state.reservations.map((entry) => entry.id === item.id ? { ...entry, status } : entry) })
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Circulation</p><h1>Reservations</h1><p>Manage queues for unavailable books.</p></div><button className="primary-button" type="button" onClick={() => { setError(''); setOpen(true) }}><Plus size={17} />New reservation</button></header>
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reservations..." /></label></div>
      <section className="data-panel">{filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Reservation</th><th>Member</th><th>Book</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((item) => { const member = state.members.find((entry) => entry.id === item.memberId); const book = state.books.find((entry) => entry.id === item.bookId); return <tr key={item.id}><td><strong>{item.id}</strong></td><td>{member?.fullName || 'Unknown'}</td><td>{book?.title || 'Unknown'}</td><td><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span></td><td>{item.status === 'Pending' ? <div className="table-actions"><button className="secondary-button" type="button" onClick={() => updateStatus(item, 'Fulfilled')}>Fulfill</button><button className="danger-button" type="button" onClick={() => updateStatus(item, 'Cancelled')}>Cancel</button></div> : '—'}</td></tr> })}</tbody></table></div> : <div className="empty-table">No reservations found.</div>}</section>
      {open && <div className="modal-backdrop"><form className="modal" onSubmit={createReservation}><header className="modal-header"><h2>New reservation</h2><button className="icon-action" type="button" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="modal-body">{error && <p className="form-error">{error}</p>}<div className="form-grid"><div className="field"><label>Member</label><select value={memberId} onChange={(event) => setMemberId(event.target.value)}><option value="">Select member</option>{state.members.filter((item) => item.status === 'Active').map((item) => <option key={item.id} value={item.id}>{item.fullName}</option>)}</select></div><div className="field"><label>Book</label><select value={bookId} onChange={(event) => setBookId(event.target.value)}><option value="">Select book</option>{state.books.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></div></div></div><footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">Create reservation</button></footer></form></div>}
    </div>
  )
}

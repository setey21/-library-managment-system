import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

export default function Borrowing() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [memberId, setMemberId] = useState('')
  const [bookId, setBookId] = useState('')
  const [error, setError] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const dueDefault = new Date(Date.now() + (state.settings.borrowingDuration || 14) * 86400000).toISOString().slice(0, 10)
  const [borrowDate, setBorrowDate] = useState(today)
  const [dueDate, setDueDate] = useState(dueDefault)

  const filtered = useMemo(() => state.borrowings.filter((item) => {
    const member = state.members.find((entry) => entry.id === item.memberId)
    const book = state.books.find((entry) => entry.id === item.bookId)
    return `${item.id} ${member?.fullName || ''} ${book?.title || ''} ${item.status}`.toLowerCase().includes(query.toLowerCase())
  }), [state, query])

  const submit = (event) => {
    event.preventDefault()
    const member = state.members.find((item) => item.id === memberId)
    const book = state.books.find((item) => item.id === bookId)
    if (!member || member.status !== 'Active') { setError('Select an active member.'); return }
    if (!book || book.availableCopies < 1) { setError('This book has no available copies.'); return }
    if (new Date(dueDate) <= new Date(borrowDate)) { setError('Due date must be after the borrowing date.'); return }
    const activeCount = state.borrowings.filter((item) => item.memberId === memberId && item.status === 'Borrowed').length
    if (activeCount >= (state.settings.borrowingLimit || 5)) { setError(`This member reached the borrowing limit.`); return }
    const transaction = { id: `TRX-${Date.now().toString().slice(-8)}`, memberId, bookId, borrowDate, dueDate, status: 'Borrowed', createdAt: new Date().toISOString() }
    dispatch({ type: 'SET_DOMAIN', domain: 'borrowings', value: [...state.borrowings, transaction] })
    dispatch({ type: 'SET_DOMAIN', domain: 'books', value: state.books.map((item) => item.id === bookId ? { ...item, availableCopies: item.availableCopies - 1 } : item) })
    dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: 'Borrowing', description: `${member.fullName} borrowed ${book.title}`, timestamp: new Date().toISOString() } })
    setOpen(false); setMemberId(''); setBookId('')
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Circulation</p><h1>Borrowing</h1><p>Create and review active borrowing transactions.</p></div><button className="primary-button" type="button" onClick={() => { setError(''); setOpen(true) }}><Plus size={17} />New borrowing</button></header>
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions, members, or books..." /></label></div>
      <section className="data-panel">{filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Transaction</th><th>Member</th><th>Book</th><th>Borrow date</th><th>Due date</th><th>Status</th></tr></thead><tbody>{filtered.map((item) => { const member = state.members.find((entry) => entry.id === item.memberId); const book = state.books.find((entry) => entry.id === item.bookId); return <tr key={item.id}><td><strong>{item.id}</strong></td><td>{member?.fullName || 'Unknown'}</td><td>{book?.title || 'Unknown'}</td><td>{item.borrowDate}</td><td>{item.dueDate}</td><td><span className={`status-pill ${item.status === 'Returned' ? '' : 'borrowed'}`}>{item.status}</span></td></tr> })}</tbody></table></div> : <div className="empty-table">No borrowing transactions found.</div>}</section>
      {open && <div className="modal-backdrop"><form className="modal" onSubmit={submit}><header className="modal-header"><h2>New borrowing</h2><button className="icon-action" type="button" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="modal-body">{error && <p className="form-error">{error}</p>}<div className="form-grid"><div className="field"><label>Member</label><select value={memberId} onChange={(event) => setMemberId(event.target.value)}><option value="">Select member</option>{state.members.map((item) => <option value={item.id} key={item.id}>{item.fullName} — {item.status}</option>)}</select></div><div className="field"><label>Book</label><select value={bookId} onChange={(event) => setBookId(event.target.value)}><option value="">Select available book</option>{state.books.filter((item) => item.availableCopies > 0).map((item) => <option value={item.id} key={item.id}>{item.title} ({item.availableCopies} available)</option>)}</select></div><div className="field"><label>Borrow date</label><input type="date" value={borrowDate} onChange={(event) => setBorrowDate(event.target.value)} /></div><div className="field"><label>Due date</label><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></div></div></div><footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">Confirm borrowing</button></footer></form></div>}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

export default function Returns() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const active = useMemo(() => state.borrowings.filter((item) => item.status === 'Borrowed'), [state.borrowings])
  const filtered = active.filter((item) => {
    const member = state.members.find((entry) => entry.id === item.memberId)
    const book = state.books.find((entry) => entry.id === item.bookId)
    return `${item.id} ${member?.fullName || ''} ${book?.title || ''}`.toLowerCase().includes(query.toLowerCase())
  })

  const processReturn = (item) => {
    if (state.returns.some((entry) => entry.borrowingId === item.id)) { window.alert('This transaction has already been returned.'); return }
    if (!window.confirm(`Process return for ${item.id}?`)) return
    const member = state.members.find((entry) => entry.id === item.memberId)
    const book = state.books.find((entry) => entry.id === item.bookId)
    const returnDate = new Date().toISOString().slice(0, 10)
    const overdueDays = Math.max(0, Math.ceil((new Date(`${returnDate}T23:59:59`) - new Date(`${item.dueDate}T23:59:59`)) / 86400000))
    dispatch({ type: 'SET_DOMAIN', domain: 'borrowings', value: state.borrowings.map((entry) => entry.id === item.id ? { ...entry, status: 'Returned', returnDate } : entry) })
    dispatch({ type: 'SET_DOMAIN', domain: 'returns', value: [...state.returns, { id: `RET-${Date.now()}`, borrowingId: item.id, memberId: item.memberId, bookId: item.bookId, returnDate, overdueDays, fine: overdueDays * (state.settings.overdueCharge || 5) }] })
    dispatch({ type: 'SET_DOMAIN', domain: 'books', value: state.books.map((entry) => entry.id === item.bookId ? { ...entry, availableCopies: Math.min(entry.totalCopies, entry.availableCopies + 1) } : entry) })
    dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: 'Return', description: `${book?.title || 'A book'} was returned by ${member?.fullName || 'a member'}`, timestamp: new Date().toISOString() } })
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Circulation</p><h1>Returns</h1><p>Process active loans and calculate overdue charges.</p></div></header>
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search active loans..." /></label></div>
      <section className="data-panel">{filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Transaction</th><th>Member</th><th>Book</th><th>Due date</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map((item) => { const member = state.members.find((entry) => entry.id === item.memberId); const book = state.books.find((entry) => entry.id === item.bookId); const overdue = new Date(`${item.dueDate}T23:59:59`) < new Date(); return <tr key={item.id}><td><strong>{item.id}</strong></td><td>{member?.fullName || 'Unknown'}</td><td>{book?.title || 'Unknown'}</td><td>{item.dueDate}</td><td><span className={`status-pill ${overdue ? 'overdue' : 'borrowed'}`}>{overdue ? 'Overdue' : 'On loan'}</span></td><td><button className="secondary-button" type="button" onClick={() => processReturn(item)}><RotateCcw size={15} />Process return</button></td></tr> })}</tbody></table></div> : <div className="empty-table">No active loans are waiting to be returned.</div>}</section>
    </div>
  )
}

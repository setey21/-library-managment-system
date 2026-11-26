import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

export default function Overdue() {
  const { state } = useLibrary()
  const [query, setQuery] = useState('')
  const overdue = useMemo(() => state.borrowings.filter((item) => item.status === 'Borrowed' && new Date(`${item.dueDate}T23:59:59`) < new Date()), [state.borrowings])
  const filtered = overdue.filter((item) => {
    const member = state.members.find((entry) => entry.id === item.memberId)
    const book = state.books.find((entry) => entry.id === item.bookId)
    return `${item.id} ${member?.fullName || ''} ${book?.title || ''}`.toLowerCase().includes(query.toLowerCase())
  })
  const charge = state.settings.overdueCharge || 5
  const totalCharge = filtered.reduce((sum, item) => sum + Math.ceil((Date.now() - new Date(`${item.dueDate}T23:59:59`)) / 86400000) * charge, 0)

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Circulation</p><h1>Overdue</h1><p>Identify late loans and calculate illustrative charges.</p></div></header>
      <div className="summary-grid"><div className="summary-card"><span>Overdue transactions</span><strong>{overdue.length}</strong></div><div className="summary-card"><span>Illustrative charge</span><strong>{state.settings.currency || 'ETB'} {totalCharge}</strong></div></div>
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search overdue items..." /></label></div>
      <section className="data-panel">{filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Transaction</th><th>Member</th><th>Book</th><th>Due date</th><th>Days overdue</th><th>Charge</th></tr></thead><tbody>{filtered.map((item) => { const member = state.members.find((entry) => entry.id === item.memberId); const book = state.books.find((entry) => entry.id === item.bookId); const days = Math.max(0, Math.ceil((Date.now() - new Date(`${item.dueDate}T23:59:59`)) / 86400000)); return <tr key={item.id}><td><strong>{item.id}</strong></td><td>{member?.fullName || 'Unknown'}</td><td>{book?.title || 'Unknown'}</td><td>{item.dueDate}</td><td>{days}</td><td>{state.settings.currency || 'ETB'} {days * charge}</td></tr> })}</tbody></table></div> : <div className="empty-table">No overdue transactions.</div>}</section>
    </div>
  )
}

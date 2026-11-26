import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import { downloadCsv } from '../utils/exportHelpers'
import './module.css'

export default function Reports() {
  const { state } = useLibrary()
  const [report, setReport] = useState('inventory')

  const reportRows = useMemo(() => {
    if (report === 'members') return state.members.map((item) => ({ ID: item.id, Name: item.fullName, StudentID: item.studentId, Department: item.department, Status: item.status }))
    if (report === 'borrowing') return state.borrowings.map((item) => ({ ID: item.id, Member: state.members.find((entry) => entry.id === item.memberId)?.fullName || '', Book: state.books.find((entry) => entry.id === item.bookId)?.title || '', DueDate: item.dueDate, Status: item.status }))
    if (report === 'reservations') return state.reservations.map((item) => ({ ID: item.id, Member: state.members.find((entry) => entry.id === item.memberId)?.fullName || '', Book: state.books.find((entry) => entry.id === item.bookId)?.title || '', Status: item.status }))
    if (report === 'overdue') return state.borrowings.filter((item) => item.status === 'Borrowed' && new Date(`${item.dueDate}T23:59:59`) < new Date()).map((item) => ({ ID: item.id, Member: state.members.find((entry) => entry.id === item.memberId)?.fullName || '', Book: state.books.find((entry) => entry.id === item.bookId)?.title || '', DueDate: item.dueDate }))
    return state.books.map((item) => ({ ID: item.id, Title: item.title, Author: item.author, ISBN: item.isbn, Category: item.category, TotalCopies: item.totalCopies, AvailableCopies: item.availableCopies }))
  }, [report, state])

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Analytics</p><h1>Reports</h1><p>Generate inventory, member, circulation, and overdue summaries.</p></div><div className="toolbar-actions"><button className="secondary-button" type="button" onClick={() => window.print()}><Printer size={16} />Print</button><button className="primary-button" type="button" onClick={() => downloadCsv(`erkab-${report}-report.csv`, reportRows)}><Download size={16} />Export CSV</button></div></header>
      <div className="summary-grid"><div className="summary-card"><span>Report records</span><strong>{reportRows.length}</strong></div><div className="summary-card"><span>Books</span><strong>{state.books.length}</strong></div><div className="summary-card"><span>Members</span><strong>{state.members.length}</strong></div><div className="summary-card"><span>Transactions</span><strong>{state.borrowings.length}</strong></div></div>
      <div className="toolbar"><select className="filter-select" value={report} onChange={(event) => setReport(event.target.value)}><option value="inventory">Inventory report</option><option value="members">Member report</option><option value="borrowing">Borrowing report</option><option value="reservations">Reservation report</option><option value="overdue">Overdue report</option></select></div>
      <section className="data-panel">{reportRows.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr>{Object.keys(reportRows[0]).map((key) => <th key={key}>{key}</th>)}</tr></thead><tbody>{reportRows.map((row, index) => <tr key={index}>{Object.values(row).map((value, valueIndex) => <td key={valueIndex}>{value || '—'}</td>)}</tr>)}</tbody></table></div> : <div className="empty-table">No records are available for this report.</div>}</section>
    </div>
  )
}

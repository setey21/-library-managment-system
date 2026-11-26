import { useMemo, useState } from 'react'
import { Edit3, Plus, Search, ToggleLeft, ToggleRight, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

const emptyMember = { fullName: '', studentId: '', department: '', email: '', phone: '', status: 'Active' }

export default function Members() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyMember)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const filtered = useMemo(() => state.members.filter((item) =>
    (!status || item.status === status) &&
    `${item.fullName} ${item.studentId} ${item.department} ${item.email}`.toLowerCase().includes(query.toLowerCase()),
  ), [state.members, query, status])

  const openCreate = () => { setForm(emptyMember); setEditingId(null); setError(''); setOpen(true) }
  const openEdit = (item) => { setForm({ ...item }); setEditingId(item.id); setError(''); setOpen(true) }

  const save = (event) => {
    event.preventDefault()
    if (!form.fullName.trim() || !form.studentId.trim() || !form.email.trim()) { setError('Name, student ID, and email are required.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Enter a valid email address.'); return }
    if (state.members.some((item) => item.id !== editingId && (item.studentId === form.studentId || item.email.toLowerCase() === form.email.toLowerCase()))) { setError('Student ID or email is already registered.'); return }
    if (editingId) {
      dispatch({ type: 'SET_DOMAIN', domain: 'members', value: state.members.map((item) => item.id === editingId ? { ...item, ...form } : item) })
    } else {
      dispatch({ type: 'SET_DOMAIN', domain: 'members', value: [...state.members, { ...form, id: `MEM-${Date.now()}`, registrationDate: new Date().toISOString().slice(0, 10) }] })
    }
    setOpen(false)
  }

  const toggleStatus = (item) => {
    dispatch({ type: 'SET_DOMAIN', domain: 'members', value: state.members.map((entry) => entry.id === item.id ? { ...entry, status: entry.status === 'Active' ? 'Inactive' : 'Active' } : entry) })
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Community</p><h1>Members</h1><p>Register and manage library members.</p></div><button className="primary-button" type="button" onClick={openCreate}><Plus size={17} />Register member</button></header>
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, or department..." /></label><select className="filter-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select></div>
      <section className="data-panel">{filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Member</th><th>Student ID</th><th>Department</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{item.fullName}</strong><br /><small>{item.id}</small></td><td>{item.studentId}</td><td>{item.department || '—'}</td><td>{item.email}</td><td><span className={`status-pill ${item.status === 'Inactive' ? 'inactive' : ''}`}>{item.status}</span></td><td><div className="table-actions"><button className="icon-action" type="button" aria-label={`Edit ${item.fullName}`} onClick={() => openEdit(item)}><Edit3 size={16} /></button><button className="icon-action" type="button" aria-label={`Toggle ${item.fullName}`} onClick={() => toggleStatus(item)}>{item.status === 'Active' ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}</button></div></td></tr>)}</tbody></table></div> : <div className="empty-table">No members match the current filters.</div>}</section>
      {open && <div className="modal-backdrop"><form className="modal" onSubmit={save}><header className="modal-header"><h2>{editingId ? 'Edit member' : 'Register member'}</h2><button className="icon-action" type="button" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="modal-body">{error && <p className="form-error">{error}</p>}<div className="form-grid">{[['fullName','Full name'],['studentId','Student ID'],['department','Department'],['email','Email'],['phone','Phone']].map(([name,label]) => <div className="field" key={name}><label>{label}</label><input type={name === 'email' ? 'email' : 'text'} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} /></div>)}</div></div><footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">Save member</button></footer></form></div>}
    </div>
  )
}

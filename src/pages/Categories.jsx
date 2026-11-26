import { useMemo, useState } from 'react'
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

export default function Categories() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)

  const filtered = useMemo(
    () => state.categories.filter((item) => item.name.toLowerCase().includes(query.toLowerCase())),
    [state.categories, query],
  )
  const openCreate = () => { setForm({ name: '', description: '' }); setEditingId(null); setError(''); setOpen(true) }
  const openEdit = (item) => { setForm({ name: item.name, description: item.description }); setEditingId(item.id); setError(''); setOpen(true) }

  const save = (event) => {
    event.preventDefault()
    if (!form.name.trim()) { setError('Category name is required.'); return }
    if (state.categories.some((item) => item.id !== editingId && item.name.toLowerCase() === form.name.trim().toLowerCase())) { setError('This category already exists.'); return }
    if (editingId) {
      dispatch({ type: 'SET_DOMAIN', domain: 'categories', value: state.categories.map((item) => item.id === editingId ? { ...item, ...form } : item) })
    } else {
      dispatch({ type: 'SET_DOMAIN', domain: 'categories', value: [...state.categories, { id: `CAT-${Date.now()}`, ...form }] })
    }
    setOpen(false)
  }

  const remove = (item) => {
    const linkedBooks = state.books.filter((book) => book.category === item.name)
    if (linkedBooks.length) {
      setNotice(`"${item.name}" is assigned to ${linkedBooks.length} ${linkedBooks.length === 1 ? 'book' : 'books'}. Reassign those books before deleting this category.`)
      return
    }
    setNotice('')
    setPendingDelete(item)
  }

  const confirmDelete = () => {
    dispatch({ type: 'SET_DOMAIN', domain: 'categories', value: state.categories.filter((entry) => entry.id !== pendingDelete.id) })
    setNotice(`"${pendingDelete.name}" was deleted.`)
    setPendingDelete(null)
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Organization</p><h1>Categories</h1><p>Organize books by subject or collection.</p></div><button className="primary-button" type="button" onClick={openCreate}><Plus size={17} />Add category</button></header>
      {notice && <div className="inline-notice" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><X size={16} /></button></div>}
      <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories..." /></label></div>
      <section className="data-panel">
        {filtered.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Category</th><th>Description</th><th>Books</th><th>Actions</th></tr></thead><tbody>{filtered.map((item) => (
          <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.description || '—'}</td><td>{state.books.filter((book) => book.category === item.name).length}</td><td><div className="table-actions"><button className="icon-action" type="button" aria-label={`Edit ${item.name}`} onClick={() => openEdit(item)}><Edit3 size={16} /></button><button className="icon-action" type="button" aria-label={`Delete ${item.name}`} onClick={() => remove(item)}><Trash2 size={16} /></button></div></td></tr>
        ))}</tbody></table></div> : <div className="empty-table">No categories found.</div>}
      </section>
      {open && <div className="modal-backdrop"><form className="modal" onSubmit={save}><header className="modal-header"><h2>{editingId ? 'Edit category' : 'Add category'}</h2><button className="icon-action" type="button" onClick={() => setOpen(false)}><X size={17} /></button></header><div className="modal-body">{error && <p className="form-error">{error}</p>}<div className="form-grid"><div className="field full"><label>Category name</label><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div><div className="field full"><label>Description</label><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div></div></div><footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" type="submit">Save category</button></footer></form></div>}
      {pendingDelete && <div className="modal-backdrop" role="presentation"><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-category-title"><div className="confirm-icon"><Trash2 size={21} /></div><h2 id="delete-category-title">Delete category?</h2><p>Delete <strong>{pendingDelete.name}</strong>? This action cannot be undone.</p><div className="confirm-actions"><button className="secondary-button" type="button" onClick={() => setPendingDelete(null)}>Keep category</button><button className="danger-button" type="button" onClick={confirmDelete}>Delete category</button></div></section></div>}
    </div>
  )
}

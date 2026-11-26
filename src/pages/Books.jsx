import { useMemo, useState } from 'react'
import { Edit3, Eye, Plus, Search, Trash2, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import './module.css'

const emptyBook = {
  isbn: '', title: '', author: '', publisher: '', publicationYear: '', category: '',
  description: '', language: 'English', edition: '', cover: '', totalCopies: 1,
}

export default function Books() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyBook)
  const [error, setError] = useState('')

  const filtered = useMemo(() => state.books.filter((book) =>
    (!category || book.category === category) &&
    `${book.title} ${book.author} ${book.isbn} ${book.category}`.toLowerCase().includes(query.toLowerCase()),
  ), [state.books, category, query])

  const openCreate = () => {
    setForm(emptyBook)
    setError('')
    setModal('create')
  }

  const openEdit = (book) => {
    setForm({ ...book })
    setError('')
    setModal('edit')
  }

  const save = (event) => {
    event.preventEvent?.()
    event.preventDefault()
    if (!form.title.trim() || !form.author.trim() || !form.isbn.trim() || !form.category) {
      setError('Title, ISBN, author, and category are required.')
      return
    }
    if (state.books.some((book) => book.isbn === form.isbn && book.id !== form.id)) {
      setError('A book with this ISBN already exists.')
      return
    }
    const totalCopies = Number(form.totalCopies)
    if (!Number.isInteger(totalCopies) || totalCopies < 1) {
      setError('Total copies must be a positive whole number.')
      return
    }
    if (modal === 'create') {
      const id = `BOOK-${Date.now().toString().slice(-8)}`
      dispatch({ type: 'SET_DOMAIN', domain: 'books', value: [
        ...state.books,
        { ...form, id, totalCopies, availableCopies: totalCopies, registrationDate: new Date().toISOString().slice(0, 10), status: 'Available' },
      ] })
    } else {
      const old = state.books.find((book) => book.id === form.id)
      const borrowed = old.totalCopies - old.availableCopies
      if (totalCopies < borrowed) {
        setError(`Copies cannot be lower than ${borrowed} currently borrowed.`)
        return
      }
      dispatch({ type: 'SET_DOMAIN', domain: 'books', value: state.books.map((book) =>
        book.id === form.id ? { ...book, ...form, totalCopies, availableCopies: totalCopies - borrowed } : book,
      ) })
    }
    dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: modal === 'create' ? 'Registration' : 'Update', description: `${form.title} ${modal === 'create' ? 'was registered' : 'was updated'}`, timestamp: new Date().toISOString() } })
    setModal(null)
  }

  const removeBook = (book) => {
    const isBorrowed = state.borrowings.some((item) => item.bookId === book.id && item.status === 'Borrowed')
    if (isBorrowed || book.totalCopies !== book.availableCopies) {
      window.alert('This book cannot be deleted because borrowing history or active loans exist.')
      return
    }
    if (window.confirm(`Permanently delete "${book.title}"?`)) {
      dispatch({ type: 'SET_DOMAIN', domain: 'books', value: state.books.filter((item) => item.id !== book.id) })
      dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: 'Delete', description: `${book.title} was deleted`, timestamp: new Date().toISOString() } })
    }
  }

  return (
    <div className="module-page">
      <header className="module-header">
        <div><p className="page-eyebrow">Inventory</p><h1>Books</h1><p>Manage the library catalog and physical copies.</p></div>
        <button className="primary-button" type="button" onClick={openCreate}><Plus size={17} />Add book</button>
      </header>
      <div className="toolbar">
        <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, author, ISBN..." /></label>
        <select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {state.categories.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
        </select>
      </div>
      <section className="data-panel">
        {filtered.length ? (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr><th>Book</th><th>ISBN</th><th>Category</th><th>Copies</th><th>Available</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((book) => (
                  <tr key={book.id}>
                    <td><strong>{book.title}</strong><br /><small>{book.author}</small></td>
                    <td>{book.isbn}</td><td>{book.category}</td><td>{book.totalCopies}</td><td>{book.availableCopies}</td>
                    <td><span className={`status-pill ${book.availableCopies ? '' : 'inactive'}`}>{book.availableCopies ? 'Available' : 'Unavailable'}</span></td>
                    <td><div className="table-actions">
                      <button className="icon-action" type="button" aria-label={`View ${book.title}`} onClick={() => setModal({ type: 'view', book })}><Eye size={16} /></button>
                      <button className="icon-action" type="button" aria-label={`Edit ${book.title}`} onClick={() => openEdit(book)}><Edit3 size={16} /></button>
                      <button className="icon-action" type="button" aria-label={`Delete ${book.title}`} onClick={() => removeBook(book)}><Trash2 size={16} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="empty-table">No books match the current filters.</div>}
      </section>

      {(modal === 'create' || modal === 'edit') && (
        <div className="modal-backdrop" role="presentation">
          <form className="modal" onSubmit={save}>
            <header className="modal-header"><h2>{modal === 'create' ? 'Add book' : 'Edit book'}</h2><button className="icon-action" type="button" onClick={() => setModal(null)}><X size={17} /></button></header>
            <div className="modal-body">
              {error && <p className="form-error">{error}</p>}
              <div className="form-grid">
                {[
                  ['isbn', 'ISBN'], ['title', 'Title'], ['author', 'Author'], ['publisher', 'Publisher'],
                  ['publicationYear', 'Publication year'], ['edition', 'Edition'], ['language', 'Language'], ['totalCopies', 'Total copies'],
                ].map(([name, label]) => (
                  <div className="field" key={name}><label htmlFor={`book-${name}`}>{label}</label>
                    <input id={`book-${name}`} type={name === 'publicationYear' || name === 'totalCopies' ? 'number' : 'text'} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
                  </div>
                ))}
                <div className="field"><label htmlFor="book-category">Category</label><select id="book-category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="">Select category</option>{state.categories.map((item) => <option key={item.id}>{item.name}</option>)}</select></div>
                <div className="field full"><label htmlFor="book-description">Description</label><textarea id="book-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
              </div>
            </div>
            <footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setModal(null)}>Cancel</button><button className="primary-button" type="submit">Save book</button></footer>
          </form>
        </div>
      )}

      {modal?.type === 'view' && (
        <div className="modal-backdrop" role="presentation"><section className="modal">
          <header className="modal-header"><h2>{modal.book.title}</h2><button className="icon-action" type="button" onClick={() => setModal(null)}><X size={17} /></button></header>
          <div className="modal-body">
            <div className="summary-grid"><div className="summary-card"><span>Author</span><strong>{modal.book.author}</strong></div><div className="summary-card"><span>ISBN</span><strong>{modal.book.isbn}</strong></div><div className="summary-card"><span>Availability</span><strong>{modal.book.availableCopies}/{modal.book.totalCopies}</strong></div></div>
            <p>{modal.book.description || 'No description available.'}</p>
          </div>
        </section></div>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import { searchOpenLibrary } from '../services/bookApiService'
import './module.css'

export default function BookDiscovery() {
  const { state, dispatch } = useLibrary()
  const [query, setQuery] = useState('')
  const [searchType, setSearchType] = useState('title')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [copies, setCopies] = useState(1)
  const [category, setCategory] = useState('')
  const controllerRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const search = async (event) => {
    event.preventDefault()
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true); setError(''); setResults([])
    try {
      const data = await searchOpenLibrary(query, searchType, controller.signal)
      setResults(data)
      if (!data.length) setError('No books matched your search.')
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError('Open Library could not be reached. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const register = () => {
    if (!selected || !category) { setError('Select a category before registration.'); return }
    if (!Number.isInteger(Number(copies)) || Number(copies) < 1) { setError('Enter a valid copy quantity.'); return }
    if (selected.isbn && state.books.some((book) => book.isbn === selected.isbn)) { setError('This ISBN is already in the library inventory.'); return }
    const totalCopies = Number(copies)
    const id = `BOOK-${Date.now().toString().slice(-8)}`
    dispatch({ type: 'SET_DOMAIN', domain: 'books', value: [...state.books, { ...selected, id, category, totalCopies, availableCopies: totalCopies, registrationDate: new Date().toISOString().slice(0, 10), status: 'Available', edition: 'External import' }] })
    dispatch({ type: 'ADD_ACTIVITY', value: { id: `ACT-${Date.now()}`, type: 'Registration', description: `${selected.title} was registered from Open Library`, timestamp: new Date().toISOString() } })
    setSelected(null); setCopies(1); setCategory('')
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">External integration</p><h1>Book Discovery</h1><p>Search Open Library, review metadata, and import selected books.</p></div></header>
      <form className="toolbar" onSubmit={search}>
        <div className="search-field" style={{ width: 'min(420px, 100%)' }}><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, author, or ISBN..." /></div>
        <div className="toolbar-actions"><select className="filter-select" value={searchType} onChange={(event) => setSearchType(event.target.value)}><option value="title">Title</option><option value="author">Author</option><option value="isbn">ISBN</option></select><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Searching...' : 'Search'}</button></div>
      </form>
      {error && <p className="form-error">{error}</p>}
      <section className="data-panel">{loading ? <div className="empty-table">Loading Open Library results...</div> : results.length ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Cover</th><th>Title</th><th>Author</th><th>Publisher</th><th>Year</th><th>ISBN</th><th>Action</th></tr></thead><tbody>{results.map((item, index) => <tr key={`${item.isbn}-${index}`}><td>{item.cover ? <img src={item.cover} alt="" style={{ width: 42, height: 58, objectFit: 'cover', borderRadius: 5 }} /> : '—'}</td><td><strong>{item.title}</strong></td><td>{item.author}</td><td>{item.publisher || '—'}</td><td>{item.publicationYear || '—'}</td><td>{item.isbn || '—'}</td><td><button className="secondary-button" type="button" onClick={() => { setSelected(item); setCategory(''); setError('') }}><Plus size={15} />Review</button></td></tr>)}</tbody></table></div> : <div className="empty-table">Search Open Library to discover new titles.</div>}</section>
      {selected && <div className="modal-backdrop"><section className="modal"><header className="modal-header"><h2>{selected.title}</h2><button className="icon-action" type="button" onClick={() => setSelected(null)}><X size={17} /></button></header><div className="modal-body">{error && <p className="form-error">{error}</p>}<div className="two-column"><div>{selected.cover && <img src={selected.cover} alt="" style={{ width: 150, height: 220, objectFit: 'cover', borderRadius: 8 }} />}</div><div><p><strong>Author:</strong> {selected.author}</p><p><strong>Publisher:</strong> {selected.publisher || 'Unknown'}</p><p><strong>Year:</strong> {selected.publicationYear || 'Unknown'}</p><p><strong>ISBN:</strong> {selected.isbn || 'Not available'}</p></div></div><div className="form-grid" style={{ marginTop: 16 }}><div className="field"><label>Category</label><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Select category</option>{state.categories.map((item) => <option key={item.id}>{item.name}</option>)}</select></div><div className="field"><label>Library copy quantity</label><input type="number" min="1" value={copies} onChange={(event) => setCopies(event.target.value)} /></div></div></div><footer className="modal-actions"><button className="secondary-button" type="button" onClick={() => setSelected(null)}>Cancel</button><button className="primary-button" type="button" onClick={register}>Register inventory</button></footer></section></div>}
    </div>
  )
}

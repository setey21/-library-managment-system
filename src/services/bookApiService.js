export async function searchOpenLibrary(query, type = 'title', signal) {
  if (!query.trim()) return []
  const fields = { title: 'title', author: 'author', isbn: 'isbn' }
  const response = await fetch(
    `https://openlibrary.org/search.json?${fields[type] || 'title'}=${encodeURIComponent(query.trim())}&limit=12`,
    { signal },
  )
  if (!response.ok) throw new Error(`Open Library returned ${response.status}`)
  const data = await response.json()
  return (data.docs || []).map((book) => ({
    isbn: (book.isbn || [])[0] || '',
    title: book.title || 'Untitled',
    author: (book.author_name || []).join(', ') || 'Unknown author',
    publisher: (book.publisher || [])[0] || '',
    publicationYear: book.first_publish_year || '',
    language: (book.language || ['eng'])[0] === 'eng' ? 'English' : (book.language || [''])[0],
    cover: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : '',
    description: '',
  }))
}

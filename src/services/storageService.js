const keys = {
  books: 'library_books',
  members: 'library_members',
  categories: 'library_categories',
  borrowings: 'library_borrowings',
  returns: 'library_returns',
  reservations: 'library_reservations',
  activities: 'library_activities',
  settings: 'library_settings',
  schemaVersion: 'library_schema_version',
}

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const value = JSON.parse(raw)
    return Array.isArray(fallback) ? (Array.isArray(value) ? value : fallback) : value && typeof value === 'object' ? value : fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function loadLibrary(initialData) {
  window.localStorage.setItem(keys.schemaVersion, '1')
  return {
    books: readStorage(keys.books, initialData.books),
    members: readStorage(keys.members, initialData.members),
    categories: readStorage(keys.categories, initialData.categories),
    borrowings: readStorage(keys.borrowings, initialData.borrowings),
    returns: readStorage(keys.returns, initialData.returns),
    reservations: readStorage(keys.reservations, initialData.reservations),
    activities: readStorage(keys.activities, initialData.activities),
    settings: readStorage(keys.settings, initialData.settings),
  }
}

export function persistDomain(domain, value) {
  if (keys[domain]) writeStorage(keys[domain], value)
}

export function exportLibraryBackup(state) {
  const backup = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `erkab-library-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

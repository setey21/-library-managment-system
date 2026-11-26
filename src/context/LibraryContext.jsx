import { createContext, useEffect, useMemo, useReducer } from 'react'
import { initialData } from '../data/initialData'
import { initialLibraryState, libraryReducer } from '../reducers/libraryReducer'
import { loadLibrary, persistDomain } from '../services/storageService'

export const LibraryContext = createContext(null)

export function LibraryProvider({ children }) {
  const [state, dispatch] = useReducer(libraryReducer, initialLibraryState)

  useEffect(() => {
    dispatch({ type: 'HYDRATE', payload: loadLibrary(initialData) })
  }, [])

  useEffect(() => {
    if (!state.books.length && !state.members.length) return
    Object.entries(state).forEach(([domain, value]) => {
      persistDomain(domain, value)
    })
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = state.settings.theme === 'dark' ? 'dark' : 'light'
    if (/^#[0-9a-f]{6}$/i.test(state.settings.accentColor || '')) {
      root.style.setProperty('--color-accent', state.settings.accentColor)
    } else {
      root.style.removeProperty('--color-accent')
    }
  }, [state.settings.theme, state.settings.accentColor])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

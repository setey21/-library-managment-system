import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Upload } from 'lucide-react'
import useLibrary from '../hooks/useLibrary'
import { exportLibraryBackup } from '../services/storageService'
import { initialData } from '../data/initialData'
import './module.css'

export default function Settings() {
  const { state, dispatch } = useLibrary()
  const [form, setForm] = useState(state.settings)
  const [message, setMessage] = useState('')
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    setForm(state.settings)
  }, [state.settings])

  const updateAppearance = (changes) => {
    const next = { ...form, ...changes }
    setForm(next)
    dispatch({ type: 'SET_DOMAIN', domain: 'settings', value: next })
  }

  const save = (event) => {
    event.preventDefault()
    dispatch({ type: 'SET_DOMAIN', domain: 'settings', value: {
      ...form,
      borrowingLimit: Number(form.borrowingLimit),
      borrowingDuration: Number(form.borrowingDuration),
      overdueCharge: Number(form.overdueCharge),
    } })
    setMessage('Settings saved successfully.')
  }

  const reset = () => {
    Object.entries(initialData).forEach(([domain, value]) => dispatch({ type: 'SET_DOMAIN', domain, value }))
    setForm(initialData.settings)
    setMessage('Demonstration data restored.')
    setResetDialogOpen(false)
  }

  const restore = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const backup = JSON.parse(await file.text())
      if (backup.schemaVersion !== 1 || !backup.data || typeof backup.data !== 'object') throw new Error('Invalid backup')
      const allowed = ['books', 'members', 'categories', 'borrowings', 'returns', 'reservations', 'activities', 'settings']
      allowed.forEach((domain) => {
        if (backup.data[domain] !== undefined) dispatch({ type: 'SET_DOMAIN', domain, value: backup.data[domain] })
      })
      setMessage('Backup restored successfully.')
    } catch {
      setMessage('The selected file is not a valid library backup.')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <div className="module-page">
      <header className="module-header"><div><p className="page-eyebrow">Administration</p><h1>Settings</h1><p>Configure library rules and browser data.</p></div></header>
      {message && <p className="form-error" style={{ background: '#ecfdf5', color: '#047857' }}>{message}</p>}
      <div className="two-column">
        <form className="data-panel" onSubmit={save} style={{ padding: 20 }}>
          <h2 style={{ marginTop: 0, color: 'var(--color-primary)', fontSize: 16 }}>Library configuration</h2>
          <div className="form-grid">
            <div className="field full"><label>Library name</label><input value={form.libraryName || ''} onChange={(event) => setForm({ ...form, libraryName: event.target.value })} /></div>
            <div className="field"><label>Borrowing limit</label><input type="number" min="1" value={form.borrowingLimit || 1} onChange={(event) => setForm({ ...form, borrowingLimit: event.target.value })} /></div>
            <div className="field"><label>Borrowing duration (days)</label><input type="number" min="1" value={form.borrowingDuration || 1} onChange={(event) => setForm({ ...form, borrowingDuration: event.target.value })} /></div>
            <div className="field"><label>Daily overdue charge</label><input type="number" min="0" value={form.overdueCharge || 0} onChange={(event) => setForm({ ...form, overdueCharge: event.target.value })} /></div>
            <div className="field"><label>Currency</label><input value={form.currency || ''} onChange={(event) => setForm({ ...form, currency: event.target.value })} /></div>
            <div className="field"><label>Date format</label><select value={form.dateFormat || 'DD/MM/YYYY'} onChange={(event) => setForm({ ...form, dateFormat: event.target.value })}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
            <div className="field"><label htmlFor="theme-setting">Appearance</label><select id="theme-setting" value={form.theme || 'light'} onChange={(event) => updateAppearance({ theme: event.target.value })}><option value="light">Light theme</option><option value="dark">Dark theme</option></select></div>
            <div className="field"><label htmlFor="accent-setting">Accent color</label><div className="color-control"><input id="accent-setting" aria-label="Accent color" type="color" value={form.accentColor || '#2563eb'} onChange={(event) => updateAppearance({ accentColor: event.target.value })} /><span>{form.accentColor || '#2563eb'}</span><button type="button" className="text-button" onClick={() => updateAppearance({ accentColor: '' })}>Reset</button></div></div>
          </div>
          <button className="primary-button" type="submit" style={{ marginTop: 16 }}>Save settings</button>
        </form>
        <section className="data-panel" style={{ padding: 20 }}>
          <h2 style={{ marginTop: 0, color: 'var(--color-primary)', fontSize: 16 }}>Browser data</h2>
          <p style={{ color: 'var(--color-muted)', fontSize: 12 }}>Data is stored only in this browser. It is not shared between devices.</p>
          <div style={{ display: 'grid', gap: 8 }}>
            <button className="secondary-button" type="button" onClick={() => exportLibraryBackup(state)}><Download size={16} />Export backup</button>
            <button className="secondary-button" type="button" onClick={() => fileRef.current?.click()}><Upload size={16} />Restore backup</button>
            <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={restore} />
            <button className="danger-button" type="button" onClick={() => setResetDialogOpen(true)}><RotateCcw size={16} />Reset demonstration data</button>
          </div>
        </section>
      </div>
      {resetDialogOpen && <div className="modal-backdrop" role="presentation"><section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-data-title"><div className="confirm-icon"><RotateCcw size={21} /></div><h2 id="reset-data-title">Reset all library data?</h2><p>This replaces current browser records with the original demonstration data. Export a backup first if you need to keep your changes.</p><div className="confirm-actions"><button className="secondary-button" type="button" onClick={() => setResetDialogOpen(false)}>Cancel</button><button className="danger-button" type="button" onClick={reset}>Reset data</button></div></section></div>}
    </div>
  )
}

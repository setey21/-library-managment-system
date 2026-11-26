import { useNavigate } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'

export default function ModulePage({ title }) {
  const navigate = useNavigate()
  const isPageNotFound = title === 'Page Not Found'

  return (
    <section className="module-page" aria-labelledby="module-title">
      <header className="module-header">
        <div>
          <p className="page-eyebrow">Erkab Library</p>
          <h1 id="module-title">{title}</h1>
        </div>
        {!isPageNotFound && (
          <button className="primary-button" type="button" onClick={() => navigate('/dashboard')}>
            <Plus size={17} />
            <span>Quick action</span>
          </button>
        )}
      </header>
      <div className="module-placeholder">
        <div>
          <h2>{isPageNotFound ? 'This page could not be found' : `${title} workspace`}</h2>
          <p>
            {isPageNotFound
              ? 'The requested route is not part of the current navigation.'
              : 'This module is ready for the next implementation phase.'}
          </p>
        </div>
        <button className="secondary-button" type="button" onClick={() => navigate('/dashboard')}>
          <span>Return to dashboard</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  )
}

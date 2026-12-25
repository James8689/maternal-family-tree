import type { AppView } from '../types'

interface ViewToggleProps {
  view: AppView
  onChange: (view: AppView) => void
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="view-toggle" role="tablist" aria-label="Tree or interesting people">
      <button
        type="button"
        role="tab"
        aria-selected={view === 'tree'}
        className={view === 'tree' ? 'is-active' : ''}
        onClick={() => onChange('tree')}
      >
        Tree
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === 'interesting'}
        className={view === 'interesting' ? 'is-active' : ''}
        onClick={() => onChange('interesting')}
      >
        Interesting
      </button>
    </div>
  )
}

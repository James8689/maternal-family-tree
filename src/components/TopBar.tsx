import { familyData, familyGraph } from '../lib/family'
import type { OverlayKind } from '../types'

interface TopBarProps {
  overlay: OverlayKind
  onSearch: () => void
  onOverlay: (kind: OverlayKind) => void
}

export function TopBar({ overlay, onSearch, onOverlay }: TopBarProps) {
  const peopleCount = familyData.summary.total_people || familyData.people.length
  const patriotCount = familyGraph.patriotIds.length
  const maxGeneration = familyData.summary.maternal_generations
    ?? (familyData.summary.generations
      ? familyData.summary.generations - 1
      : Math.max(...familyData.people.map((person) => person.generation ?? 0)))
  const paternalGenerations = familyData.summary.paternal_generations ?? 7

  return (
    <header className="top-bar">
      <div className="top-bar-brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <strong>Friedman & Solberg</strong>
          <span>
            {peopleCount} relatives · {paternalGenerations} paternal + {maxGeneration} maternal · {patriotCount} Patriots
          </span>
        </div>
      </div>
      <div className="top-bar-actions">
        <button
          type="button"
          className={overlay === 'search' ? 'pill-btn is-active' : 'pill-btn'}
          onClick={onSearch}
        >
          Search
        </button>
        <button
          type="button"
          className={overlay === 'scope' ? 'pill-btn is-active' : 'pill-btn'}
          onClick={() => onOverlay(overlay === 'scope' ? null : 'scope')}
        >
          Scope
        </button>
        <button
          type="button"
          className={overlay === 'patriots' ? 'pill-btn is-active' : 'pill-btn'}
          onClick={() => onOverlay(overlay === 'patriots' ? null : 'patriots')}
        >
          Patriots
        </button>
        <button
          type="button"
          className={overlay === 'notes' ? 'pill-btn is-active' : 'pill-btn'}
          onClick={() => onOverlay(overlay === 'notes' ? null : 'notes')}
        >
          Notes
        </button>
      </div>
    </header>
  )
}

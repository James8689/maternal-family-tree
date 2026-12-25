import { useMemo, useState } from 'react'
import { searchPeople } from '../lib/search'
import { lifespanLabel } from '../lib/text'

interface SearchPanelProps {
  onJump: (id: string) => void
}

export function SearchPanel({ onJump }: SearchPanelProps) {
  const [query, setQuery] = useState('')
  const results = useMemo(() => searchPeople(query), [query])

  return (
    <div className="search-panel">
      <label className="search-field">
        <span className="sr-only">Search relatives</span>
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, year, or place"
          enterKeyHint="search"
        />
      </label>
      <div className="search-results">
        {query.trim() && results.length === 0 ? (
          <p className="sheet-empty">No relatives match that search.</p>
        ) : null}
        {results.map((person) => (
          <button
            key={person.id}
            type="button"
            className="search-row"
            onClick={() => onJump(person.id)}
          >
            <strong>{person.name}</strong>
            <span>
              {lifespanLabel(person.lifespan, person.birth, person.death)}
              {person.places ? ` · ${person.places}` : ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

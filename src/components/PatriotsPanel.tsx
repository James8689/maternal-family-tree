import { familyGraph } from '../lib/family'

interface PatriotsPanelProps {
  onJump: (id: string) => void
}

export function PatriotsPanel({ onJump }: PatriotsPanelProps) {
  const patriots = familyGraph.patriotIds
    .map((id) => familyGraph.people.get(id))
    .filter((person) => Boolean(person))

  return (
    <div className="patriots-panel">
      <p className="panel-lead">
        {patriots.length} Revolutionary War {patriots.length === 1 ? 'Patriot' : 'Patriots'} currently
        documented on Jenny Solberg&apos;s maternal lines.
      </p>
      {patriots.map((person) =>
        person ? (
          <button
            key={person.id}
            type="button"
            className="patriot-row"
            onClick={() => onJump(person.id)}
          >
            <span className="patriot-badge large" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path
                  d="M12 2.6 14.4 8l5.9.5-4.5 3.8 1.4 5.7L12 15.8 6.8 18l1.4-5.7L3.7 8.5 9.6 8 12 2.6Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span>
              <strong>{person.name}</strong>
              <em>{person.patriotNote ?? person.lifespan}</em>
            </span>
          </button>
        ) : null,
      )}
    </div>
  )
}

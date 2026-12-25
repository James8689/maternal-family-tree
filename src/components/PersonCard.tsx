import type { CSSProperties } from 'react'
import type { LayoutNode, TreePerson } from '../types'
import { cardName, lifespanLabel } from '../lib/text'

interface PersonCardProps {
  person: TreePerson
  node: LayoutNode
  selected: boolean
  dimmed: boolean
  onSelect: (id: string) => void
}

export function PersonCard({
  person,
  node,
  selected,
  dimmed,
  onSelect,
}: PersonCardProps) {
  const unknown = person.isPlaceholder || person.isUnknownNamed
  const years = person.isPlaceholder
    ? 'Open slot'
    : lifespanLabel(person.lifespan, person.birth, person.death)

  return (
    <button
      type="button"
      className={[
        'person-card',
        `branch-${person.branch}`,
        unknown ? 'is-unknown' : '',
        selected ? 'is-selected' : '',
        dimmed ? 'is-dimmed' : '',
        person.isPatriot ? 'is-patriot' : '',
        person.status === 'probable' ? 'is-probable' : '',
        person.status === 'candidate' ? 'is-candidate' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          width: node.width,
          height: node.height,
          transform: `translate(${node.x}px, ${node.y}px)`,
        } as CSSProperties
      }
      onClick={(event) => {
        event.stopPropagation()
        onSelect(person.id)
      }}
      data-person-id={person.id}
      title={person.name}
      aria-label={`${person.name}, ${years}`}
    >
      <span className="person-card-accent" />
      <span className="person-card-body">
        <span className="person-card-name">{cardName(person.name, person.isPlaceholder)}</span>
        <span className="person-card-meta">{years}</span>
      </span>
      {person.isPatriot ? (
        <span className="patriot-badge" title="Revolutionary War Patriot" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path
              d="M12 2.6 14.4 8l5.9.5-4.5 3.8 1.4 5.7L12 15.8 6.8 18l1.4-5.7L3.7 8.5 9.6 8 12 2.6Z"
              fill="currentColor"
            />
          </svg>
        </span>
      ) : null}
    </button>
  )
}

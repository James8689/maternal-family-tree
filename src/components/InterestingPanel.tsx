import { useMemo, useState } from 'react'
import {
  interestingCategories,
  interestingPeople,
  type InterestingCategory,
} from '../data/interestingPeople'
import { familyGraph } from '../lib/family'
import { branchLabel, cleanProse, lifespanLabel, statusLabel } from '../lib/text'

interface InterestingPanelProps {
  onViewOnTree: (id: string) => void
}

export function InterestingPanel({ onViewOnTree }: InterestingPanelProps) {
  const [category, setCategory] = useState<'all' | InterestingCategory>('all')

  const cards = useMemo(() => {
    return interestingPeople
      .filter((item) => category === 'all' || item.category === category)
      .map((item) => {
        const person = familyGraph.people.get(item.id)
        return person ? { ...item, person } : null
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
  }, [category])

  return (
    <section
      className="interesting-panel"
      aria-label="Interesting people"
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
    >
      <div className="interesting-scroll">
        <p className="panel-lead">
          Dinner table stories from the documented family record. Tap a card to open that person on the tree.
        </p>
        <div className="interesting-filters" role="tablist" aria-label="Story categories">
          {interestingCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={category === item.id}
              className={category === item.id ? 'filter-pill is-active' : 'filter-pill'}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="interesting-list">
          {cards.map(({ person, hook }) => (
            <article
              key={person.id}
              className={`interesting-card branch-${person.branch}`}
              onClick={() => onViewOnTree(person.id)}
            >
              <div className="interesting-card-kicker">
                <span className={`badge branch-${person.branch}`}>{branchLabel(person.branch)}</span>
                <span className="badge">Gen {person.generation ?? person.depth}</span>
                {person.status !== 'confirmed' ? (
                  <span className={`badge status-${person.status}`}>{statusLabel(person.status)}</span>
                ) : null}
                {person.isPatriot ? <span className="badge patriot">Patriot</span> : null}
              </div>
              <h2>{person.name}</h2>
              <p className="interesting-dates">
                {lifespanLabel(person.lifespan, person.birth, person.death)}
              </p>
              <p className="interesting-hook">{cleanProse(hook)}</p>
              <button
                type="button"
                className="view-tree-btn"
                onClick={(event) => {
                  event.stopPropagation()
                  onViewOnTree(person.id)
                }}
              >
                View on tree
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

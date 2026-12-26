import { ahnentafel, familyData, familyGraph, maxFamilyDepth } from '../lib/family'
import { branchLabel, generationTitle } from '../lib/text'

interface ScopePanelProps {
  onJump: (id: string) => void
}

export function ScopePanel({ onJump }: ScopePanelProps) {
  const generations = [1, 2, 3, 4, 5, 6].map((generation) => {
    const slots = ahnentafel.filter((slot) => slot.generation === generation)
    const filled = slots.filter((slot) => slot.person && !slot.person.isPlaceholder)
    return { generation, slots, filled: filled.length, total: slots.length }
  })

  const maxGeneration = Math.max(
    maxFamilyDepth(),
    familyData.summary.generations ? familyData.summary.generations - 1 : 0,
  )
  const deeper = Array.from({ length: Math.max(0, maxGeneration - 6) }, (_, index) => {
    const generation = index + 7
    const people = [...familyGraph.people.values()].filter(
      (person) => !person.isPlaceholder && person.side === 'maternal' && person.depth === generation,
    )
    return { generation, people }
  })

  return (
    <div className="scope-panel">
      <p className="panel-lead">
        Mom&apos;s side starts from Jenny Solberg as generation 1. Open slots stay on the tree so
        the missing work is visible. Dad&apos;s side is the confirmed Friedman, Grieco, Sidgmor, Bowman, Scales, Rhoades, Regan, Walden, Wolfsheim, Strauss, and Starr line.
      </p>
      <section className="deeper-chains">
        <h3>Dad&apos;s side, generations 1 to {familyData.summary.paternal_generations ?? 7}</h3>
        {Array.from({ length: familyData.summary.paternal_generations ?? 7 }, (_, index) => index + 1).map((generation) => {
          const people = [...familyGraph.people.values()].filter(
            (person) => person.side === 'paternal' && person.depth === generation,
          )
          return (
            <div key={`paternal-${generation}`} className="deeper-row">
              <header>
                <strong>
                  Dad Gen {generation} · {generationTitle(generation, 'paternal')}
                </strong>
                <span>{people.length} documented</span>
              </header>
              <div className="slot-grid">
                {people.map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    className="slot-chip"
                    onClick={() => onJump(person.id)}
                  >
                    <span>{branchLabel(person.branch)}</span>
                    <strong>{person.name}</strong>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </section>
      <h3>Mom&apos;s side</h3>
      {generations.map((row) => {
        const pct = Math.round((row.filled / row.total) * 100)
        return (
          <section key={row.generation} className="scope-gen">
            <header>
              <strong>
                Gen {row.generation} · {generationTitle(row.generation)}
              </strong>
              <span>
                {row.filled} of {row.total}
              </span>
            </header>
            <div className="progress-track" aria-hidden="true">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="slot-grid">
              {row.slots.map((slot) => {
                const open = !slot.person || slot.person.isPlaceholder
                const label = slot.person?.name ?? 'Open slot'
                const target = slot.person?.id ?? slot.child?.id
                return (
                  <button
                    key={slot.number}
                    type="button"
                    className={open ? 'slot-chip is-open' : 'slot-chip'}
                    onClick={() => target && onJump(target)}
                    disabled={!target}
                  >
                    <span>#{slot.number}</span>
                    <strong>{label}</strong>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
      <section className="deeper-chains">
        <h3>Deeper proven chains, generations 7 to {maxGeneration}</h3>
        {deeper.map((row) => (
          <div key={row.generation} className="deeper-row">
            <header>
              <strong>
                Gen {row.generation} · {generationTitle(row.generation)}
              </strong>
              <span>{row.people.length} documented</span>
            </header>
            <div className="slot-grid">
              {row.people.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  className="slot-chip"
                  onClick={() => onJump(person.id)}
                >
                  <span>{branchLabel(person.branch)}</span>
                  <strong>{person.name}</strong>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

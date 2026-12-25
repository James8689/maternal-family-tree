import { useEffect, useRef, useState } from 'react'
import type { TreePerson } from '../types'
import { relativesOf } from '../lib/family'
import {
  branchLabel,
  cleanProse,
  displayRelation,
  lifespanLabel,
  sourceTypeLabel,
  statusLabel,
} from '../lib/text'

interface PersonSheetProps {
  person: TreePerson
  onClose: () => void
  onJump: (id: string) => void
}

export function PersonSheet({ person, onClose, onJump }: PersonSheetProps) {
  const relatives = relativesOf(person.id)
  const sheetRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ startY: 0, current: 0, active: false })
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    setOffset(0)
  }, [person.id])

  const chips: { label: string; person: TreePerson }[] = []
  if (relatives.father) chips.push({ label: 'Father', person: relatives.father })
  if (relatives.mother) chips.push({ label: 'Mother', person: relatives.mother })
  for (const spouse of relatives.spouses) {
    chips.push({ label: 'Spouse', person: spouse })
  }
  for (const child of relatives.children) {
    chips.push({ label: 'Child', person: child })
  }
  for (const sibling of relatives.siblings) {
    chips.push({ label: 'Sibling', person: sibling })
  }

  return (
    <div
      className="sheet-layer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-sheet-title"
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
    >
      <button type="button" className="sheet-backdrop" aria-label="Close details" onClick={onClose} />
      <div
        ref={sheetRef}
        className="person-sheet"
        style={{ transform: `translateY(${offset}px)` }}
      >
        <div
          className="sheet-handle-hit"
          onPointerDown={(event) => {
            drag.current = { startY: event.clientY, current: 0, active: true }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (!drag.current.active) return
            const next = Math.max(0, event.clientY - drag.current.startY)
            drag.current.current = next
            setOffset(next)
          }}
          onPointerUp={() => {
            if (!drag.current.active) return
            drag.current.active = false
            if (drag.current.current > 110) onClose()
            else setOffset(0)
          }}
        >
          <span className="sheet-handle" />
        </div>
        <div className="person-sheet-scroll">
          <div className="sheet-kicker">
            <span className={`badge branch-${person.branch}`}>{branchLabel(person.branch)}</span>
            <span className={`badge status-${person.status}`}>{statusLabel(person.status)}</span>
            {person.isPatriot ? <span className="badge patriot">Patriot</span> : null}
            {person.highlightTag && !person.isPatriot ? (
              <span className="badge tag">{person.highlightTag}</span>
            ) : null}
          </div>
          <h2 id="person-sheet-title">{person.name}</h2>
          <p className="sheet-years">
            {lifespanLabel(person.lifespan, person.birth, person.death)}
          </p>
          {person.relation ? (
            <p className="sheet-relation">{displayRelation(person.relation, person.depth)}</p>
          ) : null}
          <dl className="sheet-facts">
            {person.birth ? (
              <>
                <dt>Birth</dt>
                <dd>{person.birth}</dd>
              </>
            ) : null}
            {person.death ? (
              <>
                <dt>Death</dt>
                <dd>{person.death}</dd>
              </>
            ) : null}
            {person.places ? (
              <>
                <dt>Places</dt>
                <dd>{person.places}</dd>
              </>
            ) : null}
            {person.patriotNote ? (
              <>
                <dt>Service</dt>
                <dd>{person.patriotNote}</dd>
              </>
            ) : null}
          </dl>
          <p className="sheet-bio">{cleanProse(person.bio)}</p>
          {chips.length ? (
            <div className="chip-row">
              {chips.map((chip) => (
                <button
                  key={`${chip.label}-${chip.person.id}`}
                  type="button"
                  className="rel-chip"
                  onClick={() => onJump(chip.person.id)}
                >
                  <span>{chip.label}</span>
                  <strong>{chip.person.name}</strong>
                </button>
              ))}
            </div>
          ) : null}
          {person.sources.length ? (
            <section className="source-list">
              <h3>Sources</h3>
              {person.sources.map((source) => (
                <a
                  key={`${source.url}-${source.title}`}
                  className="source-card"
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="source-type">{sourceTypeLabel(source.type)}</span>
                  <strong>{source.title}</strong>
                  <span>{source.proves}</span>
                </a>
              ))}
            </section>
          ) : (
            <p className="sheet-empty">No source documents are attached to this slot yet.</p>
          )}
        </div>
        <button type="button" className="sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}

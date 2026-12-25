import { useEffect, useMemo, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react'
import type { Camera, TreeLayout } from '../types'
import { familyGraph, lineageIds } from '../lib/family'
import { parentCurve, spouseCurve } from '../lib/paths'
import { PersonCard } from './PersonCard'

interface TreeCanvasProps {
  layout: TreeLayout
  camera: Camera
  selectedId: string | null
  onSelect: (id: string) => void
  bind: {
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
    onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void
    onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void
    onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void
    onWheel: (event: ReactWheelEvent<HTMLDivElement>) => void
  }
}

export function TreeCanvas({
  layout,
  camera,
  selectedId,
  onSelect,
  bind,
}: TreeCanvasProps) {
  const nodesById = useMemo(
    () => new Map(layout.nodes.map((node) => [node.id, node])),
    [layout.nodes],
  )
  const highlight = selectedId ? lineageIds(selectedId) : null
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const prevent = (event: WheelEvent) => event.preventDefault()
    el.addEventListener('wheel', prevent, { passive: false })
    return () => el.removeEventListener('wheel', prevent)
  }, [])

  return (
    <div className="tree-viewport" ref={viewportRef} {...bind}>
      <div className="generation-rail" aria-hidden="true">
        {(() => {
          let lastRight = -Infinity
          if (camera.scale < 0.42) return null
          return layout.columns.map((column) => {
            const screenX = column.x * camera.scale + camera.x
            const width = Math.max(108, column.label.length * 6.8 + 24)
            if (screenX < 8 || screenX + width > window.innerWidth - 8) return null
            if (screenX < lastRight + 12) return null
            lastRight = screenX + width
            return (
              <div
                key={`${column.side}-${column.depth}`}
                className="generation-chip"
                style={{
                  transform: `translate(${screenX}px, 0)`,
                }}
              >
                {column.label}
              </div>
            )
          })
        })()}
      </div>
      <div
        className="tree-world"
        style={{
          width: layout.width,
          height: layout.height,
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
        }}
      >
        <svg
          className="tree-edges"
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
        >
          {layout.edges.map((edge) => {
            const from = nodesById.get(edge.fromId)
            const to = nodesById.get(edge.toId)
            if (!from || !to) return null
            const active =
              !highlight || (highlight.has(edge.fromId) && highlight.has(edge.toId))
            const d =
              edge.kind === 'spouse' ? spouseCurve(from, to) : parentCurve(from, to)
            return (
              <path
                key={edge.id}
                d={d}
                className={[
                  'tree-edge',
                  `branch-${edge.branch}`,
                  edge.kind === 'sibling' ? 'is-sibling' : '',
                  edge.kind === 'spouse' ? 'is-spouse' : '',
                  active ? 'is-active' : 'is-dimmed',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            )
          })}
        </svg>
        {layout.nodes.map((node) => {
          const person = familyGraph.people.get(node.id)
          if (!person) return null
          const dimmed = Boolean(highlight && !highlight.has(person.id))
          return (
            <PersonCard
              key={node.id}
              person={person}
              node={node}
              selected={selectedId === node.id}
              dimmed={dimmed}
              onSelect={onSelect}
            />
          )
        })}
      </div>
    </div>
  )
}

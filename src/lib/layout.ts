import { familyGraph } from './family'
import { generationHeader } from './text'
import type { LayoutEdge, LayoutNode, TreeLayout, TreePerson } from '../types'

export const CARD_W = 172
export const CARD_H = 82
export const COL_GAP = 96
export const ROW_GAP = 20
export const COL_STEP = CARD_W + COL_GAP
export const ROW_STEP = CARD_H + ROW_GAP
export const PAD_X = 48
export const PAD_Y = 72

function personOf(id: string): TreePerson {
  const person = familyGraph.people.get(id)
  if (!person) {
    throw new Error(`Missing person ${id}`)
  }
  return person
}

function collateralIds(id: string): string[] {
  if (id === 'myrna-vega') {
    return ['hector-vega', 'victor-vega', 'ramon-vega'].filter((cid) =>
      familyGraph.people.has(cid),
    )
  }
  return []
}

function extraSpouseIds(id: string): string[] {
  const person = familyGraph.people.get(id)
  if (!person) return []
  return person.spouses.filter((spouseId) => {
    const spouse = familyGraph.people.get(spouseId)
    if (!spouse) return false
    const spouseIsParentOfChild = spouse.children.some((childId) =>
      person.children.includes(childId),
    )
    return !spouseIsParentOfChild
  })
}

export function buildTreeLayout(maxDepth = 12): TreeLayout {
  const nodes: LayoutNode[] = []
  const edges: LayoutEdge[] = []
  const placed = new Set<string>()

  const place = (
    id: string,
    depth: number,
    top: number,
    maxDepth: number,
  ): { center: number; height: number } => {
    const person = personOf(id)
    const parentIds =
      depth >= maxDepth
        ? []
        : [person.fatherId, person.motherId].filter(
            (value): value is string => Boolean(value),
          )

    let cursor = top
    const parentCenters: number[] = []

    if (parentIds.length) {
      for (const parentId of parentIds) {
        const subtree = place(parentId, depth + 1, cursor, maxDepth)
        parentCenters.push(subtree.center)
        cursor += subtree.height

        for (const spouseId of extraSpouseIds(parentId)) {
          if (placed.has(spouseId)) continue
          const spouse = personOf(spouseId)
          nodes.push({
            id: spouseId,
            x: PAD_X + (depth + 1) * COL_STEP,
            y: PAD_Y + cursor,
            width: CARD_W,
            height: CARD_H,
            depth: depth + 1,
          })
          placed.add(spouseId)
          edges.push({
            id: `spouse:${parentId}:${spouseId}`,
            fromId: parentId,
            toId: spouseId,
            kind: 'spouse',
            branch: spouse.branch,
          })
          cursor += ROW_STEP
        }
      }
    }

    const height = Math.max(cursor - top, ROW_STEP)
    const center =
      parentCenters.length === 2
        ? (parentCenters[0] + parentCenters[1]) / 2
        : parentCenters.length === 1
          ? parentCenters[0]
          : top + CARD_H / 2

    if (!placed.has(id)) {
      nodes.push({
        id,
        x: PAD_X + depth * COL_STEP,
        y: PAD_Y + center - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        depth,
      })
      placed.add(id)
    }

    if (person.fatherId && depth < maxDepth) {
      edges.push({
        id: `parent:${id}:${person.fatherId}`,
        fromId: id,
        toId: person.fatherId,
        kind: 'parent',
        branch: personOf(person.fatherId).branch,
      })
    }
    if (person.motherId && depth < maxDepth) {
      edges.push({
        id: `parent:${id}:${person.motherId}`,
        fromId: id,
        toId: person.motherId,
        kind: 'parent',
        branch: personOf(person.motherId).branch,
      })
    }

    const collaterals = collateralIds(id)
    let extra = 0
    if (collaterals.length) {
      let siblingTop = PAD_Y + center + CARD_H / 2 + ROW_GAP
      for (const siblingId of collaterals) {
        if (placed.has(siblingId)) continue
        const sibling = personOf(siblingId)
        nodes.push({
          id: siblingId,
          x: PAD_X + depth * COL_STEP,
          y: siblingTop,
          width: CARD_W,
          height: CARD_H,
          depth,
        })
        placed.add(siblingId)
        if (sibling.fatherId && depth < maxDepth) {
          edges.push({
            id: `parent:${siblingId}:${sibling.fatherId}`,
            fromId: siblingId,
            toId: sibling.fatherId,
            kind: 'sibling',
            branch: sibling.branch,
          })
        }
        if (sibling.motherId && depth < maxDepth) {
          edges.push({
            id: `parent:${siblingId}:${sibling.motherId}`,
            fromId: siblingId,
            toId: sibling.motherId,
            kind: 'sibling',
            branch: sibling.branch,
          })
        }
        siblingTop += ROW_STEP
        extra += ROW_STEP
      }
    }

    return { center, height: height + extra }
  }

  place('james', 0, 0, maxDepth)
  if (!placed.has('jenny')) {
    place('jenny', 1, 0, maxDepth)
  }

  const maxX = nodes.reduce((max, node) => Math.max(max, node.x + node.width), 0)
  const maxY = nodes.reduce((max, node) => Math.max(max, node.y + node.height), 0)
  const deepest = nodes.reduce((max, node) => Math.max(max, node.depth), 0)

  const columns = Array.from({ length: deepest + 1 }, (_, depth) => ({
    depth,
    x: PAD_X + depth * COL_STEP,
    label: generationHeader(depth),
  }))

  return {
    nodes,
    edges,
    width: maxX + PAD_X,
    height: maxY + PAD_Y,
    columns,
  }
}

export const treeLayout = buildTreeLayout(12)
export const nearTreeLayout = buildTreeLayout(4)

export function nodeMap(layout: TreeLayout = treeLayout): Map<string, LayoutNode> {
  return new Map(layout.nodes.map((node) => [node.id, node]))
}

export function boxesOverlap(a: LayoutNode, b: LayoutNode, gap = 4): boolean {
  return !(
    a.x + a.width + gap <= b.x ||
    b.x + b.width + gap <= a.x ||
    a.y + a.height + gap <= b.y ||
    b.y + b.height + gap <= a.y
  )
}

export function findOverlaps(layout: TreeLayout = treeLayout): Array<[string, string]> {
  const hits: Array<[string, string]> = []
  for (let i = 0; i < layout.nodes.length; i += 1) {
    for (let j = i + 1; j < layout.nodes.length; j += 1) {
      if (boxesOverlap(layout.nodes[i], layout.nodes[j])) {
        hits.push([layout.nodes[i].id, layout.nodes[j].id])
      }
    }
  }
  return hits
}

export function boundsForDepths(
  minDepth: number,
  maxDepth: number,
  layout: TreeLayout = treeLayout,
): { x: number; y: number; width: number; height: number } {
  const selected = layout.nodes.filter(
    (node) => node.depth >= minDepth && node.depth <= maxDepth,
  )
  const nodes = selected.length ? selected : layout.nodes
  const minX = Math.min(...nodes.map((node) => node.x))
  const minY = Math.min(...nodes.map((node) => node.y))
  const maxX = Math.max(...nodes.map((node) => node.x + node.width))
  const maxY = Math.max(...nodes.map((node) => node.y + node.height))
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

import { familyGraph } from './family'
import { generationHeader } from './text'
import type { LayoutEdge, LayoutNode, TreeLayout, TreePerson } from '../types'

export const CARD_W = 196
export const CARD_H = 88
export const COL_GAP = 96
export const ROW_GAP = 20
export const COL_STEP = CARD_W + COL_GAP
export const ROW_STEP = CARD_H + ROW_GAP
export const PAD_X = 48
export const PAD_Y = 72

export const MAX_TREE_DEPTH = Math.max(
  0,
  ...[...familyGraph.people.values()].map((person) => person.depth),
)

function personOf(id: string): TreePerson {
  const person = familyGraph.people.get(id)
  if (!person) {
    throw new Error(`Missing person ${id}`)
  }
  return person
}

function siblingIds(id: string): string[] {
  const person = familyGraph.people.get(id)
  if (!person) return []

  const ordered: string[] = []
  const seen = new Set<string>([id])
  const parentIds = [person.fatherId, person.motherId].filter(
    (value): value is string => Boolean(value),
  )

  for (const parentId of parentIds) {
    const parent = familyGraph.people.get(parentId)
    for (const childId of parent?.children ?? []) {
      if (seen.has(childId) || !familyGraph.people.has(childId)) continue
      seen.add(childId)
      ordered.push(childId)
    }
  }

  for (const other of familyGraph.people.values()) {
    if (seen.has(other.id)) continue
    const sharesParent = parentIds.some(
      (parentId) => other.fatherId === parentId || other.motherId === parentId,
    )
    if (!sharesParent) continue
    seen.add(other.id)
    ordered.push(other.id)
  }

  return ordered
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

function columnX(depth: number): number {
  return PAD_X + depth * COL_STEP
}

function buildCoreLayout(maxDepth: number): TreeLayout {
  const nodes: LayoutNode[] = []
  const edges: LayoutEdge[] = []
  const placed = new Set<string>()
  const nodeById = new Map<string, LayoutNode>()

  const addNode = (id: string, depth: number, y: number): LayoutNode => {
    const node: LayoutNode = {
      id,
      x: columnX(depth),
      y,
      width: CARD_W,
      height: CARD_H,
      depth,
    }
    nodes.push(node)
    nodeById.set(id, node)
    placed.add(id)
    return node
  }

  const overlapsColumn = (depth: number, y: number, ignoreId?: string): boolean => {
    const candidate: LayoutNode = {
      id: ignoreId ?? '',
      x: columnX(depth),
      y,
      width: CARD_W,
      height: CARD_H,
      depth,
    }
    return nodes.some(
      (node) => node.id !== ignoreId && node.depth === depth && boxesOverlap(candidate, node, 8),
    )
  }

  const nextFreeY = (depth: number, desiredY: number): number => {
    let y = desiredY
    let guard = 0
    while (overlapsColumn(depth, y) && guard < 400) {
      const blockers = nodes.filter(
        (node) =>
          node.depth === depth &&
          boxesOverlap(
            {
              id: '',
              x: columnX(depth),
              y,
              width: CARD_W,
              height: CARD_H,
              depth,
            },
            node,
            8,
          ),
      )
      const lowest = blockers.reduce(
        (max, node) => Math.max(max, node.y + node.height + ROW_GAP),
        y + ROW_STEP,
      )
      y = lowest
      guard += 1
    }
    return y
  }

  const addParentEdges = (childId: string, depth: number, kind: LayoutEdge['kind']) => {
    if (depth >= maxDepth) return
    const person = personOf(childId)
    if (person.fatherId && placed.has(person.fatherId)) {
      edges.push({
        id: `parent:${childId}:${person.fatherId}`,
        fromId: childId,
        toId: person.fatherId,
        kind,
        branch: personOf(person.fatherId).branch,
      })
    }
    if (person.motherId && placed.has(person.motherId)) {
      edges.push({
        id: `parent:${childId}:${person.motherId}`,
        fromId: childId,
        toId: person.motherId,
        kind,
        branch: personOf(person.motherId).branch,
      })
    }
  }

  const place = (
    id: string,
    depth: number,
    top: number,
    depthLimit: number,
  ): { center: number; height: number } => {
    const existing = nodeById.get(id)
    if (existing) {
      return { center: existing.y + existing.height / 2, height: 0 }
    }

    const person = personOf(id)
    const parentIds =
      depth >= depthLimit
        ? []
        : [person.fatherId, person.motherId].filter(
            (value): value is string => Boolean(value),
          )

    let cursor = top
    const parentCenters: number[] = []

    if (parentIds.length) {
      for (const parentId of parentIds) {
        const subtree = place(parentId, depth + 1, cursor, depthLimit)
        parentCenters.push(subtree.center)
        cursor += Math.max(subtree.height, ROW_STEP)

        for (const spouseId of extraSpouseIds(parentId)) {
          if (placed.has(spouseId)) continue
          const spouse = personOf(spouseId)
          const spouseY = nextFreeY(depth + 1, PAD_Y + cursor)
          addNode(spouseId, depth + 1, spouseY)
          edges.push({
            id: `spouse:${parentId}:${spouseId}`,
            fromId: parentId,
            toId: spouseId,
            kind: 'spouse',
            branch: spouse.branch,
          })
          cursor = spouseY - PAD_Y + ROW_STEP
        }
      }
    }

    const parentHeight = Math.max(cursor - top, ROW_STEP)
    const desiredCenter =
      parentCenters.length === 2
        ? (parentCenters[0] + parentCenters[1]) / 2
        : parentCenters.length === 1
          ? parentCenters[0]
          : top + CARD_H / 2

    const selfY = nextFreeY(depth, PAD_Y + desiredCenter - CARD_H / 2)
    const self = addNode(id, depth, selfY)
    const center = self.y + self.height / 2
    addParentEdges(id, depth, 'parent')

    let blockBottom = Math.max(top + parentHeight, self.y + self.height - PAD_Y)
    const collaterals = siblingIds(id)
    if (collaterals.length) {
      let siblingTop = self.y + self.height + ROW_GAP
      for (const siblingId of collaterals) {
        if (placed.has(siblingId)) continue
        const siblingDepth = depth
        const siblingY = nextFreeY(siblingDepth, siblingTop)
        addNode(siblingId, siblingDepth, siblingY)
        addParentEdges(siblingId, siblingDepth, 'sibling')
        siblingTop = siblingY + ROW_STEP
        blockBottom = Math.max(blockBottom, siblingY + CARD_H - PAD_Y)
      }
    }

    return { center, height: Math.max(blockBottom - top, ROW_STEP) }
  }

  place('james', 0, 0, maxDepth)
  if (!placed.has('jenny')) {
    place('jenny', 1, 0, maxDepth)
  }

  const leftovers = [...familyGraph.people.values()]
    .filter((person) => !placed.has(person.id) && person.depth <= maxDepth)
    .sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name))

  for (const person of leftovers) {
    const depth = person.depth
    const columnNodes = nodes.filter((node) => node.depth === depth)
    const desiredY = columnNodes.length
      ? Math.max(...columnNodes.map((node) => node.y + node.height)) + ROW_GAP
      : PAD_Y
    addNode(person.id, depth, nextFreeY(depth, desiredY))
    addParentEdges(person.id, depth, person.depth === 0 ? 'parent' : 'sibling')
    for (const spouseId of person.spouses) {
      if (!placed.has(spouseId)) continue
      edges.push({
        id: `spouse:${person.id}:${spouseId}`,
        fromId: person.id,
        toId: spouseId,
        kind: 'spouse',
        branch: person.branch,
      })
    }
  }

  const maxX = nodes.reduce((max, node) => Math.max(max, node.x + node.width), 0)
  const maxY = nodes.reduce((max, node) => Math.max(max, node.y + node.height), 0)
  const deepest = nodes.reduce((max, node) => Math.max(max, node.depth), 0)

  const columns = Array.from({ length: deepest + 1 }, (_, depth) => ({
    depth,
    x: columnX(depth),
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

function childrenOf(id: string): string[] {
  const ids: string[] = []
  for (const person of familyGraph.people.values()) {
    if (person.fatherId === id || person.motherId === id) ids.push(person.id)
  }
  return ids
}

function finalizeLayout(nodes: LayoutNode[], edges: LayoutEdge[]): TreeLayout {
  const maxX = nodes.reduce((max, node) => Math.max(max, node.x + node.width), 0)
  const maxY = nodes.reduce((max, node) => Math.max(max, node.y + node.height), 0)
  const deepest = nodes.reduce((max, node) => Math.max(max, node.depth), 0)
  const columns = Array.from({ length: deepest + 1 }, (_, depth) => ({
    depth,
    x: columnX(depth),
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

export function buildTreeLayout(maxDepth = MAX_TREE_DEPTH): TreeLayout {
  const compactDepth = Math.min(4, maxDepth)
  const compact = buildCoreLayout(compactDepth)
  if (maxDepth <= compactDepth) return compact

  const nodes = compact.nodes.map((node) => ({ ...node }))
  const edges = compact.edges.map((edge) => ({ ...edge }))
  const placed = new Set(nodes.map((node) => node.id))
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  const addNode = (id: string, depth: number, y: number) => {
    const node: LayoutNode = {
      id,
      x: columnX(depth),
      y,
      width: CARD_W,
      height: CARD_H,
      depth,
    }
    nodes.push(node)
    nodeById.set(id, node)
    placed.add(id)
    return node
  }

  const packColumn = (depth: number, ids: string[]) => {
    const desired = ids
      .filter((id) => !placed.has(id) && familyGraph.people.has(id))
      .map((id) => {
        const childNodes = childrenOf(id)
          .map((childId) => nodeById.get(childId))
          .filter((node): node is LayoutNode => Boolean(node))
        const y = childNodes.length
          ? childNodes.reduce((sum, node) => sum + node.y, 0) / childNodes.length
          : PAD_Y
        return { id, y }
      })
      .sort((a, b) => a.y - b.y || a.id.localeCompare(b.id))

    let cursor = Number.NEGATIVE_INFINITY
    for (const item of desired) {
      const y = Math.max(item.y, cursor)
      addNode(item.id, depth, y)
      cursor = y + ROW_STEP
    }
  }

  for (let depth = compactDepth + 1; depth <= maxDepth; depth += 1) {
    const ids = [...familyGraph.people.values()]
      .filter((person) => person.depth === depth)
      .map((person) => person.id)
    packColumn(depth, ids)

    for (const person of familyGraph.people.values()) {
      if (person.depth !== depth) continue
      for (const spouseId of extraSpouseIds(person.id)) {
        if (placed.has(spouseId) || !placed.has(person.id)) continue
        const spouse = familyGraph.people.get(spouseId)
        const host = nodeById.get(person.id)
        if (!spouse || !host) continue
        const spouseDepth = Math.min(maxDepth, Math.max(depth, spouse.depth))
        let y = host.y + ROW_STEP
        while (
          nodes.some(
            (node) =>
              node.depth === spouseDepth &&
              boxesOverlap(
                {
                  id: spouseId,
                  x: columnX(spouseDepth),
                  y,
                  width: CARD_W,
                  height: CARD_H,
                  depth: spouseDepth,
                },
                node,
                8,
              ),
          )
        ) {
          y += ROW_STEP
        }
        addNode(spouseId, spouseDepth, y)
      }
    }
  }

  const leftovers = [...familyGraph.people.values()]
    .filter((person) => !placed.has(person.id) && person.depth <= maxDepth)
    .sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name))

  for (const person of leftovers) {
    const columnNodes = nodes.filter((node) => node.depth === person.depth)
    const desiredY = columnNodes.length
      ? Math.max(...columnNodes.map((node) => node.y + node.height)) + ROW_GAP
      : PAD_Y
    addNode(person.id, person.depth, desiredY)
  }

  for (const node of nodes) {
    const person = familyGraph.people.get(node.id)
    if (!person) continue
    for (const parentId of [person.fatherId, person.motherId]) {
      if (!parentId || !placed.has(parentId) || node.depth >= maxDepth) continue
      const edgeId = `parent:${node.id}:${parentId}`
      if (edges.some((edge) => edge.id === edgeId)) continue
      edges.push({
        id: edgeId,
        fromId: node.id,
        toId: parentId,
        kind: node.depth <= compactDepth ? 'parent' : 'parent',
        branch: familyGraph.people.get(parentId)?.branch ?? person.branch,
      })
    }
    for (const spouseId of person.spouses) {
      if (!placed.has(spouseId)) continue
      const edgeId = `spouse:${node.id}:${spouseId}`
      const reverseId = `spouse:${spouseId}:${node.id}`
      if (edges.some((edge) => edge.id === edgeId || edge.id === reverseId)) continue
      edges.push({
        id: edgeId,
        fromId: node.id,
        toId: spouseId,
        kind: 'spouse',
        branch: person.branch,
      })
    }
  }

  return finalizeLayout(nodes, edges)
}

export const treeLayout = buildTreeLayout(MAX_TREE_DEPTH)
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

import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})

try {
  const layoutMod = await server.ssrLoadModule('/src/lib/layout.ts')
  const familyMod = await server.ssrLoadModule('/src/lib/family.ts')
  const overlaps = layoutMod.findOverlaps(layoutMod.treeLayout)
  const nearOverlaps = layoutMod.findOverlaps(layoutMod.nearTreeLayout)
  const placed = new Set(layoutMod.treeLayout.nodes.map((node) => node.id))
  const documented = familyMod.peopleRecords.map((person) => person.id)
  const missingDocumented = documented.filter((id) => !placed.has(id))
  const missing = [...familyMod.familyGraph.people.keys()].filter((id) => !placed.has(id))
  if (nearOverlaps.length) overlaps.push(...nearOverlaps)
  const patriots = familyMod.familyGraph.patriotIds
  const deepest = layoutMod.treeLayout.nodes.reduce(
    (max, node) => Math.max(max, node.depth),
    0,
  )

  console.log(
    JSON.stringify(
      {
        documented: documented.length,
        nodes: layoutMod.treeLayout.nodes.length,
        edges: layoutMod.treeLayout.edges.length,
        width: Math.round(layoutMod.treeLayout.width),
        height: Math.round(layoutMod.treeLayout.height),
        deepest,
        overlaps,
        missingDocumented,
        missing,
        patriots,
      },
      null,
      2,
    ),
  )

  const nodesById = new Map(layoutMod.treeLayout.nodes.map((node) => [node.id, node]))
  const james = nodesById.get('james')
  const scott = nodesById.get('scott-alan-friedman')
  const jenny = nodesById.get('jenny')
  const paternalLeft = layoutMod.treeLayout.nodes
    .filter((node) => familyMod.familyGraph.people.get(node.id)?.side === 'paternal')
    .every((node) => james && node.x < james.x)
  const maternalRight = layoutMod.treeLayout.nodes
    .filter((node) => familyMod.familyGraph.people.get(node.id)?.side === 'maternal')
    .every((node) => james && node.x > james.x)
  const centered = Boolean(james && scott && jenny && scott.x < james.x && jenny.x > james.x)

  console.log(
    JSON.stringify(
      {
        paternalLeft,
        maternalRight,
        centered,
      },
      null,
      2,
    ),
  )

  if (
    overlaps.length ||
    missing.length ||
    missingDocumented.length ||
    documented.length !== 188 ||
    !paternalLeft ||
    !maternalRight ||
    !centered
  ) {
    process.exitCode = 1
  }
} finally {
  await server.close()
}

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
  const missing = [...familyMod.familyGraph.people.keys()].filter((id) => !placed.has(id))
  if (nearOverlaps.length) overlaps.push(...nearOverlaps)
  const patriots = familyMod.familyGraph.patriotIds

  console.log(
    JSON.stringify(
      {
        nodes: layoutMod.treeLayout.nodes.length,
        edges: layoutMod.treeLayout.edges.length,
        width: Math.round(layoutMod.treeLayout.width),
        height: Math.round(layoutMod.treeLayout.height),
        overlaps,
        missing,
        patriots,
      },
      null,
      2,
    ),
  )

  if (overlaps.length || missing.length) {
    process.exitCode = 1
  }
} finally {
  await server.close()
}

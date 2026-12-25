import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NotesPanel } from './components/NotesPanel'
import { OverlaySheet } from './components/OverlaySheet'
import { PatriotsPanel } from './components/PatriotsPanel'
import { PersonSheet } from './components/PersonSheet'
import { ScopePanel } from './components/ScopePanel'
import { SearchPanel } from './components/SearchPanel'
import { TopBar } from './components/TopBar'
import { TreeCanvas } from './components/TreeCanvas'
import { ZoomControls } from './components/ZoomControls'
import { usePanZoom } from './hooks/usePanZoom'
import {
  boundsForDepths,
  MAX_TREE_DEPTH,
  nearTreeLayout,
  nodeMap,
  treeLayout,
} from './lib/layout'
import {
  cameraForNode,
  fitBox,
  homeCamera,
  MIN_SCALE,
  zoomAt,
} from './lib/camera'
import { familyGraph } from './lib/family'
import type { Camera, OverlayKind, TreeLayout } from './types'

export default function App() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [expanded, setExpanded] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const layout: TreeLayout = expanded ? treeLayout : nearTreeLayout
  const [camera, setCamera] = useState<Camera>(() =>
    homeCamera(nearTreeLayout.nodes, window.innerWidth, window.innerHeight, 72),
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [overlay, setOverlay] = useState<OverlayKind>(null)
  const nodes = useMemo(() => nodeMap(layout), [layout])
  const pendingFocus = useRef<string | null>(null)

  const headerH = 64

  const selectPerson = useCallback(
    (id: string) => {
      setOverlay(null)
      const needsFull = !nearTreeLayout.nodes.some((node) => node.id === id)
      if (needsFull && !expanded) {
        pendingFocus.current = id
        setExpanded(true)
        setSelectedId(id)
        return
      }
      setSelectedId(id)
      const node = nodes.get(id)
      if (!node) return
      const mobile = size.w < 900
      const scale = Math.max(camera.scale, mobile ? 0.92 : 0.95)
      const target = cameraForNode(
        node,
        size.w,
        size.h,
        Math.min(scale, 1.15),
        mobile ? -size.h * 0.28 : 0,
        mobile ? 0 : -220,
      )
      animateRef.current?.(target)
    },
    [camera.scale, expanded, nodes, size.h, size.w],
  )

  const animateRef = useRef<((camera: Camera, duration?: number) => void) | null>(null)

  const pan = usePanZoom({
    camera,
    setCamera,
    onTapEmpty: () => {
      setSelectedId(null)
    },
    onInteract: () => setInteracted(true),
  })
  animateRef.current = pan.animateTo

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOverlay(null)
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const prevent = (event: WheelEvent) => event.preventDefault()
    el.addEventListener('wheel', prevent, { passive: false })
    return () => el.removeEventListener('wheel', prevent)
  }, [])

  useEffect(() => {
    if (expanded || !interacted) return
    const visibleRight = (size.w - camera.x) / camera.scale
    if (visibleRight > nearTreeLayout.width - 36) {
      pendingFocus.current = selectedId ?? 'jenny'
      setExpanded(true)
    }
  }, [camera, expanded, interacted, selectedId, size.w])

  useEffect(() => {
    if (!expanded || !pendingFocus.current) return
    const id = pendingFocus.current
    pendingFocus.current = null
    const node = nodeMap(treeLayout).get(id)
    if (!node) return
    const mobile = size.w < 900
    setCamera(
      cameraForNode(
        node,
        size.w,
        size.h,
        mobile ? 0.92 : 0.9,
        mobile && selectedId ? -size.h * 0.28 : 0,
        mobile ? 0 : selectedId ? -220 : 0,
      ),
    )
  }, [expanded, selectedId, size.h, size.w])

  const goHome = () => {
    setExpanded(false)
    setInteracted(false)
    setSelectedId(null)
    pan.animateTo(homeCamera(nearTreeLayout.nodes, size.w, size.h, headerH))
  }

  const goFit = () => {
    setExpanded(true)
    const box = boundsForDepths(0, MAX_TREE_DEPTH, treeLayout)
    pan.animateTo(
      fitBox(
        box,
        size.w,
        size.h,
        { top: headerH + 36, right: 24, bottom: 88, left: 24 },
        MIN_SCALE,
        1,
      ),
    )
  }

  const zoomBy = (factor: number) => {
    pan.animateTo(zoomAt(camera, size.w / 2, size.h / 2, camera.scale * factor), 240)
  }

  const jump = (id: string) => {
    setOverlay(null)
    selectPerson(id)
  }

  const selected = selectedId ? familyGraph.people.get(selectedId) ?? null : null
  const sheetOpen = Boolean(selected || overlay)

  return (
    <div className="app-shell" ref={viewportRef}>
      <TreeCanvas
        layout={layout}
        camera={camera}
        selectedId={selectedId}
        onSelect={selectPerson}
        bind={pan.bind}
      />
      <TopBar
        overlay={overlay}
        onSearch={() => setOverlay(overlay === 'search' ? null : 'search')}
        onOverlay={setOverlay}
      />
      {sheetOpen ? null : (
        <ZoomControls
          onZoomIn={() => zoomBy(1.18)}
          onZoomOut={() => zoomBy(0.84)}
          onFit={goFit}
          onHome={goHome}
        />
      )}
      {selected ? (
        <PersonSheet
          person={selected}
          onClose={() => setSelectedId(null)}
          onJump={jump}
        />
      ) : null}
      {overlay === 'search' ? (
        <OverlaySheet title="Search" onClose={() => setOverlay(null)}>
          <SearchPanel onJump={jump} />
        </OverlaySheet>
      ) : null}
      {overlay === 'scope' ? (
        <OverlaySheet title="Pedigree scope" onClose={() => setOverlay(null)}>
          <ScopePanel onJump={jump} />
        </OverlaySheet>
      ) : null}
      {overlay === 'patriots' ? (
        <OverlaySheet title="Revolutionary War Patriots" onClose={() => setOverlay(null)}>
          <PatriotsPanel onJump={jump} />
        </OverlaySheet>
      ) : null}
      {overlay === 'notes' ? (
        <OverlaySheet title="Dinner notes" onClose={() => setOverlay(null)}>
          <NotesPanel />
        </OverlaySheet>
      ) : null}
    </div>
  )
}

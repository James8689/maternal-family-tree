import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { InterestingPanel } from './components/InterestingPanel'
import { NotesPanel } from './components/NotesPanel'
import { OverlaySheet } from './components/OverlaySheet'
import { PatriotsPanel } from './components/PatriotsPanel'
import { PersonSheet } from './components/PersonSheet'
import { ScopePanel } from './components/ScopePanel'
import { SearchPanel } from './components/SearchPanel'
import { SideJumps } from './components/SideJumps'
import { TopBar } from './components/TopBar'
import { TreeCanvas } from './components/TreeCanvas'
import { ViewToggle } from './components/ViewToggle'
import { ZoomControls } from './components/ZoomControls'
import { usePanZoom } from './hooks/usePanZoom'
import { boundsForDepths, MAX_TREE_DEPTH, nodeMap, treeLayout } from './lib/layout'
import { cameraForNode, fitBox, homeCamera, MIN_SCALE, sideCamera, zoomAt } from './lib/camera'
import { familyGraph } from './lib/family'
import type { AppView, Camera, OverlayKind } from './types'

export default function App() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [camera, setCamera] = useState<Camera>(() =>
    homeCamera(treeLayout.nodes, window.innerWidth, window.innerHeight, 108),
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [overlay, setOverlay] = useState<OverlayKind>(null)
  const [view, setView] = useState<AppView>('tree')
  const nodes = useMemo(() => nodeMap(treeLayout), [])

  const headerH = 108

  const selectPerson = useCallback(
    (id: string) => {
      setView('tree')
      setOverlay(null)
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
    [camera.scale, nodes, size.h, size.w],
  )

  const animateRef = useRef<((camera: Camera, duration?: number) => void) | null>(null)

  const pan = usePanZoom({
    camera,
    setCamera,
    onTapEmpty: () => {
      setSelectedId(null)
    },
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
        setView('tree')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const blockGesture = (event: Event) => event.preventDefault()
    document.addEventListener('gesturestart', blockGesture)
    document.addEventListener('gesturechange', blockGesture)
    document.addEventListener('gestureend', blockGesture)
    return () => {
      document.removeEventListener('gesturestart', blockGesture)
      document.removeEventListener('gesturechange', blockGesture)
      document.removeEventListener('gestureend', blockGesture)
    }
  }, [])

  const goHome = () => {
    setSelectedId(null)
    pan.animateTo(homeCamera(treeLayout.nodes, size.w, size.h, headerH))
  }

  const goDad = () => {
    setSelectedId(null)
    pan.animateTo(sideCamera(treeLayout.nodes, 'paternal', size.w, size.h, headerH))
  }

  const goMom = () => {
    setSelectedId(null)
    pan.animateTo(sideCamera(treeLayout.nodes, 'maternal', size.w, size.h, headerH))
  }

  const goFit = () => {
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

  const changeView = (next: AppView) => {
    setView(next)
    setOverlay(null)
    if (next === 'interesting') setSelectedId(null)
  }

  const selected = selectedId ? familyGraph.people.get(selectedId) ?? null : null
  const sheetOpen = Boolean(selected || overlay)
  const interestingOpen = view === 'interesting'

  return (
    <div className={interestingOpen ? 'app-shell is-interesting' : 'app-shell'} ref={viewportRef}>
      <TreeCanvas
        layout={treeLayout}
        camera={camera}
        selectedId={selectedId}
        onSelect={selectPerson}
        bind={pan.bind}
      />
      <TopBar
        overlay={overlay}
        onSearch={() => {
          setView('tree')
          setOverlay(overlay === 'search' ? null : 'search')
        }}
        onOverlay={(kind) => {
          setView('tree')
          setOverlay(kind)
        }}
      />
      <ViewToggle view={view} onChange={changeView} />
      {interestingOpen ? (
        <InterestingPanel onViewOnTree={jump} />
      ) : null}
      {sheetOpen || interestingOpen ? null : (
        <>
          <SideJumps onDad={goDad} onCenter={goHome} onMom={goMom} />
          <ZoomControls
            onZoomIn={() => zoomBy(1.18)}
            onZoomOut={() => zoomBy(0.84)}
            onFit={goFit}
            onHome={goHome}
          />
        </>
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

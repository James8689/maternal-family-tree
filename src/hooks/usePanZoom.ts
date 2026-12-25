import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react'
import type { Camera } from '../types'
import {
  clampScale,
  easeOutCubic,
  lerpCamera,
  zoomAt,
} from '../lib/camera'

interface Options {
  camera: Camera
  setCamera: (camera: Camera) => void
  onTapEmpty?: () => void
  onInteract?: () => void
}

interface PointerSample {
  id: number
  x: number
  y: number
}

const TAP_SLOP = 9
const DOUBLE_TAP_MS = 280

export function usePanZoom({ camera, setCamera, onTapEmpty, onInteract }: Options) {
  const cameraRef = useRef(camera)
  cameraRef.current = camera
  const pointers = useRef(new Map<number, PointerSample>())
  const gesture = useRef({
    mode: 'none' as 'none' | 'pan' | 'pinch' | 'pending',
    startX: 0,
    startY: 0,
    origin: camera,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0,
    vy: 0,
    moved: false,
    pinchDist: 0,
    pinchScale: 1,
    pinchMidX: 0,
    pinchMidY: 0,
  })
  const lastTap = useRef({ t: 0, x: 0, y: 0 })
  const anim = useRef<number | null>(null)
  const inertia = useRef<number | null>(null)
  const [isGesturing, setIsGesturing] = useState(false)

  const stopMotion = useCallback(() => {
    if (anim.current) cancelAnimationFrame(anim.current)
    if (inertia.current) cancelAnimationFrame(inertia.current)
    anim.current = null
    inertia.current = null
  }, [])

  const animateTo = useCallback(
    (target: Camera, duration = 520) => {
      stopMotion()
      const from = { ...cameraRef.current }
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        setCamera(lerpCamera(from, target, easeOutCubic(t)))
        if (t < 1) anim.current = requestAnimationFrame(tick)
        else anim.current = null
      }
      anim.current = requestAnimationFrame(tick)
    },
    [setCamera, stopMotion],
  )

  useEffect(() => () => stopMotion(), [stopMotion])

  const midpoint = () => {
    const pts = [...pointers.current.values()]
    if (pts.length < 2) return null
    return {
      x: (pts[0].x + pts[1].x) / 2,
      y: (pts[0].y + pts[1].y) / 2,
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
    }
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    stopMotion()
    pointers.current.set(event.pointerId, {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    })
    setIsGesturing(true)

    if (pointers.current.size === 2) {
      const mid = midpoint()
      if (!mid) return
      gesture.current.mode = 'pinch'
      gesture.current.pinchDist = mid.dist
      gesture.current.pinchScale = cameraRef.current.scale
      gesture.current.pinchMidX = mid.x
      gesture.current.pinchMidY = mid.y
      gesture.current.moved = true
      return
    }

    gesture.current.mode = 'pending'
    gesture.current.startX = event.clientX
    gesture.current.startY = event.clientY
    gesture.current.lastX = event.clientX
    gesture.current.lastY = event.clientY
    gesture.current.lastT = performance.now()
    gesture.current.origin = { ...cameraRef.current }
    gesture.current.moved = false
    gesture.current.vx = 0
    gesture.current.vy = 0
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    })

    if (pointers.current.size >= 2) {
      const mid = midpoint()
      if (!mid || gesture.current.pinchDist <= 0) return
      gesture.current.mode = 'pinch'
      onInteract?.()
      const nextScale = clampScale(
        gesture.current.pinchScale * (mid.dist / gesture.current.pinchDist),
      )
      const zoomed = zoomAt(cameraRef.current, mid.x, mid.y, nextScale)
      const dx = mid.x - gesture.current.pinchMidX
      const dy = mid.y - gesture.current.pinchMidY
      gesture.current.pinchMidX = mid.x
      gesture.current.pinchMidY = mid.y
      setCamera({
        scale: zoomed.scale,
        x: zoomed.x + dx,
        y: zoomed.y + dy,
      })
      return
    }

    const dx = event.clientX - gesture.current.startX
    const dy = event.clientY - gesture.current.startY
    if (gesture.current.mode === 'pending' && Math.hypot(dx, dy) > TAP_SLOP) {
      gesture.current.mode = 'pan'
      gesture.current.moved = true
      onInteract?.()
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (gesture.current.mode !== 'pan') return

    const now = performance.now()
    const dt = Math.max(8, now - gesture.current.lastT)
    gesture.current.vx = (event.clientX - gesture.current.lastX) / dt
    gesture.current.vy = (event.clientY - gesture.current.lastY) / dt
    gesture.current.lastX = event.clientX
    gesture.current.lastY = event.clientY
    gesture.current.lastT = now

    setCamera({
      ...gesture.current.origin,
      x: gesture.current.origin.x + dx,
      y: gesture.current.origin.y + dy,
    })
  }

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size === 1) {
      const remaining = [...pointers.current.values()][0]
      gesture.current.mode = 'pan'
      gesture.current.startX = remaining.x
      gesture.current.startY = remaining.y
      gesture.current.origin = { ...cameraRef.current }
      gesture.current.moved = true
      return
    }
    if (pointers.current.size > 0) return

    setIsGesturing(false)
    const wasTap = gesture.current.mode === 'pending' && !gesture.current.moved
    const wasPan = gesture.current.mode === 'pan'
    gesture.current.mode = 'none'

    if (wasTap) {
      const now = performance.now()
      const dt = now - lastTap.current.t
      const dist = Math.hypot(
        event.clientX - lastTap.current.x,
        event.clientY - lastTap.current.y,
      )
      if (dt < DOUBLE_TAP_MS && dist < 28) {
        const next = zoomAt(
          cameraRef.current,
          event.clientX,
          event.clientY,
          cameraRef.current.scale * 1.45,
        )
        animateTo(next, 280)
        lastTap.current = { t: 0, x: 0, y: 0 }
        return
      }
      lastTap.current = { t: now, x: event.clientX, y: event.clientY }
      const tappedCard = (event.target as HTMLElement | null)?.closest('.person-card')
      if (!tappedCard) onTapEmpty?.()
      return
    }

    if (wasPan) {
      let vx = gesture.current.vx * 16
      let vy = gesture.current.vy * 16
      const step = () => {
        vx *= 0.92
        vy *= 0.92
        if (Math.hypot(vx, vy) < 0.15) {
          inertia.current = null
          return
        }
        setCamera({
          ...cameraRef.current,
          x: cameraRef.current.x + vx,
          y: cameraRef.current.y + vy,
        })
        inertia.current = requestAnimationFrame(step)
      }
      inertia.current = requestAnimationFrame(step)
    }
  }

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    stopMotion()
    onInteract?.()
    const factor = event.deltaY > 0 ? 0.92 : 1.08
    setCamera(
      zoomAt(
        cameraRef.current,
        event.clientX,
        event.clientY,
        cameraRef.current.scale * factor,
      ),
    )
  }

  return {
    isGesturing,
    animateTo,
    stopMotion,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onWheel,
    },
  }
}

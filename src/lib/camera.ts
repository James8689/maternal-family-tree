import type { Camera, LayoutNode } from '../types'

export const MIN_SCALE = 0.22
export const MAX_SCALE = 1.8

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampScale(scale: number): number {
  return clamp(scale, MIN_SCALE, MAX_SCALE)
}

export function screenToWorld(
  camera: Camera,
  screenX: number,
  screenY: number,
): { x: number; y: number } {
  return {
    x: (screenX - camera.x) / camera.scale,
    y: (screenY - camera.y) / camera.scale,
  }
}

export function wheelZoomFactor(deltaY: number, deltaMode = 0): number {
  const pixels = deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 800 : deltaY
  const clamped = Math.max(-80, Math.min(80, pixels))
  const factor = Math.exp(-clamped * 0.0015)
  return Math.max(0.9, Math.min(1.1, factor))
}

export function zoomAt(
  camera: Camera,
  screenX: number,
  screenY: number,
  nextScale: number,
): Camera {
  const scale = clampScale(nextScale)
  const world = screenToWorld(camera, screenX, screenY)
  return {
    scale,
    x: screenX - world.x * scale,
    y: screenY - world.y * scale,
  }
}

export function fitBox(
  box: { x: number; y: number; width: number; height: number },
  viewW: number,
  viewH: number,
  padding: { top: number; right: number; bottom: number; left: number },
  minScale = MIN_SCALE,
  maxScale = 1.05,
): Camera {
  const availW = Math.max(80, viewW - padding.left - padding.right)
  const availH = Math.max(80, viewH - padding.top - padding.bottom)
  const scale = clamp(
    Math.min(availW / Math.max(box.width, 1), availH / Math.max(box.height, 1)),
    minScale,
    maxScale,
  )
  return {
    scale,
    x: padding.left + (availW - box.width * scale) / 2 - box.x * scale,
    y: padding.top + (availH - box.height * scale) / 2 - box.y * scale,
  }
}

export function cameraForNode(
  node: LayoutNode,
  viewW: number,
  viewH: number,
  scale: number,
  offsetY = 0,
  offsetX = 0,
): Camera {
  const cx = node.x + node.width / 2
  const cy = node.y + node.height / 2
  return {
    scale,
    x: viewW / 2 + offsetX - cx * scale,
    y: viewH / 2 + offsetY - cy * scale,
  }
}

function frameNodes(
  framed: LayoutNode[],
  viewW: number,
  viewH: number,
  headerH: number,
  minScale: number,
  maxScale: number,
): Camera {
  const minX = Math.min(...framed.map((node) => node.x))
  const minY = Math.min(...framed.map((node) => node.y))
  const maxX = Math.max(...framed.map((node) => node.x + node.width))
  const maxY = Math.max(...framed.map((node) => node.y + node.height))
  const mobile = viewW < 760
  const usableTop = headerH + 64
  return fitBox(
    { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
    viewW,
    viewH,
    {
      top: usableTop,
      right: mobile ? 18 : 36,
      bottom: mobile ? 168 : 72,
      left: mobile ? 18 : 36,
    },
    minScale,
    maxScale,
  )
}

export function homeCamera(
  nodes: LayoutNode[],
  viewW: number,
  viewH: number,
  headerH: number,
): Camera {
  const ids = new Set(['james', 'clayton-friedman', 'scott-alan-friedman', 'jenny'])
  const framed = nodes.filter((node) => ids.has(node.id))
  const mobile = viewW < 760
  return frameNodes(framed.length ? framed : nodes, viewW, viewH, headerH, mobile ? 0.4 : 0.52, 0.86)
}

export function sideCamera(
  nodes: LayoutNode[],
  side: 'paternal' | 'maternal',
  viewW: number,
  viewH: number,
  headerH: number,
): Camera {
  const mobile = viewW < 760
  const maxDepth = mobile ? 2 : 4
  const framed = nodes.filter(
    (node) =>
      node.id === 'james' ||
      (node.side === side && node.depth <= maxDepth),
  )
  return frameNodes(framed.length ? framed : nodes, viewW, viewH, headerH, mobile ? 0.36 : 0.46, 0.78)
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

export function lerpCamera(from: Camera, to: Camera, t: number): Camera {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    scale: from.scale + (to.scale - from.scale) * t,
  }
}

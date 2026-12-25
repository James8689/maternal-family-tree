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

export function homeCamera(
  nodes: LayoutNode[],
  viewW: number,
  viewH: number,
  headerH: number,
): Camera {
  const jenny = nodes.find((node) => node.id === 'jenny') ?? nodes[0]
  const framed = nodes.filter((node) => node.depth <= (viewW < 760 ? 3 : 4))
  const minX = Math.min(...framed.map((node) => node.x))
  const minY = Math.min(...framed.map((node) => node.y))
  const maxX = Math.max(...framed.map((node) => node.x + node.width))
  const maxY = Math.max(...framed.map((node) => node.y + node.height))
  const boxH = maxY - minY
  const mobile = viewW < 760
  const usableTop = headerH + 64
  const usableH = viewH - usableTop - (mobile ? 168 : 56)

  if (!mobile) {
    const fitted = fitBox(
      { x: minX, y: minY, width: maxX - minX, height: boxH },
      viewW,
      viewH,
      { top: usableTop, right: 168, bottom: 56, left: 36 },
      0.62,
      0.86,
    )
    fitted.x += 112
    return fitted
  }

  const scale = clamp(Math.min(0.64, usableH / boxH), 0.56, 0.68)
  const x = 14 - (jenny.x - 6) * scale
  const y =
    boxH * scale <= usableH
      ? usableTop + (usableH - boxH * scale) / 2 - minY * scale
      : usableTop - minY * scale
  return { x, y, scale }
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

import type { LayoutNode } from '../types'

export function parentCurve(child: LayoutNode, parent: LayoutNode): string {
  const parentOnRight = parent.x >= child.x
  const x1 = parentOnRight ? child.x + child.width : child.x
  const y1 = child.y + child.height / 2
  const x2 = parentOnRight ? parent.x : parent.x + parent.width
  const y2 = parent.y + parent.height / 2
  const dx = Math.max(42, Math.abs(x2 - x1) * 0.52)
  if (parentOnRight) {
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
  }
  return `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`
}

export function spouseCurve(a: LayoutNode, b: LayoutNode): string {
  const left = a.y <= b.y ? a : b
  const right = a.y <= b.y ? b : a
  const x1 = left.x + left.width / 2
  const y1 = left.y + left.height
  const x2 = right.x + right.width / 2
  const y2 = right.y
  const mid = (y1 + y2) / 2
  return `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`
}

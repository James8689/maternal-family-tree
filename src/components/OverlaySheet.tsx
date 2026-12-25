import type { ReactNode } from 'react'

interface OverlaySheetProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export function OverlaySheet({ title, onClose, children }: OverlaySheetProps) {
  return (
    <div
      className="sheet-layer"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
    >
      <button type="button" className="sheet-backdrop" aria-label={`Close ${title}`} onClick={onClose} />
      <div className="overlay-sheet">
        <div className="overlay-sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>
        <div className="overlay-sheet-body">{children}</div>
      </div>
    </div>
  )
}

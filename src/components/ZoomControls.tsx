interface ZoomControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onHome: () => void
}

export function ZoomControls({ onZoomIn, onZoomOut, onFit, onHome }: ZoomControlsProps) {
  return (
    <div className="zoom-controls">
      <button type="button" onClick={onZoomIn} aria-label="Zoom in">
        +
      </button>
      <button type="button" onClick={onZoomOut} aria-label="Zoom out">
        −
      </button>
      <button type="button" onClick={onFit} aria-label="Fit tree">
        Fit
      </button>
      <button type="button" onClick={onHome} aria-label="Home view">
        Home
      </button>
    </div>
  )
}

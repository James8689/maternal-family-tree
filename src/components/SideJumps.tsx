interface SideJumpsProps {
  onDad: () => void
  onCenter: () => void
  onMom: () => void
}

export function SideJumps({ onDad, onCenter, onMom }: SideJumpsProps) {
  return (
    <div className="side-jumps" role="group" aria-label="Jump to a side of the tree">
      <button type="button" onClick={onDad}>
        ← Dad&apos;s Side
      </button>
      <button type="button" onClick={onCenter}>
        Center
      </button>
      <button type="button" onClick={onMom}>
        Mom&apos;s Side →
      </button>
    </div>
  )
}

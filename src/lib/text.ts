const DASHES = /[\u2012\u2013\u2014\u2015]/g

export function cleanProse(value: string | undefined | null): string {
  if (!value) return ''
  return value.replace(DASHES, ', ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',')
}

export function cardName(name: string, placeholder: boolean): string {
  const cleaned = cleanProse(name)
  if (cleaned.toLowerCase().startsWith('unknown father')) return 'Unknown Father'
  if (cleaned.toLowerCase().startsWith('unknown mother')) return 'Unknown Mother'
  if (placeholder) return 'Unknown Parent'
  return cleaned
}

export function lifespanLabel(lifespan: string, birth: string, death: string): string {
  const cleaned = cleanProse(lifespan).trim()
  if (cleaned) return cleaned
  if (birth && death) return `${cleanProse(birth)} to ${cleanProse(death)}`
  if (birth) return cleanProse(birth)
  if (death) return cleanProse(death)
  return 'Dates unknown'
}

export function statusLabel(status: string): string {
  if (status === 'confirmed') return 'Confirmed'
  if (status === 'probable') return 'Probable'
  if (status === 'candidate') return 'Candidate'
  return status
}

export function branchLabel(branch: string): string {
  switch (branch) {
    case 'core':
      return 'Core family'
    case 'gulick':
      return 'Gulick'
    case 'hancock':
      return 'Hancock'
    case 'jones':
      return 'Jones'
    case 'miller':
      return 'Miller'
    case 'vega':
      return 'Vega'
    default:
      return branch
  }
}

export function generationTitle(depth: number): string {
  switch (depth) {
    case 0:
      return 'You'
    case 1:
      return 'Mother'
    case 2:
      return 'Grandparents'
    case 3:
      return 'Great-Grandparents'
    case 4:
      return '2nd Great-Grandparents'
    case 5:
      return '3rd Great-Grandparents'
    case 6:
      return '4th Great-Grandparents'
    case 7:
      return '5th Great-Grandparents'
    case 8:
      return '6th Great-Grandparents'
    case 9:
      return '7th Great-Grandparents'
    case 10:
      return '8th Great-Grandparents'
    case 11:
      return '9th Great-Grandparents'
    case 12:
      return '1625'
    default:
      return `Generation ${depth}`
  }
}

export function generationHeader(depth: number): string {
  if (depth === 0) return 'Start · James'
  if (depth === 12) return 'Gen 12 · 1625'
  return `Gen ${depth} · ${generationTitle(depth)}`
}

export function sourceTypeLabel(type: string): string {
  return type
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

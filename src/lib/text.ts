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

export function cardLifespan(lifespan: string, birth: string, death: string): string {
  const label = lifespanLabel(lifespan, birth, death)
  const born = label.match(/^Born ([A-Za-z]+ \d{1,2}, \d{4}|\d{4})/)
  if (born && /living/i.test(label)) return `Born ${born[1]}`
  return label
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
    case 'varela':
      return 'Varela'
    case 'friedman':
      return 'Friedman'
    case 'walden':
      return 'Walden'
    case 'grieco':
      return 'Grieco'
    case 'sidgmor':
      return 'Sidgmor'
    case 'bowman':
      return 'Bowman'
    case 'regan':
      return 'Regan'
    case 'wolfsheim':
      return 'Wolfsheim'
    case 'starr':
      return 'Starr'
    case 'strauss':
      return 'Strauss'
    case 'scales':
      return 'Scales'
    case 'rhoades':
      return 'Rhoades'
    default:
      return branch ? branch.charAt(0).toUpperCase() + branch.slice(1) : branch
  }
}

function ordinal(value: number): string {
  const mod100 = value % 100
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`
  switch (value % 10) {
    case 1:
      return `${value}st`
    case 2:
      return `${value}nd`
    case 3:
      return `${value}rd`
    default:
      return `${value}th`
  }
}

export function generationTitle(depth: number, side: 'center' | 'maternal' | 'paternal' = 'maternal'): string {
  if (depth === 0) return 'You'
  if (side === 'paternal') {
    if (depth === 1) return 'Father'
    if (depth === 2) return 'Grandparents'
    if (depth === 3) return 'Great-Grandparents'
    if (depth > 3) return `${ordinal(depth - 2)} Great-Grandparents`
    return `Generation ${depth}`
  }
  if (depth === 1) return 'Mother'
  if (depth === 2) return 'Grandparents'
  if (depth === 3) return 'Great-Grandparents'
  if (depth > 3) return `${ordinal(depth - 2)} Great-Grandparents`
  return `Generation ${depth}`
}

export function generationHeader(depth: number, side: 'center' | 'maternal' | 'paternal' = 'maternal'): string {
  if (depth === 0 || side === 'center') return 'Center · James'
  if (side === 'paternal') return `Dad Gen ${depth} · ${generationTitle(depth, 'paternal')}`
  return `Mom Gen ${depth} · ${generationTitle(depth, 'maternal')}`
}

export function displayRelation(relation: string | undefined, depth: number): string {
  const cleaned = cleanProse(relation)
  if (!cleaned) return ''
  if (/^(?:\d+(?:st|nd|rd|th) )?Great Grandparent$/i.test(cleaned)) {
    return generationTitle(depth).replace(/Grandparents$/, 'Grandparent')
  }
  return cleaned
}

export function sourceTypeLabel(type: string): string {
  return type
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

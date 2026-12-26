export type VerificationStatus = 'confirmed' | 'probable' | 'candidate'

export type FamilyBranch =
  | 'core'
  | 'gulick'
  | 'hancock'
  | 'jones'
  | 'miller'
  | 'varela'
  | 'friedman'
  | 'walden'
  | 'grieco'
  | 'sidgmor'
  | 'bowman'
  | 'regan'
  | 'wolfsheim'
  | 'starr'
  | 'strauss'
  | 'scales'
  | 'rhoades'

export type FamilySide = 'center' | 'maternal' | 'paternal'

export interface SourceLink {
  title: string
  type: string
  url: string
  proves: string
}

export interface PersonRecord {
  id: string
  name: string
  lifespan: string
  birth: string
  death: string
  places: string
  generation?: number
  relation?: string
  branch: FamilyBranch | string
  status: VerificationStatus | string
  bio: string
  sources: SourceLink[]
  parents: string[]
  spouses: string[]
  children: string[]
  isPatriot?: boolean
  patriotNote?: string
  highlightTag?: string
}

export interface CorrectionNote {
  title: string
  summary: string
}

export interface DinnerQuestion {
  priority: string
  question: string
  why: string
}

export interface FamilyTreeData {
  generated_at_pt: string
  summary: {
    total_people: number
    generations: number
    earliest_year: number
    confirmed: number
    probable: number
    candidate: number
    revolutionary_war_patriots: number
    total_source_links: number
    paternal_generations?: number
    maternal_generations?: number
  }
  corrections: CorrectionNote[]
  dinner_questions: DinnerQuestion[]
  people: PersonRecord[]
  notes: string[]
}

export interface TreePerson extends PersonRecord {
  isPlaceholder: boolean
  isUnknownNamed: boolean
  depth: number
  side: FamilySide
  fatherId: string | null
  motherId: string | null
}

export interface LayoutNode {
  id: string
  x: number
  y: number
  width: number
  height: number
  depth: number
  side: FamilySide
}

export interface LayoutEdge {
  id: string
  fromId: string
  toId: string
  kind: 'parent' | 'spouse' | 'sibling'
  branch: string
}

export interface TreeLayout {
  nodes: LayoutNode[]
  edges: LayoutEdge[]
  width: number
  height: number
  columns: { depth: number; x: number; label: string; side: FamilySide }[]
}

export interface Camera {
  x: number
  y: number
  scale: number
}

export type OverlayKind = 'scope' | 'patriots' | 'notes' | 'search' | null

export type AppView = 'tree' | 'interesting'

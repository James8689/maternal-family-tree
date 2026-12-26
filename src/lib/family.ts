import raw from '../data/familyTree.json'
import type {
  FamilySide,
  FamilyTreeData,
  PersonRecord,
  TreePerson,
} from '../types'
import { cleanProse } from './text'

export const familyData = raw as FamilyTreeData

const FEMALE_HINTS = [
  'mother',
  'mrs.',
  'mrs ',
  'mary',
  'martha',
  'jane',
  'nancy',
  'charity',
  'lettitia',
  'amanda',
  'ora ',
  'rhoma',
  'nellie',
  'myrna',
  'jenny',
  'claudia',
  'dorothy',
  'helen',
  'gladys',
  'annie',
  'elizabeth',
  'eliza',
  'ella',
  'josephine',
  'bridget',
  'carol',
  'carolyn',
  'jeanne',
  'sophie',
  'carley',
  'ellen',
  'eleanor',
  'margaret',
  'drucilla',
  'ivy',
  'hannah',
  'sarah',
  'sallie',
  'agnes',
  'susannah',
  'magdalena',
  'ranscha',
  'jacomyntie',
  'geertruijd',
  'cynthia',
  'rachael',
  'rachel',
  'priscilla',
  'vanity',
  'matilda',
  'peggy',
]

const MALE_HINTS = [
  'father',
  'mr.',
  'mr ',
  'james',
  'clayton',
  'scott',
  'roger',
  'joseph',
  'emanuel',
  'pasquale',
  'ronald',
  'jim',
  'john',
  'william',
  'george',
  'samuel',
  'thomas',
  'martin',
  'robert',
  'herman',
  'sylvan',
  'louis',
  'emil',
  'halsey',
  'richard',
  'david',
  'aaron',
  'benjamin',
  'green',
  'zachariah',
  'ferdinand',
  'hendrick',
  'jochem',
  'johannes',
  'uriah',
  'aquilla',
  'garrett',
  'silas',
  'jeremiah',
  'doctor',
  'estel',
  'hector',
  'victor',
  'ramon',
  'cornelius',
  'johann',
  'tidence',
  'allan',
  'allen',
  'vachel',
  'jan ',
]

function looksFemale(person: PersonRecord): boolean {
  const blob = `${person.name} ${person.relation ?? ''}`.toLowerCase()
  if (FEMALE_HINTS.some((hint) => blob.includes(hint))) return true
  if (MALE_HINTS.some((hint) => blob.includes(hint))) return false
  return false
}

function sanitizePerson(person: PersonRecord): PersonRecord {
  return {
    ...person,
    name: cleanProse(person.name),
    lifespan: cleanProse(person.lifespan),
    birth: cleanProse(person.birth),
    death: cleanProse(person.death),
    places: cleanProse(person.places),
    relation: person.relation ? cleanProse(person.relation) : person.relation,
    bio: cleanProse(person.bio),
    patriotNote: person.patriotNote ? cleanProse(person.patriotNote) : person.patriotNote,
    highlightTag: person.highlightTag ? cleanProse(person.highlightTag) : person.highlightTag,
    sources: (person.sources ?? []).map((source) => ({
      ...source,
      title: cleanProse(source.title),
      proves: cleanProse(source.proves),
    })),
    parents: person.parents ?? [],
    spouses: person.spouses ?? [],
    children: person.children ?? [],
  }
}

export const peopleRecords: PersonRecord[] = familyData.people.map(sanitizePerson)
export const peopleById = new Map(peopleRecords.map((person) => [person.id, person]))

const fatherIds = new Set<string>()
const motherIds = new Set<string>()

for (const person of peopleRecords) {
  if (person.parents.length === 2) {
    fatherIds.add(person.parents[0])
    motherIds.add(person.parents[1])
  }
}

export function inferGender(id: string): 'male' | 'female' | 'unknown' {
  if (fatherIds.has(id) && !motherIds.has(id)) return 'male'
  if (motherIds.has(id) && !fatherIds.has(id)) return 'female'
  const person = peopleById.get(id)
  if (!person) return 'unknown'
  if (looksFemale(person)) return 'female'
  const blob = `${person.name} ${person.relation ?? ''}`.toLowerCase()
  if (MALE_HINTS.some((hint) => blob.includes(hint))) return 'male'
  return 'unknown'
}

export function splitParents(person: PersonRecord): {
  fatherId: string | null
  motherId: string | null
} {
  const parents = person.parents.filter((id) => peopleById.has(id))
  if (parents.length >= 2) {
    return { fatherId: parents[0], motherId: parents[1] }
  }
  if (parents.length === 1) {
    const only = parents[0]
    const gender = inferGender(only)
    if (gender === 'female') return { fatherId: null, motherId: only }
    return { fatherId: only, motherId: null }
  }
  return { fatherId: null, motherId: null }
}

function placeholderId(childId: string, role: 'father' | 'mother'): string {
  return `slot:${childId}:${role}`
}

function makePlaceholder(
  child: PersonRecord,
  role: 'father' | 'mother',
  depth: number,
): TreePerson {
  const id = placeholderId(child.id, role)
  const roleLabel = role === 'father' ? 'Father' : 'Mother'
  return {
    id,
    name: `Unknown ${roleLabel}`,
    lifespan: 'Not yet identified',
    birth: '',
    death: '',
    places: '',
    generation: depth,
    relation: `${roleLabel} of ${child.name}`,
    branch: child.branch,
    status: 'candidate',
    bio: `This ${role.toLowerCase()} of ${child.name} is still an open slot on the pedigree. A name, date, or place from family papers would fill the generation and open the next set of records.`,
    sources: [],
    parents: [],
    spouses: [],
    children: [child.id],
    isPlaceholder: true,
    isUnknownNamed: true,
    depth,
    fatherId: null,
    motherId: null,
    side: sideForPerson(child),
  }
}

const PATERNAL_BRANCHES = new Set(['friedman', 'walden', 'grieco', 'sidgmor', 'bowman', 'regan', 'wolfsheim', 'starr', 'strauss', 'scales', 'rhoades'])

export function sideForPerson(person: Pick<PersonRecord, 'id' | 'branch'>): FamilySide {
  if (person.id === 'james' || person.id === 'clayton-friedman') return 'center'
  if (PATERNAL_BRANCHES.has(person.branch)) return 'paternal'
  return 'maternal'
}

function isUnknownNamed(person: PersonRecord): boolean {
  return person.name.toLowerCase().startsWith('unknown ')
}

export interface FamilyGraph {
  people: Map<string, TreePerson>
  ancestorIds: Set<string>
  patriotIds: string[]
  rootId: string
  focusId: string
}

export function buildFamilyGraph(): FamilyGraph {
  const people = new Map<string, TreePerson>()
  const ancestorIds = new Set<string>()
  const focusId = 'jenny'
  const rootId = 'james'

  const depthById = new Map<string, number>()
  const queue: string[] = [focusId]
  depthById.set(focusId, 1)
  ancestorIds.add(focusId)

  while (queue.length) {
    const id = queue.shift()!
    const person = peopleById.get(id)
    if (!person) continue
    const depth = depthById.get(id) ?? 1
    for (const parentId of person.parents) {
      if (!peopleById.has(parentId) || depthById.has(parentId)) continue
      depthById.set(parentId, depth + 1)
      ancestorIds.add(parentId)
      queue.push(parentId)
    }
  }

  depthById.set(rootId, 0)
  depthById.set('clayton-friedman', 0)

  const paternalQueue: string[] = ['scott-alan-friedman']
  depthById.set('scott-alan-friedman', 1)
  while (paternalQueue.length) {
    const id = paternalQueue.shift()!
    const person = peopleById.get(id)
    if (!person) continue
    const depth = depthById.get(id) ?? 1
    for (const parentId of person.parents) {
      if (!peopleById.has(parentId) || depthById.has(parentId)) continue
      depthById.set(parentId, depth + 1)
      paternalQueue.push(parentId)
    }
  }

  for (const record of peopleRecords) {
    const split = splitParents(record)
    const depth =
      depthById.get(record.id) ??
      (typeof record.generation === 'number' ? record.generation : 0)
    people.set(record.id, {
      ...record,
      isPlaceholder: false,
      isUnknownNamed: isUnknownNamed(record),
      depth,
      side: sideForPerson(record),
      fatherId: split.fatherId,
      motherId: split.motherId,
    })
  }

  for (const ancestorId of ancestorIds) {
    const person = people.get(ancestorId)
    if (!person) continue
    if (person.depth >= 6) continue

    const childDepth = person.depth
    if (!person.fatherId) {
      const placeholder = makePlaceholder(person, 'father', childDepth + 1)
      people.set(placeholder.id, placeholder)
      person.fatherId = placeholder.id
    }
    if (!person.motherId) {
      const placeholder = makePlaceholder(person, 'mother', childDepth + 1)
      people.set(placeholder.id, placeholder)
      person.motherId = placeholder.id
    }
  }

  const patriotIds = peopleRecords
    .filter((person) => person.isPatriot)
    .map((person) => person.id)

  return { people, ancestorIds, patriotIds, rootId, focusId }
}

export const familyGraph = buildFamilyGraph()

export function getPerson(id: string): TreePerson | undefined {
  return familyGraph.people.get(id)
}

export function lineageIds(id: string): Set<string> {
  const ids = new Set<string>([id])
  const up = [id]
  while (up.length) {
    const current = familyGraph.people.get(up.pop()!)
    if (!current) continue
    for (const parentId of [current.fatherId, current.motherId]) {
      if (parentId && !ids.has(parentId)) {
        ids.add(parentId)
        up.push(parentId)
      }
    }
  }
  const down = [id]
  while (down.length) {
    const currentId = down.pop()!
    const current = familyGraph.people.get(currentId)
    const record = peopleById.get(currentId)
    const children = new Set<string>([
      ...(current?.children ?? []),
      ...(record?.children ?? []),
    ])
    for (const childId of children) {
      if (!ids.has(childId) && familyGraph.people.has(childId)) {
        ids.add(childId)
        down.push(childId)
      }
    }
  }
  return ids
}

export function relativesOf(id: string): {
  father: TreePerson | null
  mother: TreePerson | null
  spouses: TreePerson[]
  children: TreePerson[]
  siblings: TreePerson[]
} {
  const person = familyGraph.people.get(id)
  if (!person) {
    return { father: null, mother: null, spouses: [], children: [], siblings: [] }
  }
  const father = person.fatherId ? familyGraph.people.get(person.fatherId) ?? null : null
  const mother = person.motherId ? familyGraph.people.get(person.motherId) ?? null : null
  const spouses = person.spouses
    .map((spouseId) => familyGraph.people.get(spouseId))
    .filter((item): item is TreePerson => Boolean(item))
  const children = person.children
    .map((childId) => familyGraph.people.get(childId))
    .filter((item): item is TreePerson => Boolean(item))
  const siblingIds = new Set<string>()
  for (const parentId of [person.fatherId, person.motherId]) {
    const parent = parentId ? familyGraph.people.get(parentId) : null
    for (const childId of parent?.children ?? []) {
      if (childId !== id) siblingIds.add(childId)
    }
  }
  const siblings = [...siblingIds]
    .map((siblingId) => familyGraph.people.get(siblingId))
    .filter((item): item is TreePerson => Boolean(item && !item.isPlaceholder))
  return { father, mother, spouses, children, siblings }
}

export interface AhnentafelSlot {
  number: number
  generation: number
  role: 'self' | 'father' | 'mother'
  person: TreePerson | null
  child: TreePerson | null
}

export function maxFamilyDepth(): number {
  return Math.max(0, ...[...familyGraph.people.values()].map((person) => person.depth))
}

export function buildAhnentafel(maxGeneration = 15): AhnentafelSlot[] {
  const slots: AhnentafelSlot[] = []
  const byNumber = new Map<number, TreePerson>()
  const jenny = familyGraph.people.get('jenny')
  if (jenny) byNumber.set(1, jenny)

  const limit = 2 ** maxGeneration
  for (let n = 1; n < limit; n += 1) {
    const person = byNumber.get(n) ?? null
    const generation = Math.floor(Math.log2(n)) + 1
    const role: AhnentafelSlot['role'] =
      n === 1 ? 'self' : n % 2 === 0 ? 'father' : 'mother'
    const childNumber = Math.floor(n / 2)
    const child = n === 1 ? null : byNumber.get(childNumber) ?? null
    slots.push({ number: n, generation, role, person, child })

    if (!person || person.isPlaceholder) continue
    if (person.fatherId) {
      const father = familyGraph.people.get(person.fatherId)
      if (father) byNumber.set(n * 2, father)
    }
    if (person.motherId) {
      const mother = familyGraph.people.get(person.motherId)
      if (mother) byNumber.set(n * 2 + 1, mother)
    }
  }
  return slots
}

export const ahnentafel = buildAhnentafel(6)

export function documentedPeople(): TreePerson[] {
  return peopleRecords
    .map((person) => familyGraph.people.get(person.id)!)
    .filter(Boolean)
}

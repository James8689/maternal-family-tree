import { documentedPeople, familyGraph } from './family'
import type { TreePerson } from '../types'
import { cleanProse } from './text'

function normalize(value: string): string {
  return cleanProse(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function tokens(value: string): string[] {
  return normalize(value).split(' ').filter(Boolean)
}

function scorePerson(person: TreePerson, query: string): number {
  const q = normalize(query)
  if (!q) return 0
  const haystacks = [
    person.name,
    person.lifespan,
    person.birth,
    person.death,
    person.places,
    person.relation ?? '',
    person.branch,
    person.highlightTag ?? '',
    person.patriotNote ?? '',
  ].map(normalize)

  const joined = haystacks.join(' ')
  if (joined.includes(q)) {
    if (normalize(person.name).startsWith(q)) return 120
    if (normalize(person.name).includes(q)) return 100
    return 80
  }

  const queryTokens = tokens(query)
  let score = 0
  for (const token of queryTokens) {
    if (haystacks.some((hay) => hay.split(' ').some((word) => word.startsWith(token)))) {
      score += 18
    } else if (joined.includes(token)) {
      score += 10
    } else {
      return 0
    }
  }
  return score
}

export function searchPeople(query: string, limit = 12): TreePerson[] {
  const trimmed = query.trim()
  if (!trimmed) return []

  const pool: TreePerson[] = [
    ...documentedPeople(),
    ...[...familyGraph.people.values()].filter((person) => person.isPlaceholder),
  ]

  return pool
    .map((person) => ({ person, score: scorePerson(person, trimmed) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name))
    .slice(0, limit)
    .map((item) => item.person)
}

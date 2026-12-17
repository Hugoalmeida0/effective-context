import type { ContextDocument } from './document.ts'

export function words(text: string): Set<string> {
  return new Set(text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .match(/[\p{L}\p{N}]+/gu))
}

export function search(documents: readonly ContextDocument[], query: string, limit: number): ContextDocument[] {
  const terms = words(query)
  return documents.map((document) => {
    const title = words(document.title)
    const body = words(document.body)
    let score = 0
    for (const term of terms) {
      if (title.has(term)) score += 2
      if (body.has(term)) score += 1
    }
    return { document, score }
  })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score
      || (left.document.id < right.document.id ? -1 : Number(left.document.id > right.document.id)))
    .slice(0, limit)
    .map(({ document }) => document)
}

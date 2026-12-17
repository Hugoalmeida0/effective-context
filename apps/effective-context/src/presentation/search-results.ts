import type { ContextDocument } from '../model/document.ts'
import { words } from '../model/search.ts'

export function presentResults(documents: readonly ContextDocument[], query: string) {
  const terms = words(query)
  return documents.map(({ id, title, body, source, revision }) => {
    const passages = body.split(/\n+/).map((line) => line.trim()).filter(Boolean)
    const snippet = passages.find((passage) => [...words(passage)].some((term) => terms.has(term)))
      ?? passages[0]
    return { id, title, snippet, source, revision }
  })
}

import { words } from '../model/search.ts'

export function validateSearchInput(query: unknown, limit: unknown) {
  if (typeof query !== 'string' || words(query).size === 0) {
    throw new Error('A consulta deve conter pelo menos uma palavra.')
  }
  const resultLimit = limit === undefined ? 5 : limit
  if (typeof resultLimit !== 'number' || !Number.isSafeInteger(resultLimit) || resultLimit < 1) {
    throw new Error('O limite deve ser um inteiro positivo.')
  }
  return { query, limit: resultLimit }
}

import { readFile } from 'node:fs/promises'
import { parseFixture } from '../src/model/document.ts'

export const expectedOrder = ['criterios-de-automacao', 'roteiro-de-integracao']
export const weightedQuery = 'automação'
export const tiedQuery = 'documentação'

export const documents = await Promise.all(expectedOrder.map(async (id) => {
  const path = `fixtures/${id}.md`
  const markdown = await readFile(new URL('../' + path, import.meta.url), 'utf8')
  return parseFixture(markdown, 'apps/effective-context/' + path)
}))

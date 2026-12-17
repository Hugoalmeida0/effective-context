import assert from 'node:assert/strict'
import { test } from 'node:test'
import { search } from '../src/model/search.ts'
import { documents, expectedOrder, tiedQuery, weightedQuery } from './search-fixtures.ts'

test('pondera título e corpo e ignora caixa e acentos', () => {
  for (const query of [weightedQuery, 'AUTOMACAO']) {
    assert.deepEqual(search(documents.toReversed(), query, 5).map(({ id }) => id), expectedOrder)
  }
})

test('desempata por identificador e aplica o limite após ordenar', () => {
  assert.deepEqual(search(documents.toReversed(), tiedQuery, 5).map(({ id }) => id), expectedOrder)
  assert.deepEqual(search(documents.toReversed(), tiedQuery, 1), documents.slice(0, 1))
})

test('conta cada palavra uma vez por campo', () => {
  const [first, second] = documents
  const repeated = { ...second, body: 'automação automação automação' }
  const collection = [repeated, first]
  assert.deepEqual(search(collection, 'automação integração integração', 5), [repeated, first])
  assert.deepEqual(search(collection, 'automação', 5), [first, repeated])
  assert.deepEqual(search(documents, 'automação ferramentas integração', 5), documents)
  assert.deepEqual(search(documents, 'automação ferramentas integração integração', 5), documents)
})

test('exige palavras inteiras e retorna vazio quando não encontra termos', () => {
  assert.deepEqual(search(documents, 'auto astronomia', 5), [])
})

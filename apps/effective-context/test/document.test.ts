import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseFixture } from '../src/model/document.ts'
import { documents, expectedOrder } from './search-fixtures.ts'

test('carrega as duas fixtures fictícias para os cenários de busca', () => {
  assert.deepEqual(documents.map(({ id }) => id), expectedOrder)
})

const source = 'apps/effective-context/fixtures/exemplo-ficticio.md'
const markdown = '# Exemplo fictício\n\nUm documento de teste.\n'

test('lê identificador, título, corpo, origem e revisão', () => {
  const { revision, ...document } = parseFixture(markdown, source)
  assert.deepEqual(document, {
    id: 'exemplo-ficticio',
    title: 'Exemplo fictício',
    body: 'Um documento de teste.',
    source,
  })
  assert.match(revision, /^sha256:[a-f0-9]{64}$/)
})

test('editar o corpo muda a revisão e preserva o identificador', () => {
  const original = parseFixture(markdown, source)
  const updated = parseFixture(markdown + '\nMais um parágrafo fictício.\n', source)
  assert.equal(updated.id, original.id)
  assert.notEqual(updated.revision, original.revision)
})

test('BOM e CRLF preservam a revisão', () => {
  const windowsMarkdown = '\uFEFF' + markdown.replaceAll('\n', '\r\n')
  assert.deepEqual(parseFixture(windowsMarkdown, source), parseFixture(markdown, source))
})

test('rejeita fixtures sem título, sem corpo ou com nome inválido', () => {
  assert.throws(() => parseFixture('Sem título.\n', source), /título H1/)
  assert.throws(() => parseFixture('# Sem corpo\n\n', source), /corpo/)
  assert.throws(() => parseFixture(markdown, 'fixture.txt'), /nome da fixture/)
})

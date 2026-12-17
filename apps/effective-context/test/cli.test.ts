import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runSearchCli } from '../src/controllers/cli.ts'
import { documents } from './search-fixtures.ts'

const entry = fileURLToPath(new URL('../src/search-cli.ts', import.meta.url))

function cli(...args: string[]) {
  return spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8' })
}

test('CLI devolve JSON com evidência e respeita o limite explícito', () => {
  const response = cli('automação', '--limit', '1')
  assert.equal(response.status, 0, response.stderr)
  const { id, title, body, source, revision } = documents[0]
  assert.deepEqual(JSON.parse(response.stdout), [{ id, title, snippet: body, source, revision }])
  const byDefault = cli('automação')
  assert.equal(byDefault.status, 0, byDefault.stderr)
  assert.deepEqual(JSON.parse(byDefault.stdout).map(({ id }: { id: string }) => id), documents.map(({ id }) => id))
})

test('controller da CLI usa cinco como limite padrão', async () => {
  const collection = Array.from({ length: 6 }, (_, index) => ({ ...documents[0], id: `ficticio-${index}` }))
  assert.equal((await runSearchCli(['automação'], async () => collection)).length, 5)
})

test('CLI devolve uma lista vazia com sucesso', () => {
  const response = cli('astronomia')
  assert.equal(response.status, 0, response.stderr)
  assert.deepEqual(JSON.parse(response.stdout), [])
})

test('CLI rejeita consulta e limites inválidos em stderr', () => {
  for (const args of [[], [' '], ['!?'], ['automação', '--limit'], ['automação', '--limit', '0'],
    ['automação', '--limit', '1.5'], ['automação', '--limit', 'dez']]) {
    const response = cli(...args)
    assert.equal(response.status, 1)
    assert.equal(response.stdout, '')
    assert.ok(response.stderr.trim())
  }
})

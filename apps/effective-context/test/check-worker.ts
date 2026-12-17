import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { unstable_dev } from 'wrangler'

const cli = fileURLToPath(new URL('../src/search-cli.ts', import.meta.url))

const worker = await unstable_dev('src/worker.ts', {
  ip: '127.0.0.1',
  port: 0,
  persist: false,
  inspect: false,
})
const client = new Client({ name: 'effective-context-check', version: '0.1.0' })
try {
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${worker.port}/mcp`)))
  const { tools } = await client.listTools()
  const search = tools.find(({ name }) => name === 'search')
  assert.ok(search?.inputSchema.properties?.query)
  assert.ok(search.inputSchema.properties.limit)

  for (const { query, limit, count } of [
    { query: 'automação', limit: undefined, count: 2 },
    { query: 'documentação', limit: 1, count: 1 },
    { query: 'astronomia', limit: undefined, count: 0 },
  ]) {
    const options = limit === undefined ? [] : ['--limit', String(limit)]
    const expected = JSON.parse(execFileSync(process.execPath, [cli, query, ...options], { encoding: 'utf8' }))
    assert.equal(expected.length, count)
    const result = await client.callTool({ name: 'search', arguments: { query, limit } })
    assert.ok(!result.isError)
    assert.deepEqual(result.structuredContent, { results: expected })
  }

  for (const input of [{ query: ' ' }, { query: 'automação', limit: 0 }, { query: 'automação', limit: 1.5 }]) {
    const result = await client.callTool({ name: 'search', arguments: input })
    assert.equal(result.isError, true)
    assert.equal(result.structuredContent, undefined)
  }
  console.log('MCP verificado no Worker local com paridade com a CLI e rejeição de entradas inválidas.')
} finally {
  try {
    await client.close()
  } finally {
    await worker.stop()
  }
}

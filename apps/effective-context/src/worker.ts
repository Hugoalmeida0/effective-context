import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import automation from '../fixtures/criterios-de-automacao.md'
import integration from '../fixtures/roteiro-de-integracao.md'
import { registerSearchTool } from './controllers/mcp.ts'
import { parseFixture } from './model/document.ts'
import { fixtureNames, fixtureSource } from './model/fixtures.ts'

const markdown = {
  'criterios-de-automacao.md': automation,
  'roteiro-de-integracao.md': integration,
}
const documents = fixtureNames.map((name) => parseFixture(markdown[name], fixtureSource(name)))

export default {
  async fetch(request: Request): Promise<Response> {
    if (new URL(request.url).pathname !== '/mcp') return new Response(null, { status: 404 })

    const server = new McpServer({ name: 'effective-context', version: '0.1.0' })
    registerSearchTool(server, documents)
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true })
    await server.connect(transport)
    try {
      return await transport.handleRequest(request)
    } finally {
      await server.close()
    }
  },
}

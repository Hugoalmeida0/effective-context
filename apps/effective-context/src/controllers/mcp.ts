import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import type { ContextDocument } from '../model/document.ts'
import { search } from '../model/search.ts'
import { presentResults } from '../presentation/search-results.ts'
import { validateSearchInput } from './search-input.ts'

const resultSchema = z.object({
  id: z.string(),
  title: z.string(),
  snippet: z.string(),
  source: z.string(),
  revision: z.string(),
})

export function registerSearchTool(server: McpServer, documents: readonly ContextDocument[]) {
  server.registerTool('search', {
    description: 'Busca contexto nas fixtures locais e retorna trechos com origem e revisão.',
    inputSchema: {
      query: z.string(),
      limit: z.number().int().positive().optional(),
    },
    outputSchema: { results: z.array(resultSchema) },
  }, ({ query, limit }) => {
    const input = validateSearchInput(query, limit)
    const results = presentResults(search(documents, input.query, input.limit), input.query)
    return {
      content: [{ type: 'text', text: JSON.stringify(results) }],
      structuredContent: { results },
    }
  })
}

import { parseArgs } from 'node:util'
import type { ContextDocument } from '../model/document.ts'
import { search } from '../model/search.ts'
import { presentResults } from '../presentation/search-results.ts'
import { validateSearchInput } from './search-input.ts'

export async function runSearchCli(args: string[], loadDocuments: () => Promise<ContextDocument[]>) {
  const { positionals, values } = parseArgs({
    args,
    allowPositionals: true,
    options: { limit: { type: 'string', multiple: true } },
  })
  if (positionals.length !== 1 || (values.limit?.length ?? 0) > 1) {
    throw new Error('Informe uma consulta e, opcionalmente, um único --limit.')
  }
  const rawLimit = values.limit?.[0]
  const limit = rawLimit === undefined || !/^\d+$/.test(rawLimit) ? rawLimit : Number(rawLimit)
  const input = validateSearchInput(positionals[0], limit)
  return presentResults(search(await loadDocuments(), input.query, input.limit), input.query)
}

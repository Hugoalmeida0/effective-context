import { readFile } from 'node:fs/promises'
import { runSearchCli } from './controllers/cli.ts'
import { parseFixture } from './model/document.ts'
import { fixtureNames, fixtureSource } from './model/fixtures.ts'

try {
  const results = await runSearchCli(process.argv.slice(2), () => Promise.all(fixtureNames.map(async (name) => {
    const markdown = await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8')
    return parseFixture(markdown, fixtureSource(name))
  })))
  console.log(JSON.stringify(results, null, 2))
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}

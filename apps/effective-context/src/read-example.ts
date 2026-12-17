import { readFile } from 'node:fs/promises'
import { parseFixture } from './model/document.ts'

const fixture = 'fixtures/criterios-de-automacao.md'
const markdown = await readFile(new URL('../' + fixture, import.meta.url), 'utf8')
const document = parseFixture(markdown, 'apps/effective-context/' + fixture)

console.log(JSON.stringify(document, null, 2))

import { createHash } from 'node:crypto'

export interface ContextDocument {
  id: string
  title: string
  body: string
  source: string
  revision: string
}

export function parseFixture(markdown: string, source: string): ContextDocument {
  const filename = source.split('/').at(-1)
  const id = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(filename ?? '')?.[1]
  if (!id) throw new Error('O nome da fixture deve usar letras minúsculas, números e hífens.')

  const content = markdown.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const heading = /^# ([^\n]+)\n/.exec(content)
  const title = heading?.[1].trim()
  if (!heading || !title) throw new Error('A fixture deve começar com um título H1.')

  const body = content.slice(heading[0].length).trim()
  if (!body) throw new Error('A fixture deve ter um corpo após o título.')

  return {
    id,
    title,
    body,
    source,
    revision: 'sha256:' + createHash('sha256').update(content, 'utf8').digest('hex'),
  }
}

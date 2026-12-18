import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { TestContext } from 'node:test'
import EmbeddedPostgres from 'embedded-postgres'
import type { Client } from 'pg'

export const fixtureRoot = 'apps/effective-context/fixtures/'

export function fixtureRepository(t: TestContext) {
  const workspace = mkdtempSync(join(tmpdir(), 'ec-git-'))
  const directory = join(workspace, 'dados')
  mkdirSync(directory)
  t.after(() => rmSync(workspace, { recursive: true, force: true }))
  function git(...args: string[]) {
    return execFileSync('git', args, { cwd: directory, encoding: 'utf8' }).trim()
  }
  git('init', '-q', '-b', 'main')
  git('config', 'core.autocrlf', 'false')
  git('remote', 'add', 'origin', '.')
  function commit(files: Record<string, string>) {
    rmSync(join(directory, fixtureRoot), { recursive: true, force: true })
    for (const [path, markdown] of Object.entries(files)) {
      const file = join(directory, fixtureRoot, path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, markdown)
    }
    git('add', '-A')
    git('-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid',
      'commit', '--no-gpg-sign', '-qm', 'Fixtures')
    return git('rev-parse', 'HEAD')
  }
  return { directory, workspace, commit }
}

export async function withDatabase<T>(run: (loader: Client, reader: Client, url: string) => Promise<T>) {
  const password = randomUUID()
  const port = 55438
  const server = new EmbeddedPostgres({
    databaseDir: join(tmpdir(), 'ec-' + randomUUID()),
    port, password, persistent: false,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    postgresFlags: ['-h', '127.0.0.1', '-c', 'lc_messages=C'],
    onLog: () => {},
  })
  await server.initialise()
  await server.start()
  const loader = server.getPgClient('postgres', '127.0.0.1')
  const reader = server.getPgClient('postgres', '127.0.0.1')
  try {
    await loader.connect()
    await reader.connect()
    const migrations = new URL('../supabase/migrations/', import.meta.url)
    for (const file of readdirSync(migrations).filter(file => file.endsWith('.sql')).sort()) {
      await loader.query(readFileSync(new URL(file, migrations), 'utf8'))
    }
    await loader.query('set role context_loader')
    await reader.query('set role context_reader')
    const url = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres?options=-c%20role%3Dcontext_loader`
    return await run(loader, reader, url)
  } finally {
    await Promise.all([loader.end(), reader.end()])
    await server.stop()
  }
}

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import EmbeddedPostgres from 'embedded-postgres'
import type { Client } from 'pg'
import { activate, prepare, type Snapshot } from '../src/model/index-import.ts'
import { readPublished } from '../src/model/published.ts'

const root = 'apps/effective-context/fixtures/'
const migration = readFileSync(new URL('../supabase/migrations/20261217000100_index.sql', import.meta.url), 'utf8')

async function withDatabase<T>(run: (loader: Client, reader: Client) => Promise<T>) {
  const server = new EmbeddedPostgres({
    databaseDir: join(tmpdir(), 'ec-' + randomUUID()),
    port: 55438, password: randomUUID(), persistent: false,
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
    await loader.query(migration)
    await loader.query('set role context_loader')
    await reader.query('set role context_reader')
    return await run(loader, reader)
  } finally {
    await Promise.all([loader.end(), reader.end()])
    await server.stop()
  }
}

test('índice reconstruível no Postgres', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'ec-git-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  function git(...args: string[]) {
    return execFileSync('git', args, { cwd: directory, encoding: 'utf8' }).trim()
  }
  git('init', '-q')
  git('config', 'core.autocrlf', 'false')
  function commit(files: Record<string, string>): Snapshot {
    rmSync(join(directory, root), { recursive: true, force: true })
    for (const [path, markdown] of Object.entries(files)) {
      const file = join(directory, root, path)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, markdown)
    }
    git('add', '-A')
    git('-c', 'user.name=Teste', '-c', 'user.email=teste@example.invalid',
      'commit', '--no-gpg-sign', '-qm', 'Fixtures')
    return { environment: 'teste', repository: 'exemplo/base', commitSha: git('rev-parse', 'HEAD') }
  }
  const a = commit({ 'alfa.md': '# Alfa\nVersão A', 'beta.md': '# Beta\nOutro texto' })
  async function rebuild(loader: Client, reader: Client) {
    await prepare(loader, directory, a)
    await assert.rejects(reader.query('select * from context_index.document'), { code: '42501' })
    await assert.rejects(activate(reader, a), { code: '42501' })
    assert.equal(await readPublished(reader, a.environment), null)
    await activate(loader, a)
    const result = await readPublished(reader, a.environment)
    assert.ok(result)
    assert.equal(result.commitSha, a.commitSha)
    assert.equal(result.repository, a.repository)
    assert.deepEqual(result.documents.map(d => d.id), ['alfa', 'beta'])
    assert.equal(result.documents[0].path, root + 'alfa.md')
    assert.equal(result.documents[0].body, 'Versão A')
    assert.match(result.documents[0].contentHash, /^sha256:[a-f0-9]{64}$/)
    return result
  }
  const original = await withDatabase(rebuild)
  await withDatabase(async (loader, reader) => {
    assert.deepEqual(await rebuild(loader, reader), original)
    const read = () => readPublished(reader, a.environment)
    const changed = { 'alfa.md': '# Alfa editado\nVersão B', 'gama.md': '# Gama\nNovo' }
    const b = commit(changed)
    const invalid = commit({ ...changed, 'gama.md': 'Sem título' })
    const duplicate = commit({ ...changed, 'sub/alfa.md': '# Outro\nDuplicado' })
    const empty = commit({})

    await t.test('Markdown inválido, ID duplicado e commit ausente mantêm A', async () => {
      await assert.rejects(prepare(loader, directory, invalid), /H1/)
      assert.deepEqual(await read(), original)
      await assert.rejects(prepare(loader, directory, duplicate), { code: '23505' })
      assert.deepEqual(await read(), original)
      await assert.rejects(prepare(loader, directory, { ...empty, commitSha: 'f'.repeat(40) }))
      assert.deepEqual(await read(), original)
    })

    await t.test('inventário com um de dois caminhos não pode substituir A', async () => {
      await loader.query('begin')
      try {
        await loader.query('insert into context_index.snapshot values ($1,$2,$3,$4)',
          [b.environment, b.repository, b.commitSha, [root + 'alfa.md', root + 'gama.md']])
        await loader.query(`insert into context_index.document
          select environment, repository, $1, id, path, title, body, content_hash
          from context_index.document where id = 'alfa'`, [b.commitSha])
        assert.deepEqual(await read(), original)
        await assert.rejects(activate(loader, b), /Inventário incompleto/)
      } finally {
        await loader.query('rollback')
      }
      assert.deepEqual(await read(), original)
    })

    await t.test('interrupção após o primeiro INSERT de B desfaz a carga e preserva A', async () => {
      await loader.query(`
        reset role;
        create function context_index.interrupt() returns trigger language plpgsql as $$
        begin
          raise exception 'Interrupção após gravar %', new.id;
        end $$;
        create trigger interrupt after insert on context_index.document
          for each row execute function context_index.interrupt();
        set role context_loader`)
      await assert.rejects(prepare(loader, directory, b), /Interrupção após gravar alfa/)
      await assert.rejects(activate(loader, b), /Inventário incompleto/)
      assert.deepEqual(await read(), original)
      await loader.query('reset role; drop trigger interrupt on context_index.document; set role context_loader')
    })

    await t.test('leitura em curso termina em A e a seguinte vê somente B', async () => {
      await prepare(loader, directory, b)
      assert.deepEqual(await read(), original)
      await reader.query('begin')
      await reader.query(`declare reading cursor for
        select id, commit_sha from context_index.published order by id`)
      const first = await reader.query('fetch 1 from reading')
      await loader.query('begin')
      await activate(loader, b)
      assert.deepEqual(await read(), original)
      await loader.query('commit')
      const rest = await reader.query('fetch all from reading')
      await reader.query('commit')
      assert.deepEqual([...first.rows, ...rest.rows], [
        { id: 'alfa', commit_sha: a.commitSha }, { id: 'beta', commit_sha: a.commitSha },
      ])
      const current = await read()
      assert.equal(current?.commitSha, b.commitSha)
      assert.deepEqual(current.documents.map(d => d.id), ['alfa', 'gama'])
      assert.equal(current.documents[0].body, 'Versão B')
      assert.notEqual(current.documents[0].contentHash, original.documents[0].contentHash)
      assert.equal(await readPublished(reader, 'outro'), null)
    })

    await t.test('árvore vazia confirmada remove todos os documentos e permite retorno a A', async () => {
      await prepare(loader, directory, empty)
      await activate(loader, empty)
      assert.deepEqual(await read(), { ...empty, documents: [] })
      await activate(loader, a)
      assert.deepEqual(await read(), original)
    })
  })
})

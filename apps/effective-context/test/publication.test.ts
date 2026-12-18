import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { promisify } from 'node:util'
import { prepare } from '../src/model/index-import.ts'
import { activatePublication, registerPublication, type Publication } from '../src/model/publication.ts'
import { readPublished } from '../src/model/published.ts'
import { search } from '../src/model/search.ts'
import { fixtureRepository, withDatabase } from './index-fixtures.ts'

const exec = promisify(execFile)
const environment = 'validacao-fixtures'
const repository = 'Hugoalmeida0/effective-context'
const actor = 'Hugoalmeida0'

test('publicação de fixtures por SHA', async t => {
  const { directory, workspace, commit } = fixtureRepository(t)
  const summary = join(workspace, 'resumo.md')
  const a = commit({ 'alfa.md': '# Alfa\nOriginal', 'beta.md': '# Beta\nJacarandá' })
  await withDatabase(async (loader, reader, url) => {
    const read = () => readPublished(reader, environment)
    const request = (sha: string, eventId: string): Publication => ({
      environment, repository, actor, eventId, sequence: eventId, commitSha: sha, publisherSha: sha, mode: 'automatica',
    })
    const run = (publication: Publication, triggeringActor = actor) => exec(process.execPath,
      ['src/publish-fixtures.ts'], {
        env: {
          ...process.env, DATABASE_URL: url, FIXTURE_SHA: publication.commitSha,
          PUBLICATION_MODE: publication.mode, GITHUB_SHA: publication.publisherSha,
          GITHUB_ACTOR: publication.actor, GITHUB_TRIGGERING_ACTOR: triggeringActor,
          GITHUB_WORKSPACE: workspace, GITHUB_STEP_SUMMARY: summary,
          GITHUB_RUN_ID: publication.eventId, GITHUB_RUN_NUMBER: publication.sequence,
          GITHUB_REPOSITORY: repository, GITHUB_REF: 'refs/heads/main',
          GITHUB_EVENT_NAME: publication.mode === 'automatica' ? 'push' : 'workflow_dispatch',
        },
      })
    const acceptsSource = () => true

    await t.test('nova publicação ativa A com os IDs e origens do commit', async t => {
      assert.equal(await read(), null)
      assert.match((await run(request(a, '1'))).stdout, /Publicação ativada/)
      const active = await read()
      assert.equal(active?.commitSha, a)
      assert.deepEqual(active.documents.map(doc => doc.id), ['alfa', 'beta'])
      assert.equal(active.repository, repository)
      assert.equal(active.documents[0].path, 'apps/effective-context/fixtures/alfa.md')
      t.diagnostic(`Revisão ativa ${active.commitSha}, IDs alfa e beta`)
    })

    const original = await read()
    assert.ok(original)
    const delayed = request(commit({ 'alfa.md': '# Alfa\nPendente', 'beta.md': '# Beta\nJacarandá' }), '2')
    assert.equal(await registerPublication(loader, delayed, acceptsSource), 'pendente')
    await prepare(loader, directory, delayed)
    assert.deepEqual(await read(), original)

    const b = request(commit({ 'alfa.md': '# Alfa editado\nAtualizado', 'gama.md': '# Gama\nNovo' }), '3')
    await t.test('B inclui gama, edita alfa e remove beta da busca ativa', async t => {
      const searchActive = (collection: typeof original, query: string) => search(collection.documents.map(doc => ({
        ...doc, source: doc.path, revision: collection.commitSha,
      })), query, 5)
      assert.equal(searchActive(original, 'jacarandá')[0].id, 'beta')
      assert.match((await run(b)).stdout, /Publicação ativada/)
      const active = await read()
      assert.equal(active?.commitSha, b.commitSha)
      assert.deepEqual(active.documents.map(doc => doc.id), ['alfa', 'gama'])
      assert.equal(active.documents[0].title, 'Alfa editado')
      assert.notEqual(active.documents[0].contentHash, original.documents[0].contentHash)
      assert.deepEqual(searchActive(active, 'jacarandá'), [])
      assert.equal(searchActive(active, 'atualizado')[0].revision, b.commitSha)
      t.diagnostic(`Revisão ativa ${active.commitSha}, IDs alfa e gama`)
    })

    const publishedB = await read()
    await t.test('reexecutar B mantém resultados, geração e ativação', async () => {
      const audit = () => loader.query(`select generation, activated_at from context_index.publication
        where environment = $1 and event_id = $2`, [environment, b.eventId]).then(result => result.rows)
      const before = await audit()
      assert.equal(before.length, 1)
      assert.match((await run(b)).stdout, /Publicação repetida/)
      assert.deepEqual(await audit(), before)
      assert.deepEqual(await read(), publishedB)
    })

    await t.test('carga anterior que termina depois de B e push atrasado não substituem B', async () => {
      assert.equal(await activatePublication(loader, delayed, acceptsSource), 'obsoleta')
      assert.match((await run(request(delayed.commitSha, '4'))).stdout, /Publicação obsoleta/)
      assert.deepEqual(await read(), publishedB)
    })

    const c = request(commit({ 'alfa.md': '# Alfa\nSentinela fictícia', 'delta.md': '# Delta\nNovo' }), '5')
    await t.test('erro após gravar e reexecução malsucedida preservam B e geram aviso sanitizado', async t => {
      await loader.query(`
        reset role;
        create function context_index.interrupt_publication() returns trigger language plpgsql as $$
        begin
          raise exception 'Detalhe interno: %', new.body;
        end $$;
        create trigger interrupt_publication after insert on context_index.document
          for each row execute function context_index.interrupt_publication();
        set role context_loader`)
      try {
        for (const attempt of [1, 2]) {
          await assert.rejects(run(c), (error: unknown) => {
            assert.ok(error instanceof Error && 'stderr' in error && typeof error.stderr === 'string')
            assert.match(error.stderr, new RegExp(`::error::Dados ${c.commitSha} .*Falha na etapa preparar`))
            assert.ok(!error.stderr.includes('Sentinela fictícia') && !error.stderr.includes(url),
              'O aviso deve omitir conteúdo e credenciais')
            return true
          })
          assert.deepEqual(await read(), publishedB)
          const staged = await loader.query('select 1 from context_index.snapshot where commit_sha = $1', [c.commitSha])
          assert.equal(staged.rowCount, 0)
          t.diagnostic(`Tentativa ${attempt}, ${c.commitSha} falhou em preparar, ${b.commitSha} segue ativa`)
        }
        assert.match(readFileSync(summary, 'utf8'), new RegExp(`${c.commitSha} .*Falha na etapa preparar`))
      } finally {
        await loader.query('reset role; drop trigger interrupt_publication on context_index.document; set role context_loader')
      }
    })

    await t.test('recuperação autorizada de A impede reexecução de B e conclusão tardia de C', async t => {
      const recovery = { ...request(a, '6'), mode: 'recuperacao', publisherSha: c.commitSha } as const
      await assert.rejects(run(recovery, 'outro-usuario'))
      assert.deepEqual(await read(), publishedB)
      assert.match((await run(recovery)).stdout, /Publicação ativada/)
      assert.deepEqual(await read(), original)
      assert.match((await run(recovery)).stdout, /Publicação repetida/)
      assert.match((await run(b)).stdout, /Publicação obsoleta/)
      assert.match((await run({ ...c, eventId: '40', sequence: '4' })).stdout, /Publicação obsoleta/)
      await prepare(loader, directory, c)
      assert.equal(await activatePublication(loader, c, acceptsSource), 'obsoleta')
      assert.deepEqual(await read(), original)
      t.diagnostic(`Recuperação de ${a} confirmada, IDs alfa e beta`)
    })
  })
})

import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { join } from 'node:path'
import pg from 'pg'
import { PublicationError, publish } from './model/publication.ts'

const repository = 'Hugoalmeida0/effective-context'
const sha = process.env.FIXTURE_SHA ?? ''
const publisherSha = process.env.GITHUB_SHA ?? ''
const eventId = process.env.GITHUB_RUN_ID ?? ''
const sequence = process.env.GITHUB_RUN_NUMBER ?? ''
const actor = process.env.GITHUB_ACTOR ?? ''
const mode = process.env.PUBLICATION_MODE
const directory = join(process.env.GITHUB_WORKSPACE ?? '', 'dados')
const isSha = (value: string) => /^[0-9a-f]{40}$/.test(value)
const identity = `Dados ${isSha(sha) ? sha : 'SHA inválido'} · Publicador ${isSha(publisherSha) ? publisherSha : 'SHA inválido'}`

function git(...args: string[]) {
  return execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30_000,
  }).trim()
}

function acceptsSource() {
  if (mode === 'recuperacao') {
    git('merge-base', '--is-ancestor', sha, 'HEAD')
    return true
  }
  return git('ls-remote', '--exit-code', 'origin', 'refs/heads/main') === `${sha}\trefs/heads/main`
}

function report(message: string, failed = false) {
  const line = `${identity} · ${message}`
  if (failed) console.error(`::error::${line}`)
  else console.log(line)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`)
}

try {
  const automatic = mode === 'automatica' && process.env.GITHUB_EVENT_NAME === 'push' && sha === publisherSha
  const recovery = mode === 'recuperacao' && process.env.GITHUB_EVENT_NAME === 'workflow_dispatch' &&
    actor === 'Hugoalmeida0' && process.env.GITHUB_TRIGGERING_ACTOR === actor
  if (!isSha(sha) || !isSha(publisherSha) || !/^\d+$/.test(eventId) || !/^[1-9]\d*$/.test(sequence) || !actor ||
    process.env.GITHUB_REPOSITORY !== repository || process.env.GITHUB_REF !== 'refs/heads/main' ||
    (!automatic && !recovery)) {
    throw new PublicationError('registrar')
  }
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new PublicationError('conectar')
  const db = new pg.Client({ connectionString, connectionTimeoutMillis: 15_000 })
  try {
    await db.connect()
  } catch {
    throw new PublicationError('conectar')
  }
  try {
    const state = await publish(db, {
      environment: 'validacao-fixtures', repository, commitSha: sha, publisherSha, eventId, sequence, mode, actor,
    }, directory, acceptsSource)
    report(`Publicação ${state}`)
  } finally {
    await db.end()
  }
} catch (error) {
  report(error instanceof PublicationError ? error.message : 'Falha no publicador', true)
  process.exitCode = 1
}

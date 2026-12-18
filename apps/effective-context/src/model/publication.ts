import type { Client } from 'pg'
import { activate, prepare, type Snapshot } from './index-import.ts'

export interface Publication extends Snapshot {
  eventId: string
  sequence: string
  publisherSha: string
  mode: 'automatica' | 'recuperacao'
  actor: string
}

type Status = 'ativada' | 'repetida' | 'obsoleta'
type Stage = 'conectar' | 'registrar' | 'preparar' | 'ativar'

export class PublicationError extends Error {
  constructor(stage: Stage) {
    super(`Falha na etapa ${stage}`)
  }
}

interface Intent {
  current: boolean
  activated: boolean
  matches: boolean
}

// A mesma trava serializa o registro e a ativação. A carga ocorre fora dela.
async function withPublicationLock<T>(db: Client, environment: string, run: () => Promise<T>) {
  await db.query('begin isolation level read committed')
  try {
    await db.query(`select pg_advisory_xact_lock(hashtext('context_index.publication'), hashtext($1))`,
      [environment])
    const result = await run()
    await db.query('commit')
    return result
  } catch (error) {
    await db.query('rollback')
    throw error
  }
}

async function lookup(db: Client, request: Publication) {
  const { rows } = await db.query<Intent>(
    `select activated_at is not null as activated,
       (repository, commit_sha, publisher_sha, mode, actor, generation) = ($3,$4,$5,$6,$7,$8) as matches,
       generation = (select max(generation) from context_index.publication where environment = $1) as current
     from context_index.publication where environment = $1 and event_id = $2`,
    [request.environment, request.eventId, request.repository, request.commitSha,
      request.publisherSha, request.mode, request.actor, request.sequence],
  )
  const intent = rows[0]
  if (intent && !intent.matches) throw new Error('Metadados diferentes para o mesmo evento')
  return intent
}

function status(intent: Intent): Status | 'pendente' {
  if (!intent.current) return 'obsoleta'
  return intent.activated ? 'repetida' : 'pendente'
}

export async function registerPublication(db: Client, request: Publication, acceptsSource: () => boolean) {
  return withPublicationLock(db, request.environment, async () => {
    const existing = await lookup(db, request)
    if (existing) return status(existing)
    if (!acceptsSource()) return 'obsoleta'
    const inserted = await db.query(
      `insert into context_index.publication
         (environment, event_id, generation, repository, commit_sha, publisher_sha, mode, actor)
       select $1, $2, $3, $4, $5, $6, $7, $8
       where $3::bigint > coalesce((select max(generation)
         from context_index.publication where environment = $1), 0)`,
      [request.environment, request.eventId, request.sequence, request.repository, request.commitSha,
        request.publisherSha, request.mode, request.actor],
    )
    return inserted.rowCount ? 'pendente' : 'obsoleta'
  })
}

export async function activatePublication(db: Client, request: Publication, acceptsSource: () => boolean) {
  return withPublicationLock(db, request.environment, async () => {
    const intent = await lookup(db, request)
    if (!intent) throw new Error('Evento sem intenção registrada')
    const state = status(intent)
    if (state !== 'pendente') return state
    if (!acceptsSource()) return 'obsoleta'
    await activate(db, request)
    await db.query(
      'update context_index.publication set activated_at = now() where environment = $1 and event_id = $2',
      [request.environment, request.eventId],
    )
    return 'ativada'
  })
}

export async function publish(db: Client, request: Publication, directory: string, acceptsSource: () => boolean) {
  let stage: Stage = 'registrar'
  try {
    const state = await registerPublication(db, request, acceptsSource)
    if (state !== 'pendente') return state
    stage = 'preparar'
    await prepare(db, directory, request)
    stage = 'ativar'
    return await activatePublication(db, request, acceptsSource)
  } catch {
    // Erros de Git, Markdown e PostgreSQL podem incluir conteúdo ou credenciais.
    throw new PublicationError(stage)
  }
}

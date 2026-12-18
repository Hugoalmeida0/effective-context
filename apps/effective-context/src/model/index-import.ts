import { execFileSync } from 'node:child_process'
import type { Client } from 'pg'
import { parseFixture } from './document.ts'

export interface Snapshot {
  environment: string
  repository: string
  commitSha: string
}

function snapshotKey(snapshot: Snapshot) {
  return [snapshot.environment, snapshot.repository, snapshot.commitSha]
}

export async function activate(db: Client, snapshot: Snapshot) {
  await db.query('select context_index.activate($1,$2,$3)', snapshotKey(snapshot))
}

function inventory(directory: string, sha: string) {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('SHA inválido')
  function git(...args: string[]) {
    const bytes = execFileSync('git', ['--no-replace-objects', ...args], {
      cwd: directory, stdio: ['ignore', 'pipe', 'pipe'],
    })
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  }

  if (git('cat-file', '-t', sha).trim() !== 'commit') throw new Error('Commit inválido')
  // A árvore inteira distingue a remoção da pasta de uma falha de leitura.
  const tree = git('ls-tree', '-rz', '--full-tree', sha)
  return tree.split('\0').flatMap(entry => {
    const tab = entry.indexOf('\t')
    const path = entry.slice(tab + 1)
    if (!path.startsWith('apps/effective-context/fixtures/') || !/\.md$/i.test(path)) return []
    const blob = /^100(?:644|755) blob ([a-f0-9]{40})$/.exec(entry.slice(0, tab))
    if (!blob) throw new Error('Markdown deve ser arquivo regular')
    return [{ path, read: () => git('cat-file', 'blob', blob[1]) }]
  })
}

// A conexão é exclusiva durante a transação. A ativação ocorre em outra chamada.
export async function prepare(db: Client, directory: string, snapshot: Snapshot) {
  const key = snapshotKey(snapshot)
  const files = inventory(directory, snapshot.commitSha)
  await db.query('begin isolation level read committed')
  try {
    const paths = files.map(file => file.path)
    const inserted = await db.query(
      `insert into context_index.snapshot (environment, repository, commit_sha, paths) values ($1,$2,$3,$4)
       on conflict do nothing returning 1`,
      [...key, paths],
    )
    if (!inserted.rowCount) {
      const existing = await db.query(
        `select 1 from context_index.snapshot
         where (environment, repository, commit_sha, paths) = ($1,$2,$3,$4)
           and cardinality(paths) = (select count(*) from context_index.document
             where (environment, repository, commit_sha) = ($1,$2,$3))`, [...key, paths],
      )
      if (!existing.rowCount) throw new Error('Inventário existente divergente ou incompleto')
    }
    for (const file of inserted.rowCount ? files : []) {
      const doc = parseFixture(file.read(), file.path)
      await db.query(
        `insert into context_index.document
          (environment, repository, commit_sha, id, path, title, body, content_hash)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [...key, doc.id, doc.source, doc.title, doc.body, doc.revision],
      )
    }
    await db.query('commit')
  } catch (error) {
    await db.query('rollback')
    throw error
  }
}

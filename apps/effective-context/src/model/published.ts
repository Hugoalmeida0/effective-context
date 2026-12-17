import type { Client } from 'pg'

interface PublishedRow {
  repository: string
  commitSha: string
  id: string | null
  path: string
  title: string
  body: string
  contentHash: string
}

export async function readPublished(db: Client, environment: string) {
  const { rows } = await db.query<PublishedRow>(
    `select repository, commit_sha as "commitSha", id, path, title, body,
            content_hash as "contentHash"
     from context_index.published where environment = $1 order by id collate "C"`,
    [environment],
  )
  if (!rows.length) return null
  const { repository, commitSha } = rows[0]
  const documents = rows.flatMap(({ id, path, title, body, contentHash }) =>
    id === null ? [] : [{ id, path, title, body, contentHash }],
  )
  return { environment, repository, commitSha, documents }
}

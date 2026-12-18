begin;

create table context_index.publication (
  environment text not null check (environment <> ''),
  event_id text not null check (event_id <> ''),
  generation bigint not null check (generation > 0),
  repository text not null check (repository <> ''),
  commit_sha text not null check (commit_sha ~ '^[a-f0-9]{40}$'),
  publisher_sha text not null check (publisher_sha ~ '^[a-f0-9]{40}$'),
  mode text not null check (mode in ('automatica', 'recuperacao')),
  actor text not null check (actor <> ''),
  requested_at timestamptz not null default now(),
  activated_at timestamptz,
  primary key (environment, event_id),
  unique (environment, generation)
);

grant select, insert, update (activated_at) on context_index.publication to context_loader;

commit;

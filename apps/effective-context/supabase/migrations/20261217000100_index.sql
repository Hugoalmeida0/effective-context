begin;
create role context_loader nologin;
create role context_reader nologin;
create schema context_index;
grant usage on schema context_index to context_loader, context_reader;

create table context_index.snapshot (
  environment text not null check (environment <> ''),
  repository text not null check (repository <> ''),
  commit_sha text not null check (commit_sha ~ '^[a-f0-9]{40}$'),
  paths text[] not null,
  primary key (environment, repository, commit_sha)
);

create table context_index.document (
  environment text not null,
  repository text not null,
  commit_sha text not null,
  id text not null,
  path text not null,
  title text not null check (title <> ''),
  body text not null check (body <> ''),
  content_hash text not null check (content_hash ~ '^sha256:[a-f0-9]{64}$'),
  primary key (environment, repository, commit_sha, id),
  unique (environment, repository, commit_sha, path),
  foreign key (environment, repository, commit_sha) references context_index.snapshot
);

-- Cada caminho aceita uma única gravação. Uma coleção completa fica imutável.
create function context_index.check_path() returns trigger
language plpgsql set search_path = pg_catalog as $$
begin
  if not exists (
    select from context_index.snapshot
    where environment = new.environment and repository = new.repository
      and commit_sha = new.commit_sha and new.path = any(paths)
  ) then
    raise exception 'Caminho ausente no inventário';
  end if;
  return new;
end $$;

create trigger check_path before insert on context_index.document
  for each row execute function context_index.check_path();

grant insert, select on context_index.snapshot, context_index.document to context_loader;

create table context_index.active (
  environment text primary key,
  repository text not null,
  commit_sha text not null,
  foreign key (environment, repository, commit_sha) references context_index.snapshot
);

create function context_index.activate(env text, repo text, sha text) returns void
language plpgsql security definer set search_path = pg_catalog as $$
begin
  -- O gatilho e a unicidade de caminho tornam a contagem suficiente.
  if not exists (
    select from context_index.snapshot
    where environment = env and repository = repo and commit_sha = sha
      and cardinality(paths) = (
        select count(*) from context_index.document
        where environment = env and repository = repo and commit_sha = sha
      )
  ) then
    raise exception 'Inventário incompleto';
  end if;
  insert into context_index.active values (env, repo, sha)
  on conflict (environment) do update
    set repository = excluded.repository, commit_sha = excluded.commit_sha;
end $$;

revoke all on function context_index.activate(text,text,text) from public;
grant execute on function context_index.activate(text,text,text) to context_loader;

-- O LEFT JOIN preserva a origem mesmo após a última exclusão.
create view context_index.published as
  select environment, repository, commit_sha, id, path, title, body, content_hash
  from context_index.active left join context_index.document
    using (environment, repository, commit_sha);
grant select on context_index.published to context_reader;
commit;

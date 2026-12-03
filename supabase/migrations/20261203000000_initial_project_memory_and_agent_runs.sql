create extension if not exists vector;
create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null,
 objective text not null default '',
 constraints jsonb not null default '[]'::jsonb,
 status text not null default 'active',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.agent_runs (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 agent_id text not null,
 role text not null,
 provider text not null,
 model text not null default '',
 input jsonb not null default '{}'::jsonb,
 output text not null default '',
 status text not null default 'completed',
 latency_ms integer,
 created_at timestamptz not null default now()
);
create table if not exists public.project_memory (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.projects(id) on delete cascade,
 kind text not null,
 title text not null default '',
 content text not null default '',
 embedding vector(1536),
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists projects_owner_updated_idx on public.projects(owner_id,updated_at desc);
create index if not exists agent_runs_project_created_idx on public.agent_runs(project_id,created_at desc);
create index if not exists project_memory_project_created_idx on public.project_memory(project_id,created_at desc);
alter table public.projects enable row level security;
alter table public.agent_runs enable row level security;
alter table public.project_memory enable row level security;
drop policy if exists "projects_owner_manage" on public.projects;
create policy "projects_owner_manage" on public.projects for all to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
drop policy if exists "agent_runs_owner_access" on public.agent_runs;
create policy "agent_runs_owner_access" on public.agent_runs for all to authenticated using (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid())) with check (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid()));
drop policy if exists "project_memory_owner_access" on public.project_memory;
create policy "project_memory_owner_access" on public.project_memory for all to authenticated using (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid())) with check (exists(select 1 from public.projects p where p.id=project_id and p.owner_id=auth.uid()));

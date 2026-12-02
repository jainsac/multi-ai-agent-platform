create extension if not exists vector with schema extensions;
create table if not exists projects(id uuid primary key default gen_random_uuid(),name text not null,objective text,created_at timestamptz not null default now());
create table if not exists agent_runs(id uuid primary key default gen_random_uuid(),project_id uuid references projects(id) on delete cascade,agent_id text,role text,provider text,model text,input jsonb,output text,status text not null default 'completed',latency_ms integer,created_at timestamptz not null default now());
create index if not exists agent_runs_project_created_idx on agent_runs(project_id,created_at desc);
create table if not exists project_memory(id uuid primary key default gen_random_uuid(),project_id uuid not null references projects(id) on delete cascade,kind text not null,title text not null,content text not null,created_at timestamptz not null default now());
create index if not exists project_memory_project_created_idx on project_memory(project_id,created_at desc);

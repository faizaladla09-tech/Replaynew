create table if not exists public.replays (
  id uuid primary key,
  title text not null,
  slug text not null unique,
  description text default '',
  category text default 'General',
  duration text default '-',
  poster text default '',
  featured boolean not null default false,
  published boolean not null default true,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.access_tokens (
  id uuid primary key,
  token text not null unique,
  type text not null check (type in ('membership', 'replay')),
  replay_id uuid references public.replays(id) on delete cascade,
  issued_to text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_replays_slug on public.replays (slug);
create index if not exists idx_replays_published on public.replays (published);
create index if not exists idx_access_tokens_token on public.access_tokens (token);
create index if not exists idx_access_tokens_expires_at on public.access_tokens (expires_at);

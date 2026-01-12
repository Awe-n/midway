-- Create sessions table
create table if not exists public.sessions (
  id text primary key,
  person_a_lat double precision not null,
  person_a_lng double precision not null,
  person_b_lat double precision,
  person_b_lng double precision,
  created_at timestamp with time zone default now(),
  expires_at timestamp with time zone default (now() + interval '24 hours')
);

-- Enable real-time
alter publication supabase_realtime add table sessions;

-- Row Level Security (public read/write for MVP)
alter table public.sessions enable row level security;

create policy "Anyone can read sessions"
  on public.sessions for select
  using (true);

create policy "Anyone can insert sessions"
  on public.sessions for insert
  with check (true);

create policy "Anyone can update sessions"
  on public.sessions for update
  using (true);

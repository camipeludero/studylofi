-- studylofi: one saved desk per signed-in user (see docs/accounts_PLAN.md).
-- Run once in Neon Console > SQL Editor, on the branch you're setting up.

create table if not exists public.desk_state (
  user_id    text primary key default (auth.user_id()),
  data       jsonb not null default '{}',          -- { "studylofi.key": { "v": value, "t": ms } }
  version    integer not null default 1,           -- bumped on every write (optimistic updates)
  updated_at timestamptz not null default now(),
  constraint small_doc check (pg_column_size(data) < 1048576)  -- 1 MB cap
);

-- only the owner can see or change their row
alter table public.desk_state enable row level security;

drop policy if exists "own row" on public.desk_state;
create policy "own row" on public.desk_state
  for all to authenticated
  using (user_id = auth.user_id())
  with check (user_id = auth.user_id());

-- signed-in users may read/write rows (RLS narrows it to their own); nobody else
revoke all on public.desk_state from public;
grant select, insert, update, delete on public.desk_state to authenticated;

-- keep updated_at honest
create or replace function public.touch_desk_state() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists touch_desk_state on public.desk_state;
create trigger touch_desk_state before update on public.desk_state
  for each row execute function public.touch_desk_state();

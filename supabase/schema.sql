-- ═══════════════════════════════════════════════════════════════════
--  Tasktopia – Supabase database setup
--  Run this whole file once in: Supabase Dashboard → SQL Editor → New query → Run
--  (Safe to run again – it only creates what is missing.)
-- ═══════════════════════════════════════════════════════════════════


-- ───────────────────────── 1. TABLES ─────────────────────────

create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  code        text not null default '' check (char_length(code) <= 12),
  color       text not null default 'lav'
              check (color in ('lav','blush','peach','mint','cloud','lemon','coral','teal')),
  created_at  timestamptz not null default now()
);

create table if not exists public.tasks (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 100),
  description    text not null default '' check (char_length(description) <= 500),
  course_id      uuid references public.courses (id) on delete set null,  -- deleting a course keeps its tasks
  category       text not null default 'assignment'
                 check (category in ('assignment','exam','quiz','lab','project','personal')),
  priority       text not null default 'medium' check (priority in ('low','medium','high')),
  status         text not null default 'todo' check (status in ('todo','doing','done')),
  completed      boolean not null default false,
  due_at         timestamptz,
  all_day        boolean not null default true,
  pinned         boolean not null default false,
  subtasks       jsonb not null default '[]'::jsonb
                 check (jsonb_typeof(subtasks) = 'array' and jsonb_array_length(subtasks) <= 15),
  focus_minutes  integer not null default 0 check (focus_minutes >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  completed_at   timestamptz,
  constraint completed_matches_status check (completed = (status = 'done'))
);

create table if not exists public.focus_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  task_id     uuid references public.tasks (id) on delete set null,
  minutes     integer not null check (minutes between 1 and 180),
  created_at  timestamptz not null default now()
);

create index if not exists tasks_user_id_idx          on public.tasks (user_id);
create index if not exists tasks_course_id_idx        on public.tasks (course_id);
create index if not exists courses_user_id_idx        on public.courses (user_id);
create index if not exists focus_sessions_user_id_idx on public.focus_sessions (user_id);


-- ───────────────────────── 2. ROW LEVEL SECURITY ─────────────────────────
--  READ  : a logged-in student can read ONLY rows where user_id = their own id.
--  WRITE : there are NO insert/update/delete policies, so the browser cannot
--          write at all. Every change goes through an Edge Function, which
--          checks the login + ownership and then writes with the secret key.

alter table public.tasks          enable row level security;
alter table public.courses        enable row level security;
alter table public.focus_sessions enable row level security;

drop policy if exists "Students read own tasks" on public.tasks;
create policy "Students read own tasks" on public.tasks
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students read own courses" on public.courses;
create policy "Students read own courses" on public.courses
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students read own focus sessions" on public.focus_sessions;
create policy "Students read own focus sessions" on public.focus_sessions
  for select to authenticated
  using ((select auth.uid()) = user_id);


-- ───────────────────────── 3. REALTIME ─────────────────────────
--  Lets the dashboard update instantly when a row changes.
--  (Realtime also respects the RLS policies above.)

do $$
declare t text;
begin
  foreach t in array array['tasks', 'courses', 'focus_sessions'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;


-- ───────────────────────── 4. EXTRA HARDENING ─────────────────────────

-- 4a. Least privilege: the browser roles may only READ these tables.
--     (RLS already blocks writes – this removes the permission completely,
--      so even a mistaken policy later could not allow a browser write.)
revoke all on public.tasks, public.courses, public.focus_sessions from anon, authenticated;
grant select on public.tasks, public.courses, public.focus_sessions to authenticated;   -- read only
-- (logged-out visitors – the "anon" role – get no access at all)

-- 4b. A task may only link to a course owned by the SAME student,
--     and a focus session only to the student's own task.
--     (Checked by the database itself, even for the server's secret key.)
create or replace function public.enforce_task_course_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.course_id is not null and not exists (
    select 1 from public.courses c where c.id = new.course_id and c.user_id = new.user_id
  ) then
    raise exception 'Course does not belong to this user' using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_session_task_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.task_id is not null and not exists (
    select 1 from public.tasks t where t.id = new.task_id and t.user_id = new.user_id
  ) then
    raise exception 'Task does not belong to this user' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop function if exists public.enforce_same_owner() cascade;  -- older version of this script

drop trigger if exists tasks_same_owner on public.tasks;
create trigger tasks_same_owner
  before insert or update of course_id, user_id on public.tasks
  for each row execute function public.enforce_task_course_owner();

drop trigger if exists focus_sessions_same_owner on public.focus_sessions;
create trigger focus_sessions_same_owner
  before insert or update of task_id, user_id on public.focus_sessions
  for each row execute function public.enforce_session_task_owner();

-- 4c. The owner of a row can never be changed after it is created.
create or replace function public.prevent_owner_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id then
    raise exception 'user_id cannot be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_lock_owner on public.tasks;
create trigger tasks_lock_owner before update on public.tasks
  for each row execute function public.prevent_owner_change();
drop trigger if exists courses_lock_owner on public.courses;
create trigger courses_lock_owner before update on public.courses
  for each row execute function public.prevent_owner_change();
drop trigger if exists focus_sessions_lock_owner on public.focus_sessions;
create trigger focus_sessions_lock_owner before update on public.focus_sessions
  for each row execute function public.prevent_owner_change();

-- 4d. Request log used by the Edge Functions for rate limiting.
--     Nobody can read or write it from the browser.
create table if not exists public.api_requests (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  fn          text not null,
  created_at  timestamptz not null default now()
);
create index if not exists api_requests_user_time_idx on public.api_requests (user_id, created_at);
alter table public.api_requests enable row level security;
revoke all on public.api_requests from anon, authenticated;

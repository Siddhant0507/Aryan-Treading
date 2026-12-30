-- Task board. Run after project-stages.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  -- Deleted together with its project.
  project_id uuid not null references public.projects (id) on delete cascade,
  -- Stage or NOC it belongs to, e.g. "Water NOC".
  topic text,
  assigned_to uuid references public.profiles (id) on delete set null,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  deadline date not null,
  notes text,
  -- Ordered list of {name, done}.
  checklist jsonb not null default '[]'::jsonb check (jsonb_typeof(checklist) = 'array'),
  -- Set by the trigger below.
  done_on date,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_project_id_idx on public.tasks (project_id);
create index if not exists tasks_assigned_to_idx on public.tasks (assigned_to);
create index if not exists tasks_created_by_idx on public.tasks (created_by);

-- Keeps the finished day and the last change in step with every save.
create or replace function public.set_task_dates() returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status <> 'done' then
    new.done_on := null;
  elsif tg_op = 'INSERT' or old.status <> 'done' then
    new.done_on := (now() at time zone 'Asia/Kolkata')::date;
  end if;
  return new;
end;
$$;

drop trigger if exists set_task_dates on public.tasks;
create trigger set_task_dates
  before insert or update on public.tasks
  for each row execute function public.set_task_dates();

alter table public.tasks enable row level security;
revoke all on public.tasks from anon, authenticated;
grant select, insert, delete on public.tasks to authenticated;
grant update (
  title, project_id, topic, assigned_to, priority, status, deadline, notes, checklist
) on public.tasks to authenticated;
grant all on public.tasks to service_role;

drop policy if exists "Admin and staff can view tasks" on public.tasks;
create policy "Admin and staff can view tasks"
  on public.tasks for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

-- The admin allots tasks to anyone; staff add tasks only for themselves.
drop policy if exists "Admin adds tasks, staff add their own" on public.tasks;
create policy "Admin adds tasks, staff add their own"
  on public.tasks for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
          and assigned_to = (select auth.uid()))
    )
  );

-- Staff can't edit other people's tasks, or hand their own to someone else.
drop policy if exists "Admin edits tasks, staff edit their own" on public.tasks;
create policy "Admin edits tasks, staff edit their own"
  on public.tasks for update to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
        and assigned_to = (select auth.uid()))
  )
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
        and assigned_to = (select auth.uid()))
  );

drop policy if exists "Admin can delete tasks" on public.tasks;
create policy "Admin can delete tasks"
  on public.tasks for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

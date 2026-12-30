-- Comments on tasks. Run after tasks.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.

create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  -- Deleted together with its task.
  task_id uuid not null references public.tasks (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists task_comments_task_id_idx on public.task_comments (task_id);
create index if not exists task_comments_created_by_idx on public.task_comments (created_by);

alter table public.task_comments enable row level security;
revoke all on public.task_comments from anon, authenticated;
grant select on public.task_comments to authenticated;
-- The time is always the database's own.
grant insert (task_id, body, created_by) on public.task_comments to authenticated;
grant all on public.task_comments to service_role;

drop policy if exists "Admin and staff can view task comments" on public.task_comments;
create policy "Admin and staff can view task comments"
  on public.task_comments for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

-- The admin comments on any task; staff on the tasks allotted to them.
drop policy if exists "Admin comments on tasks, staff on their own" on public.task_comments;
create policy "Admin comments on tasks, staff on their own"
  on public.task_comments for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
          and exists (
            select 1 from public.tasks t
            where t.id = task_id and t.assigned_to = (select auth.uid())
          ))
    )
  );

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

-- Government fees and challans per project. Run after projects.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.

create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  -- Deleted together with its project.
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  -- Rupees.
  amount numeric(14, 2) not null check (amount > 0),
  due_on date not null,
  -- Empty until it is paid. The app works out Pending and Overdue from due_on.
  paid_on date,
  receipt text,
  note text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists fees_project_id_idx on public.fees (project_id);
create index if not exists fees_created_by_idx on public.fees (created_by);

alter table public.fees enable row level security;
revoke all on public.fees from anon, authenticated;
grant select, insert, delete on public.fees to authenticated;
grant update (project_id, name, amount, due_on, paid_on, receipt, note) on public.fees to authenticated;
grant all on public.fees to service_role;

-- Only the admin sees or changes fees.
drop policy if exists "Admin can view fees" on public.fees;
create policy "Admin can view fees"
  on public.fees for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can add fees" on public.fees;
create policy "Admin can add fees"
  on public.fees for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and created_by = (select auth.uid())
  );

drop policy if exists "Admin can edit fees" on public.fees;
create policy "Admin can edit fees"
  on public.fees for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete fees" on public.fees;
create policy "Admin can delete fees"
  on public.fees for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

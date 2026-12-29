-- Projects table. Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  authority text not null check (authority in ('pcmc', 'pmrda', 'np')),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 200),
  client_phone text,
  client_email text,
  location text,
  survey_no text,
  ward text,
  plot_area_sqm numeric check (plot_area_sqm > 0),
  expected_completion date,
  building_use text not null,
  lead_id uuid references public.profiles (id) on delete set null,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index projects_lead_id_idx on public.projects (lead_id);
create index projects_created_by_idx on public.projects (created_by);

alter table public.projects enable row level security;

-- Signed-in admin and staff can view and add projects. There is no edit or
-- delete policy yet, so the database refuses both until those are built.
revoke all on public.projects from anon, authenticated;
grant select, insert on public.projects to authenticated;
grant all on public.projects to service_role;

create policy "Admin and staff can view projects"
  on public.projects for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

create policy "Admin and staff can add projects"
  on public.projects for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
    and created_by = (select auth.uid())
  );

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

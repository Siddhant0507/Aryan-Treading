-- Site visits with progress photos. Run after projects.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.

create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  -- Deleted together with its project.
  project_id uuid not null references public.projects (id) on delete cascade,
  visited_by uuid references public.profiles (id) on delete set null,
  visited_on date not null,
  stage text not null check (char_length(stage) between 1 and 200),
  observations text not null check (char_length(btrim(observations)) between 1 and 4000),
  issues text,
  -- Percent of the construction that is finished.
  complete smallint check (complete between 0 and 100),
  next_visit_on date,
  -- Files in the visit-photos bucket.
  photos text[] not null default '{}' check (cardinality(photos) <= 10),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists site_visits_project_id_idx on public.site_visits (project_id);
create index if not exists site_visits_visited_by_idx on public.site_visits (visited_by);
create index if not exists site_visits_created_by_idx on public.site_visits (created_by);

alter table public.site_visits enable row level security;
revoke all on public.site_visits from anon, authenticated;
grant select, insert, delete on public.site_visits to authenticated;
grant update (
  project_id, visited_by, visited_on, stage, observations, issues, complete, next_visit_on, photos
) on public.site_visits to authenticated;
grant all on public.site_visits to service_role;

drop policy if exists "Admin and staff can view site visits" on public.site_visits;
create policy "Admin and staff can view site visits"
  on public.site_visits for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

-- The admin logs visits for anyone; staff log and edit only their own.
drop policy if exists "Admin logs visits, staff log their own" on public.site_visits;
create policy "Admin logs visits, staff log their own"
  on public.site_visits for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
          and visited_by = (select auth.uid()))
    )
  );

drop policy if exists "Admin edits visits, staff edit their own" on public.site_visits;
create policy "Admin edits visits, staff edit their own"
  on public.site_visits for update to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
        and visited_by = (select auth.uid()))
  )
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'staff'
        and visited_by = (select auth.uid()))
  );

drop policy if exists "Admin can delete site visits" on public.site_visits;
create policy "Admin can delete site visits"
  on public.site_visits for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Private: only the app's server can hand out links to upload or see a photo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('visit-photos', 'visit-photos', false, 5242880, array['image/jpeg'])
  on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

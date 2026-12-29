-- Edit, delete and stage updates for projects. Run after projects.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Existing projects are kept; they start as Active in stage 1.

alter table public.projects
  add column if not exists status text not null default 'active'
    check (status in ('active', 'hold', 'completed')),
  -- 1 to 3 is the stage in progress; 4 means all three are approved.
  add column if not exists stage smallint not null default 1
    check (stage between 1 and 4),
  add column if not exists floors text;

-- Only the admin creates, edits and deletes projects. Staff can view them.
drop policy if exists "Admin and staff can add projects" on public.projects;
drop policy if exists "Admin can add projects" on public.projects;
create policy "Admin can add projects"
  on public.projects for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and created_by = (select auth.uid())
  );

drop policy if exists "Admin can edit projects" on public.projects;
create policy "Admin can edit projects"
  on public.projects for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin can delete projects" on public.projects;
create policy "Admin can delete projects"
  on public.projects for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant delete on public.projects to authenticated;
grant update (
  name, authority, client_name, client_phone, client_email, location, survey_no,
  ward, plot_area_sqm, expected_completion, building_use, lead_id, status, stage, floors
) on public.projects to authenticated;

-- History of stage updates. Deleted together with its project.
create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  stage smallint not null check (stage between 1 and 3),
  kind text not null check (kind in ('note', 'approved', 'hold', 'resume')),
  happened_on date not null,
  reference text,
  note text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists project_updates_project_id_idx on public.project_updates (project_id);
create index if not exists project_updates_created_by_idx on public.project_updates (created_by);

alter table public.project_updates enable row level security;
revoke all on public.project_updates from anon, authenticated;
grant select, insert on public.project_updates to authenticated;
grant all on public.project_updates to service_role;

drop policy if exists "Admin and staff can view project updates" on public.project_updates;
create policy "Admin and staff can view project updates"
  on public.project_updates for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

drop policy if exists "Admin can add project updates" on public.project_updates;
create policy "Admin can add project updates"
  on public.project_updates for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and created_by = (select auth.uid())
  );

-- Changes the project and writes its history in one step, so they can't disagree.
-- Runs as the caller, so the admin-only rules above still apply.
create or replace function public.record_project_update(
  p_project_id uuid,
  p_stage smallint,
  p_kind text,
  p_happened_on date,
  p_reference text,
  p_note text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_stage smallint;
begin
  select stage into current_stage from public.projects where id = p_project_id for update;
  if not found then
    raise exception 'project not found' using errcode = 'P0002';
  end if;
  -- Someone else moved the project on since the page was opened.
  if current_stage <> p_stage or (p_kind = 'approved' and current_stage > 3) then
    raise exception 'stage has changed' using errcode = 'P0001';
  end if;

  if p_kind = 'approved' then
    update public.projects
      set stage = current_stage + 1,
          status = case when current_stage = 3 then 'completed' else 'active' end
      where id = p_project_id;
  elsif p_kind = 'hold' then
    update public.projects set status = 'hold' where id = p_project_id;
  elsif p_kind = 'resume' then
    update public.projects set status = 'active' where id = p_project_id;
  end if;

  insert into public.project_updates (project_id, stage, kind, happened_on, reference, note)
    values (p_project_id, least(current_stage, 3), p_kind, p_happened_on, p_reference, p_note);
end;
$$;

revoke execute on function public.record_project_update from public, anon;
grant execute on function public.record_project_update to authenticated;

-- Let the app see the changes straight away.
notify pgrst, 'reload schema';

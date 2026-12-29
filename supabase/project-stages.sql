-- Per-project approval stages and NOCs. Run after projects-edit.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Existing projects and their history are kept and converted.

alter table public.projects add column if not exists nocs text[] not null
  default array['Water NOC', 'Drainage NOC', 'Garden NOC', 'Property tax NOC', 'Tree authority NOC'];
alter table public.project_updates add column if not exists stage_key text;

-- stages: ordered list of {key, name, status, date}. The first one that is not
-- approved or not_needed is the current stage. The old stage numbers (1 to 4) are
-- converted only when this column is first added, so a later run can't reset it.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'projects' and column_name = 'stages'
  ) then
    return;
  end if;

  alter table public.projects add column stages jsonb not null default '[
    {"key": "bp", "name": "Building permission", "status": "in_progress", "date": null},
    {"key": "plinth", "name": "Plinth checking", "status": "not_started", "date": null},
    {"key": "oc", "name": "Occupancy certificate", "status": "not_started", "date": null}
  ]'::jsonb check (jsonb_typeof(stages) = 'array' and jsonb_array_length(stages) > 0);

  update public.projects p set stages = (
    select jsonb_agg(
      jsonb_build_object(
        'key', s.key,
        'name', s.name,
        'status', case when s.n < p.stage then 'approved'
                       when s.n = p.stage then 'in_progress'
                       else 'not_started' end,
        'date', case
          when s.n < p.stage then
            (select max(u.happened_on) from public.project_updates u
              where u.project_id = p.id and u.stage = s.n and u.kind = 'approved')
          when s.n = p.stage and s.n = 1 then
            (p.created_at at time zone 'Asia/Kolkata')::date
          when s.n = p.stage then
            (select max(u.happened_on) from public.project_updates u
              where u.project_id = p.id and u.stage = s.n - 1 and u.kind = 'approved')
        end
      ) order by s.n
    )
    from (values (1, 'bp', 'Building permission'),
                 (2, 'plinth', 'Plinth checking'),
                 (3, 'oc', 'Occupancy certificate')) as s (n, key, name)
  );
  update public.project_updates
    set stage_key = case stage when 1 then 'bp' when 2 then 'plinth' else 'oc' end;
end;
$$;

alter table public.projects drop column if exists stage;
alter table public.project_updates drop column if exists stage;
alter table public.project_updates alter column stage_key set not null;
alter table public.project_updates drop constraint if exists project_updates_kind_check;
alter table public.project_updates add constraint project_updates_kind_check
  check (kind in ('note', 'started', 'approved', 'hold', 'resume'));

grant update (stages, nocs) on public.projects to authenticated;

-- Changes the project and writes its history in one step, so they can't disagree.
-- Runs as the caller, so the admin-only rules still apply.
drop function if exists public.record_project_update(uuid, smallint, text, date, text, text);
create or replace function public.record_project_update(
  p_project_id uuid,
  p_stage_key text,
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
  v_stages jsonb;
  v_current int;
  v_next int;
  v_key text;
begin
  select stages into v_stages from public.projects where id = p_project_id for update;
  if not found then
    raise exception 'project not found' using errcode = 'P0002';
  end if;

  select min(e.n) - 1 into v_current
    from jsonb_array_elements(v_stages) with ordinality as e (s, n)
    where e.s ->> 'status' not in ('approved', 'not_needed');
  v_key := v_stages -> v_current ->> 'key';
  -- Someone else moved the project on since the page was opened.
  if v_key is distinct from p_stage_key
    or (v_key is null and p_kind in ('started', 'approved')) then
    raise exception 'stage has changed' using errcode = 'P0001';
  end if;

  if p_kind = 'approved' then
    v_stages := jsonb_set(v_stages, array[v_current::text],
      (v_stages -> v_current) || jsonb_build_object('status', 'approved', 'date', p_happened_on));
    select min(e.n) - 1 into v_next
      from jsonb_array_elements(v_stages) with ordinality as e (s, n)
      where e.s ->> 'status' not in ('approved', 'not_needed');
    if v_stages -> v_next ->> 'status' = 'not_started' then
      v_stages := jsonb_set(v_stages, array[v_next::text],
        (v_stages -> v_next) || jsonb_build_object('status', 'in_progress', 'date', p_happened_on));
    end if;
    update public.projects
      set stages = v_stages, status = case when v_next is null then 'completed' else 'active' end
      where id = p_project_id;
  elsif p_kind = 'started' then
    update public.projects
      set status = 'active',
          stages = jsonb_set(v_stages, array[v_current::text],
            (v_stages -> v_current) || jsonb_build_object('status', 'in_progress', 'date', p_happened_on))
      where id = p_project_id;
  elsif p_kind = 'hold' then
    update public.projects set status = 'hold' where id = p_project_id;
  elsif p_kind = 'resume' then
    update public.projects set status = 'active' where id = p_project_id;
  end if;

  -- With every stage approved, the entry goes under the last one.
  if v_key is null then
    select e.s ->> 'key' into v_key
      from jsonb_array_elements(v_stages) with ordinality as e (s, n)
      where e.s ->> 'status' <> 'not_needed' order by e.n desc limit 1;
  end if;
  insert into public.project_updates (project_id, stage_key, kind, happened_on, reference, note)
    values (p_project_id, v_key, p_kind, p_happened_on, p_reference, p_note);
end;
$$;

revoke execute on function public.record_project_update from public, anon;
grant execute on function public.record_project_update to authenticated;

-- Let the app see the changes straight away.
notify pgrst, 'reload schema';

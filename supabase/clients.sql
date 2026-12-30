-- Clients, linked to their projects. Run after project-stages.sql:
-- Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- The clients already typed into your projects are added to the list.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  phone text,
  email text,
  address text,
  notes text,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists clients_created_by_idx on public.clients (created_by);

-- A client who still has projects can't be deleted.
alter table public.projects
  add column if not exists client_id uuid references public.clients (id) on delete restrict;
create index if not exists projects_client_id_idx on public.projects (client_id);
-- Lets the admin give a project another client.
grant update (client_id) on public.projects to authenticated;

alter table public.clients enable row level security;
revoke all on public.clients from anon, authenticated;
grant select, insert, delete on public.clients to authenticated;
grant update (name, phone, email, address, notes) on public.clients to authenticated;
grant all on public.clients to service_role;

-- Admin and staff view, add and edit clients. Only the admin deletes them.
drop policy if exists "Admin and staff can view clients" on public.clients;
create policy "Admin and staff can view clients"
  on public.clients for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

drop policy if exists "Admin and staff can add clients" on public.clients;
create policy "Admin and staff can add clients"
  on public.clients for insert to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff')
    and created_by = (select auth.uid())
  );

drop policy if exists "Admin and staff can edit clients" on public.clients;
create policy "Admin and staff can edit clients"
  on public.clients for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'))
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'staff'));

drop policy if exists "Admin can delete clients" on public.clients;
create policy "Admin can delete clients"
  on public.clients for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Off while this script links the existing projects, so their details stay as they are.
drop trigger if exists push_project_client on public.projects;

-- Links a project to the client named in it: the one it already has, else a client
-- with the same name whose phone and email don't differ, else a new one.
create or replace function public.link_project_client() returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  c public.clients;
begin
  if new.client_id is not null then
    select * into c from public.clients where id = new.client_id;
    if found and lower(btrim(c.name)) = lower(btrim(new.client_name)) then
      return new;
    end if;
  end if;

  select * into c from public.clients k
    where lower(btrim(k.name)) = lower(btrim(new.client_name))
      and (k.phone is null or new.client_phone is null
        or right(regexp_replace(k.phone, '\D', '', 'g'), 10)
         = right(regexp_replace(new.client_phone, '\D', '', 'g'), 10))
      and (k.email is null or new.client_email is null
        or lower(k.email) = lower(new.client_email))
    order by (k.phone is not null and new.client_phone is not null) desc, k.created_at
    limit 1;
  if found then
    new.client_name := c.name;
    new.client_phone := coalesce(new.client_phone, c.phone);
    new.client_email := coalesce(new.client_email, c.email);
  else
    insert into public.clients (name, phone, email)
      values (btrim(new.client_name), new.client_phone, new.client_email)
      returning * into c;
  end if;
  new.client_id := c.id;
  return new;
end;
$$;

drop trigger if exists link_project_client on public.projects;
create trigger link_project_client
  before insert or update of client_id, client_name, client_phone, client_email on public.projects
  for each row execute function public.link_project_client();

-- Bring in the clients of existing projects.
update public.projects set client_name = client_name where client_id is null;

-- A phone or email changed in a project is changed for its client too.
create or replace function public.push_project_client() returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.clients
    set name = new.client_name, phone = new.client_phone, email = new.client_email
    where id = new.client_id
      and (name, phone, email) is distinct from (new.client_name, new.client_phone, new.client_email);
  return null;
end;
$$;

create trigger push_project_client
  after insert or update of client_name, client_phone, client_email on public.projects
  for each row execute function public.push_project_client();

-- An edited client is updated in all their projects. Runs with the owner's rights
-- because staff may edit clients but not projects; it touches only these three columns.
create or replace function public.push_client_to_projects() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.projects
    set client_name = new.name, client_phone = new.phone, client_email = new.email
    where client_id = new.id
      and (client_name, client_phone, client_email) is distinct from (new.name, new.phone, new.email);
  return null;
end;
$$;
revoke execute on function public.push_client_to_projects from public, anon, authenticated;

drop trigger if exists push_client_to_projects on public.clients;
create trigger push_client_to_projects
  after update of name, phone, email on public.clients
  for each row execute function public.push_client_to_projects();

-- Let the app see the new table straight away.
notify pgrst, 'reload schema';

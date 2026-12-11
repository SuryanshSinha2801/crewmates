-- Crewmates database schema
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to re-run on an empty project; it does not drop existing data.

-- ---------------------------------------------------------------------------
-- Allowed email domains (single source of truth for "VIT emails only")
-- Only student accounts (@vitstudent.ac.in) can sign in; staff (@vit.ac.in) cannot.
-- ---------------------------------------------------------------------------
create table if not exists public.allowed_email_domains (
  domain text primary key
);

insert into public.allowed_email_domains (domain)
values ('vitstudent.ac.in')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  full_name    text,
  avatar_url   text,
  branch       text,
  year         int check (year between 1 and 5),
  bio          text check (char_length(bio) <= 500),
  skills       text[] not null default '{}',
  interests    text[] not null default '{}',
  looking_for  text[] not null default '{}',
  availability text,
  onboarded    boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table if not exists public.projects (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references public.profiles (id) on delete cascade,
  title         text not null check (char_length(title) between 3 and 120),
  description   text not null check (char_length(description) between 10 and 4000),
  category      text not null,
  skills_needed text[] not null default '{}',
  tags          text[] not null default '{}',
  team_size     int not null default 4 check (team_size between 2 and 20),
  status        text not null default 'recruiting'
                check (status in ('recruiting', 'in_progress', 'completed')),
  created_at    timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       text not null default 'member' check (role in ('owner', 'member')),
  joined_at  timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.join_requests (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  message    text check (char_length(message) <= 500),
  status     text not null default 'pending'
             check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (project_id, user_id)
);

create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  project_id uuid not null references public.projects (id) on delete cascade,
  sender_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists follows_followee_idx on public.follows (followee_id);
create index if not exists project_members_user_idx on public.project_members (user_id);
create index if not exists join_requests_project_idx on public.join_requests (project_id);
create index if not exists messages_project_idx on public.messages (project_id, created_at);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- True when the email's domain is in allowed_email_domains.
create or replace function public.is_allowed_email(email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.allowed_email_domains d
    where d.domain = lower(split_part(email, '@', 2))
  );
$$;

-- True when the signed-in user is on the project's team.
-- security definer so policies can call it without recursing into RLS.
create or replace function public.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.project_members m
    where m.project_id = p_project_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_project_owner(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.owner_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

-- New sign-up: reject non-VIT emails, otherwise create the profile row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_allowed_email(new.email) then
    raise exception 'Only VIT student emails (@vitstudent.ac.in) can sign in (got %)', new.email
      using errcode = 'P0001';
  end if;

  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- New project: the student who posted it joins its team as owner.
create or replace function public.handle_new_project()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_project_created on public.projects;
create trigger on_project_created
  after insert on public.projects
  for each row execute function public.handle_new_project();

-- ---------------------------------------------------------------------------
-- Accept or decline a join request (only the project owner may call it)
-- ---------------------------------------------------------------------------
create or replace function public.respond_to_join_request(p_request_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req   public.join_requests%rowtype;
  proj  public.projects%rowtype;
  n     int;
begin
  select * into req from public.join_requests where id = p_request_id for update;
  if not found then
    raise exception 'Request not found';
  end if;

  select * into proj from public.projects where id = req.project_id;
  if proj.owner_id is distinct from auth.uid() then
    raise exception 'Only the student who posted this project can respond';
  end if;

  if req.status <> 'pending' then
    raise exception 'This request was already %', req.status;
  end if;

  if p_accept then
    select count(*) into n from public.project_members where project_id = proj.id;
    if n >= proj.team_size then
      raise exception 'The team is already full';
    end if;

    update public.join_requests set status = 'accepted' where id = req.id;
    insert into public.project_members (project_id, user_id, role)
    values (proj.id, req.user_id, 'member')
    on conflict do nothing;
  else
    update public.join_requests set status = 'declined' where id = req.id;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Ranked feed: open projects scored against the signed-in student
--   score = 3*S + 2*I + 2*C + R
--   S = needed skills the student has, I = tags matching interests,
--   C = category is one the student is looking for, R = recency (1 / 0.5 / 0)
-- ---------------------------------------------------------------------------
create or replace function public.ranked_projects()
returns table (
  id             uuid,
  title          text,
  description    text,
  category       text,
  skills_needed  text[],
  tags           text[],
  team_size      int,
  created_at     timestamptz,
  owner_id       uuid,
  owner_name     text,
  member_count   int,
  matched_skills text[],
  matched_tags   text[],
  score          numeric,
  request_status text
)
language sql
stable
security invoker
set search_path = public
as $$
  with me as (
    select skills, interests, looking_for
    from public.profiles
    where id = auth.uid()
  ),
  counts as (
    select project_id, count(*)::int as n
    from public.project_members
    group by project_id
  )
  select
    p.id,
    p.title,
    p.description,
    p.category,
    p.skills_needed,
    p.tags,
    p.team_size,
    p.created_at,
    p.owner_id,
    o.full_name as owner_name,
    coalesce(c.n, 0) as member_count,
    ms.arr as matched_skills,
    mt.arr as matched_tags,
    (
      3 * cardinality(ms.arr)
      + 2 * cardinality(mt.arr)
      + case when p.category = any (me.looking_for) then 2 else 0 end
      + case
          when now() - p.created_at < interval '7 days' then 1
          when now() - p.created_at < interval '30 days' then 0.5
          else 0
        end
    )::numeric as score,
    jr.status as request_status
  from public.projects p
  cross join me
  join public.profiles o on o.id = p.owner_id
  left join counts c on c.project_id = p.id
  left join public.join_requests jr
    on jr.project_id = p.id and jr.user_id = auth.uid()
  cross join lateral (
    select coalesce(array_agg(s), '{}') as arr
    from unnest(p.skills_needed) as s
    where s = any (me.skills)
  ) ms
  cross join lateral (
    select coalesce(array_agg(t), '{}') as arr
    from unnest(p.tags) as t
    where t = any (me.interests)
  ) mt
  where p.status = 'recruiting'
    and p.owner_id <> auth.uid()
    and coalesce(c.n, 0) < p.team_size
    and not exists (
      select 1 from public.project_members m
      where m.project_id = p.id and m.user_id = auth.uid()
    )
  order by score desc, p.created_at desc;
$$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.allowed_email_domains enable row level security;
alter table public.profiles              enable row level security;
alter table public.follows               enable row level security;
alter table public.projects              enable row level security;
alter table public.project_members       enable row level security;
alter table public.join_requests         enable row level security;
alter table public.messages              enable row level security;

-- allowed_email_domains: readable by anyone (not sensitive), never writable from the app
drop policy if exists "domains are readable" on public.allowed_email_domains;
create policy "domains are readable" on public.allowed_email_domains
  for select to anon, authenticated using (true);

-- profiles: any signed-in student can read; only you can edit yours
drop policy if exists "profiles readable by students" on public.profiles;
create policy "profiles readable by students" on public.profiles
  for select to authenticated using (true);

drop policy if exists "edit own profile" on public.profiles;
create policy "edit own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- follows: any signed-in student can read counts and relationships; only you can follow/unfollow
drop policy if exists "follows readable by students" on public.follows;
create policy "follows readable by students" on public.follows
  for select to authenticated using (true);

drop policy if exists "follow as yourself" on public.follows;
create policy "follow as yourself" on public.follows
  for insert to authenticated with check (follower_id = auth.uid());

drop policy if exists "unfollow as yourself" on public.follows;
create policy "unfollow as yourself" on public.follows
  for delete to authenticated using (follower_id = auth.uid());

-- projects: any signed-in student can read; post as yourself; only the owner edits/deletes
drop policy if exists "projects readable by students" on public.projects;
create policy "projects readable by students" on public.projects
  for select to authenticated using (true);

drop policy if exists "post own project" on public.projects;
create policy "post own project" on public.projects
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists "owner edits project" on public.projects;
create policy "owner edits project" on public.projects
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "owner deletes project" on public.projects;
create policy "owner deletes project" on public.projects
  for delete to authenticated using (owner_id = auth.uid());

-- project_members: team lists are visible; rows are only added by triggers/functions;
-- a member may leave, and the owner may remove members
drop policy if exists "members readable by students" on public.project_members;
create policy "members readable by students" on public.project_members
  for select to authenticated using (true);

drop policy if exists "leave or remove member" on public.project_members;
create policy "leave or remove member" on public.project_members
  for delete to authenticated
  using (
    role = 'member'
    and (user_id = auth.uid() or public.is_project_owner(project_id))
  );

-- join_requests: visible to the sender and the project owner
drop policy if exists "see own or incoming requests" on public.join_requests;
create policy "see own or incoming requests" on public.join_requests
  for select to authenticated
  using (user_id = auth.uid() or public.is_project_owner(project_id));

drop policy if exists "send join request" on public.join_requests;
create policy "send join request" on public.join_requests
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and not public.is_project_member(project_id)
  );

drop policy if exists "cancel pending request" on public.join_requests;
create policy "cancel pending request" on public.join_requests
  for delete to authenticated
  using (user_id = auth.uid() and status = 'pending');

-- messages: only team members can read or send
drop policy if exists "members read chat" on public.messages;
create policy "members read chat" on public.messages
  for select to authenticated using (public.is_project_member(project_id));

drop policy if exists "members send chat" on public.messages;
create policy "members send chat" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.is_project_member(project_id));

-- ---------------------------------------------------------------------------
-- Grants (explicit, so the Data API can see the tables)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.allowed_email_domains to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.follows to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, delete on public.project_members to authenticated;
grant select, insert, delete on public.join_requests to authenticated;
grant select, insert on public.messages to authenticated;

revoke execute on function public.respond_to_join_request(uuid, boolean) from public, anon;
grant execute on function public.respond_to_join_request(uuid, boolean) to authenticated;
revoke execute on function public.ranked_projects() from public, anon;
grant execute on function public.ranked_projects() to authenticated;
-- Helpers: signed-in users only (RLS policies call the membership helpers as the signed-in user).
revoke execute on function public.is_allowed_email(text) from public, anon;
revoke execute on function public.is_project_member(uuid) from public, anon;
revoke execute on function public.is_project_owner(uuid) from public, anon;
grant execute on function public.is_allowed_email(text) to authenticated;
grant execute on function public.is_project_member(uuid) to authenticated;
grant execute on function public.is_project_owner(uuid) to authenticated;
-- Trigger functions are never called directly through the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_project() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Realtime: stream new chat messages (RLS still applies to subscribers)
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

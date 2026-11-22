-- Portfolio content: packages, projects, experiences, tools and keyed site copy.
--
-- Access model
--   anonymous  : read published rows only
--   admin      : full access; an admin is a signed-in user listed in `admins`
-- Row level security is the enforcement. The app's route guard is only UX.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- An admin can see the list; nobody can change it through the API.
-- Add the first admin from the SQL editor (see README → Content).
create policy "admins read admins" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------- shared
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- packages
create table public.packages (
  route text primary key check (route ~ '^[a-z0-9-]+$'),
  npm text not null,
  short text not null,
  dev text not null default '',
  tagline text not null default '',
  peers text[] not null default '{}',
  repo text,
  external boolean not null default true,
  playground boolean not null default false,
  runtime text,
  license text,
  sort integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- projects
create table public.projects (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  dev text not null default '',
  title text not null,
  status text not null default '',
  url text not null default '',
  blurb text not null default '',
  tags text[] not null default '{}',
  role text not null default '',
  period text not null default '',
  problem text not null default '',
  approach text not null default '',
  results jsonb not null default '[]',
  stack text[] not null default '{}',
  gallery jsonb not null default '[]',
  draft boolean not null default false,
  sort integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- experiences
create table public.experiences (
  id text primary key default gen_random_uuid()::text,
  company text not null,
  role text not null default '',
  city text not null default '',
  period text not null default '',
  summary text not null default '',
  highlights text[] not null default '{}',
  tools text[] not null default '{}',
  sort integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- tools
create table public.tools (
  name text primary key,
  category text not null check (category in ('Framework', 'Language', 'Motion', 'Backend', 'Tooling')),
  note text not null default '',
  sort integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- site_content
-- One JSON document per block: 'about', 'numbers', 'contact'.
create table public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- policies
do $$
declare
  t text;
begin
  foreach t in array array['packages', 'projects', 'experiences', 'tools'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "public reads published %1$s" on public.%1$I for select to anon, authenticated using (published or (select public.is_admin()))', t);
    execute format(
      'create policy "admins insert %1$s" on public.%1$I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admins update %1$s" on public.%1$I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admins delete %1$s" on public.%1$I for delete to authenticated using ((select public.is_admin()))', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$I for each row execute function public.touch_updated_at()', t);
    execute format('create index %1$s_sort_idx on public.%1$I (sort)', t);
  end loop;
end;
$$;

alter table public.site_content enable row level security;

create policy "public reads site content" on public.site_content
  for select to anon, authenticated using (true);
create policy "admins insert site content" on public.site_content
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins update site content" on public.site_content
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete site content" on public.site_content
  for delete to authenticated using ((select public.is_admin()));

create trigger touch_site_content before update on public.site_content
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- media
-- Public bucket for project screenshots. Anyone can read a file by URL;
-- only admins can upload, replace or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/avif'])
on conflict (id) do nothing;

create policy "admins upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins update media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins delete media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

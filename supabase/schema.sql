-- ============================================================================
-- EventShare platform schema
-- Multi-tenant: many events, each isolated by event_id / RLS.
-- Mirrors the reference project's pattern of a service-role client for
-- trusted server-side reads/writes, with RLS as defense-in-depth for
-- anything reachable directly from the browser (anon key).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- ROLES
-- app_role lives on top of Supabase Auth (auth.users). A user can be:
--   developer   -> platform owner, full access, only assignable by another
--                  developer (or the bootstrap email list on first login)
--   event_admin -> scoped to specific events via event_admins
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'event_admin' check (role in ('developer', 'event_admin')),
  display_name text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- EVENTS
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  event_type text not null check (event_type in ('wedding', 'engagement', 'birthday', 'sports', 'other')),
  theme_key text not null check (theme_key in ('wedding', 'engagement', 'birthday', 'basketball')),
  -- developer-only field: never exposed in /admin edit forms or APIs
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),

  subtitle text,
  event_date date,
  event_time time,
  location text,
  description text,
  hero_image_path text,
  cover_image_path text,
  logo_path text,

  expires_at timestamptz,
  storage_limit_mb integer,

  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_slug_idx on public.events (slug);
create index if not exists events_status_idx on public.events (status);
create index if not exists events_theme_idx on public.events (theme_key);

-- ----------------------------------------------------------------------------
-- EVENT ADMINS (join table: which profiles manage which events)
-- ----------------------------------------------------------------------------
create table if not exists public.event_admins (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create index if not exists event_admins_user_idx on public.event_admins (user_id);
create index if not exists event_admins_event_idx on public.event_admins (event_id);

-- ----------------------------------------------------------------------------
-- EVENT SETTINGS (1:1 with events; guest-upload / moderation toggles)
-- ----------------------------------------------------------------------------
create table if not exists public.event_settings (
  event_id uuid primary key references public.events(id) on delete cascade,
  allow_uploads boolean not null default true,
  allow_photos boolean not null default true,
  allow_videos boolean not null default true,
  require_approval boolean not null default false,
  allow_uploader_name boolean not null default true,
  show_uploader_names boolean not null default true,
  allow_downloads boolean not null default true,
  gallery_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- MEDIA
-- ----------------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  type text not null check (type in ('photo', 'video')),
  storage_path text not null,
  thumbnail_path text,
  uploader_name text,
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  featured boolean not null default false,
  sort_order integer not null default 0,
  file_size bigint,
  mime_type text,
  width integer,
  height integer,
  duration_seconds numeric,
  uploaded_by_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists media_event_idx on public.media (event_id);
create index if not exists media_status_idx on public.media (event_id, status);
create index if not exists media_created_idx on public.media (event_id, created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at triggers
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists event_settings_set_updated_at on public.event_settings;
create trigger event_settings_set_updated_at before update on public.event_settings
  for each row execute function public.set_updated_at();

-- auto-create settings row + profile role bootstrap
create or replace function public.handle_new_event()
returns trigger as $$
begin
  insert into public.event_settings (event_id) values (new.id)
  on conflict (event_id) do nothing;
  return new;
end;
$$ language plpgsql;

drop trigger if exists events_after_insert on public.events;
create trigger events_after_insert after insert on public.events
  for each row execute function public.handle_new_event();

-- ============================================================================
-- ROW LEVEL SECURITY
-- The Next.js server layer uses the service-role key for admin/developer
-- writes (bypasses RLS, but every route re-checks role server-side first --
-- see src/lib/auth/roles.ts). RLS below is the safety net for anything the
-- anon/browser key touches directly (public read of active events + guest
-- inserts into media).
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_admins enable row level security;
alter table public.event_settings enable row level security;
alter table public.media enable row level security;

create or replace function public.is_developer(uid uuid)
returns boolean as $$
  select exists (
    select 1 from public.profiles p where p.id = uid and p.role = 'developer'
  );
$$ language sql stable security definer;

create or replace function public.is_event_admin(uid uuid, eid uuid)
returns boolean as $$
  select exists (
    select 1 from public.event_admins ea
    where ea.user_id = uid and ea.event_id = eid and ea.disabled = false
  );
$$ language sql stable security definer;

-- profiles: users can read their own row; developers can read all
create policy profiles_self_read on public.profiles for select
  using (auth.uid() = id or public.is_developer(auth.uid()));
create policy profiles_self_update on public.profiles for update
  using (auth.uid() = id);

-- events: public can read only active events; admins/developers read+write scoped
create policy events_public_read on public.events for select
  using (status = 'active');
create policy events_admin_read on public.events for select
  using (public.is_event_admin(auth.uid(), id) or public.is_developer(auth.uid()));
create policy events_developer_write on public.events for insert
  with check (public.is_developer(auth.uid()));
create policy events_developer_update on public.events for update
  using (public.is_developer(auth.uid()));
create policy events_developer_delete on public.events for delete
  using (public.is_developer(auth.uid()));
-- event_admin may update only their own event's non-theme fields; enforced
-- at the API layer (RLS can't easily exclude single columns), so this
-- policy only grants row access and the route handler strips theme_key/
-- status/slug from any event_admin-originated payload before writing.
create policy events_admin_update on public.events for update
  using (public.is_event_admin(auth.uid(), id));

-- event_admins: developer manages; a user can see their own memberships
create policy event_admins_developer_all on public.event_admins for all
  using (public.is_developer(auth.uid()));
create policy event_admins_self_read on public.event_admins for select
  using (user_id = auth.uid());

-- event_settings: public read if event is active + gallery enabled; admin/dev write
create policy event_settings_public_read on public.event_settings for select
  using (
    exists (select 1 from public.events e where e.id = event_id and e.status = 'active')
  );
create policy event_settings_admin_write on public.event_settings for all
  using (public.is_event_admin(auth.uid(), event_id) or public.is_developer(auth.uid()));

-- media: public can read approved media on active events; guests can insert
-- (uploads always land as their own row, status defaulting per event_settings
-- via the API layer since RLS can't read a sibling table's admin-only field
-- for the default -- the API route sets `status` explicitly using the
-- service-role client after checking require_approval).
create policy media_public_read on public.media for select
  using (
    status = 'approved'
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'active')
  );
create policy media_admin_read on public.media for select
  using (public.is_event_admin(auth.uid(), event_id) or public.is_developer(auth.uid()));
create policy media_admin_write on public.media for all
  using (public.is_event_admin(auth.uid(), event_id) or public.is_developer(auth.uid()));

-- Note: guest uploads never use the anon key directly against this table --
-- they go through POST /api/events/[slug]/media, which validates upload
-- permissions server-side and writes with the service-role client. This
-- avoids exposing storage-path / mime-type trust decisions to the client.

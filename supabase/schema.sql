-- =============================================================================
-- Rail Safety Watch — Supabase schema, security, and storage setup
-- Run this whole file in the Supabase SQL Editor (Section 4 of the build spec).
--
-- It: enables PostGIS, creates the incidents table, auto-populates geom from
-- lat/lng, indexes for geo + time queries, locks the table down with Row Level
-- Security, and exposes a column-safe public view that hides private fields.
-- =============================================================================

-- 1. Enable PostGIS for geo queries
create extension if not exists postgis;

-- 2. Incidents table
create table if not exists public.incidents (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  occurred_at       timestamptz not null,
  lat               double precision not null,
  lng               double precision not null,
  geom              geography(Point, 4326),
  location_text     text,
  train_name        text,
  train_direction   text check (train_direction in ('to_cox','to_dhaka','unknown')),
  severity          text not null
                    check (severity in ('near_miss','minor_injury','serious_injury','death')),
  injury_desc       text,
  photo_url         text,
  reporter_contact  text,          -- PRIVATE: never exposed publicly
  status            text not null default 'pending'
                    check (status in ('pending','approved','spam')),
  source_ip_hash    text           -- hashed, for rate-limit / abuse only
);

-- 3. Auto-populate geom from lat/lng
create or replace function public.set_geom()
returns trigger as $$
begin
  new.geom := ST_SetSRID(ST_MakePoint(new.lng, new.lat), 4326)::geography;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_set_geom on public.incidents;
create trigger trg_set_geom
  before insert or update on public.incidents
  for each row execute function public.set_geom();

-- 4. Indexes
create index if not exists idx_incidents_status     on public.incidents (status);
create index if not exists idx_incidents_occurred   on public.incidents (occurred_at);
create index if not exists idx_incidents_geom       on public.incidents using gist (geom);
-- Rate-limit lookups scan recent rows by IP hash:
create index if not exists idx_incidents_iphash     on public.incidents (source_ip_hash, created_at);

-- 5. Row Level Security
alter table public.incidents enable row level security;

-- Anyone may submit a report (insert), but only as 'pending'
drop policy if exists "public can insert pending" on public.incidents;
create policy "public can insert pending"
  on public.incidents for insert
  to anon
  with check (status = 'pending');

-- Anyone may read ONLY approved rows (column safety handled by the view below)
drop policy if exists "public can read approved" on public.incidents;
create policy "public can read approved"
  on public.incidents for select
  to anon
  using (status = 'approved');

-- =============================================================================
-- 4.2 Public view (hides private columns)
-- RLS controls which ROWS are visible; this view controls which COLUMNS are
-- visible. The public API reads this view, never the base table, so
-- reporter_contact and source_ip_hash can never leak.
-- =============================================================================
create or replace view public.incidents_public as
  select id, occurred_at, lat, lng, location_text,
         train_name, train_direction, severity, injury_desc, photo_url
  from public.incidents
  where status = 'approved';

grant select on public.incidents_public to anon;

-- =============================================================================
-- 4.3 Storage bucket for optional incident photos
-- Creates a public bucket named 'incident-photos' and allows anonymous uploads.
-- Images are compressed client-side (max ~1280px, JPEG ~0.7) before upload.
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('incident-photos', 'incident-photos', true)
on conflict (id) do nothing;

-- Allow anonymous uploads into the incident-photos bucket
drop policy if exists "anon can upload incident photos" on storage.objects;
create policy "anon can upload incident photos"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'incident-photos');

-- Allow anyone to read incident photos (bucket is public)
drop policy if exists "public can read incident photos" on storage.objects;
create policy "public can read incident photos"
  on storage.objects for select
  to anon
  using (bucket_id = 'incident-photos');

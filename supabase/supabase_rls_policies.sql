-- ============================================================================
-- MadarisJob.com — Shared Data & RLS Policies (run once after supabase_tables.sql)
-- ============================================================================

alter table public.listings         enable row level security;
alter table public.profiles         enable row level security;
alter table public.site_collections enable row level security;
alter table public.app_settings     enable row level security;

-- listings
drop policy if exists "portal read listings"   on public.listings;
create policy "portal read listings"   on public.listings for select using (true);
drop policy if exists "portal insert listings" on public.listings;
create policy "portal insert listings" on public.listings for insert with check (true);
drop policy if exists "portal update listings" on public.listings;
create policy "portal update listings" on public.listings for update using (true) with check (true);
drop policy if exists "portal delete listings" on public.listings;
create policy "portal delete listings" on public.listings for delete using (true);

-- profiles
drop policy if exists "portal read profiles"   on public.profiles;
create policy "portal read profiles"   on public.profiles for select using (true);
drop policy if exists "portal insert profiles" on public.profiles;
create policy "portal insert profiles" on public.profiles for insert with check (true);
drop policy if exists "portal update profiles" on public.profiles;
create policy "portal update profiles" on public.profiles for update using (true) with check (true);
drop policy if exists "portal delete profiles" on public.profiles;
create policy "portal delete profiles" on public.profiles for delete using (true);

-- site_collections (visitor analytics + settings)
drop policy if exists "portal read collections"   on public.site_collections;
create policy "portal read collections"   on public.site_collections for select using (true);
drop policy if exists "portal write collections"  on public.site_collections;
create policy "portal write collections"  on public.site_collections for insert with check (true);
drop policy if exists "portal update collections" on public.site_collections;
create policy "portal update collections" on public.site_collections for update using (true) with check (true);

-- app_settings (synced admin password configuration)
drop policy if exists "portal read app_settings"   on public.app_settings;
create policy "portal read app_settings"   on public.app_settings for select using (true);
drop policy if exists "portal write app_settings"  on public.app_settings;
create policy "portal write app_settings"  on public.app_settings for insert with check (true);
drop policy if exists "portal update app_settings" on public.app_settings;
create policy "portal update app_settings" on public.app_settings for update using (true) with check (true);

-- ensure verified column exists on older schemas
alter table public.listings add column if not exists verified boolean default false;
alter table public.profiles add column if not exists verified boolean default false;

-- enable realtime postgres_changes when available
do $$
begin
  alter publication supabase_realtime add table public.listings;
exception when duplicate_object or undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.profiles;
exception when duplicate_object or undefined_object then null;
end $$;

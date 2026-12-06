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

-- ensure extra columns exist on older schemas
alter table public.listings add column if not exists verified boolean default false;
alter table public.profiles add column if not exists verified boolean default false;
alter table public.listings add column if not exists institution_logo_url text default '';
alter table public.profiles add column if not exists profile_photo_url text default '';

-- safe public views & server-side PIN management RPC
create or replace view public.public_listings as
  select id, is_sample, ismosqueservice, verified, country, currency, title,
         madrasa, location, department, salary, facilities, responsibilities,
         phone, status, created_at, requirements, institution_logo_url
  from public.listings;

create or replace view public.public_profiles as
  select id, is_sample, isimamprofile, verified, country, currency, name,
         qualcategory, degree, department, experienceyears, city, desiredsalary,
         phone, status, created_at, tajweedlevel, darslevel, preferredlocation,
         subjects, educationhistory, "references", bio, profile_photo_url
  from public.profiles;

grant select on public.public_listings, public.public_profiles to anon, authenticated;

create or replace function public.manage_record_with_pin(
  p_table text,
  p_id text,
  p_pin text,
  p_action text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ok boolean := false;
begin
  if p_table = 'listings' then
    if p_action = 'delete' then
      delete from public.listings where id = p_id and secret_pin = p_pin returning true into v_ok;
    elsif p_action = 'renew' then
      update public.listings set status = 'active', created_at = now()
      where id = p_id and secret_pin = p_pin returning true into v_ok;
    elsif p_action = 'toggle_status' then
      update public.listings
      set status = case when status = 'fulfilled' then 'active' else 'fulfilled' end
      where id = p_id and secret_pin = p_pin returning true into v_ok;
    end if;
  elsif p_table = 'profiles' then
    if p_action = 'delete' then
      delete from public.profiles where id = p_id and secret_pin = p_pin returning true into v_ok;
    elsif p_action = 'renew' then
      update public.profiles set status = 'active', created_at = now()
      where id = p_id and secret_pin = p_pin returning true into v_ok;
    elsif p_action = 'toggle_status' then
      update public.profiles
      set status = case when status = 'fulfilled' then 'active' else 'fulfilled' end
      where id = p_id and secret_pin = p_pin returning true into v_ok;
    end if;
  end if;
  return coalesce(v_ok, false);
end;
$$;

grant execute on function public.manage_record_with_pin(text, text, text, text) to anon, authenticated;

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

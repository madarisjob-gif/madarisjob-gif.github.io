-- ============================================================================
-- MadarisJob.com — Supabase Tables Schema
-- Run before supabase_rls_policies.sql
-- ============================================================================

create table if not exists public.site_collections (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id text primary key,
  is_sample boolean default false,
  ismosqueservice boolean default false,
  verified boolean default false,
  country text default 'IN',
  currency text default 'INR',
  title text default '',
  madrasa text default '',
  location text default '',
  department text default '',
  salary text default '',
  facilities jsonb default '[]'::jsonb,
  responsibilities jsonb default '[]'::jsonb,
  phone text default '',
  secret_pin text default '',
  status text default 'active',
  created_at timestamptz default now(),
  requirements text default '',
  institution_logo_url text default ''
);

create table if not exists public.profiles (
  id text primary key,
  is_sample boolean default false,
  isimamprofile boolean default false,
  verified boolean default false,
  country text default 'IN',
  currency text default 'INR',
  name text default '',
  qualcategory text default '',
  degree text default '',
  department text default '',
  experienceyears integer default 0,
  city text default '',
  desiredsalary text default '',
  phone text default '',
  secret_pin text default '',
  status text default 'active',
  created_at timestamptz default now(),
  tajweedlevel text default '',
  darslevel text default '',
  preferredlocation text default '',
  subjects jsonb default '[]'::jsonb,
  educationhistory jsonb default '[]'::jsonb,
  "references" jsonb default '[]'::jsonb,
  bio text default '',
  profile_photo_url text default ''
);

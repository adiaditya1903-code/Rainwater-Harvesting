-- RainWise – Initial Database Schema Migration
-- Compatible with Supabase PostgreSQL

create extension if not exists "pgcrypto";

-- 1. User profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  created_at timestamptz not null default now()
);

-- Automatically create profile on new Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Locations table (public reference catalog)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  state text not null default '',
  latitude numeric(9, 6) not null,
  longitude numeric(9, 6) not null,
  unique (city, state)
);

-- 3. Rainfall records table (public reference historical data)
create table if not exists public.rainfall_records (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.locations(id) on delete cascade,
  year integer not null check (year >= 1900 and year <= 2100),
  month integer not null check (month >= 1 and month <= 12),
  rainfall_mm numeric(8, 2) not null check (rainfall_mm >= 0),
  source text not null,
  source_type text not null default 'verified_historical'
    check (source_type in ('verified_historical', 'user_entered', 'sample_demo', 'forecast')),
  retrieved_at timestamptz not null default now(),
  unique (location_id, year, month, source)
);

-- 4. User calculations table
create table if not exists public.calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  location_name text not null,
  city text not null,
  state text not null default '',
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  roof_area numeric(12, 2) not null check (roof_area > 0),
  roof_type text not null check (roof_type in ('concrete', 'metal', 'tile', 'other')),
  rainfall_mm numeric(10, 2) not null check (rainfall_mm >= 0),
  rainfall_source text not null default 'User-entered',
  rainfall_source_type text not null default 'user_entered'
    check (rainfall_source_type in ('verified_historical', 'user_entered', 'sample_demo', 'forecast')),
  rainfall_year integer,
  runoff_coefficient numeric(4, 3) not null check (runoff_coefficient > 0 and runoff_coefficient <= 1),
  first_flush_loss_litres numeric(14, 2) not null default 0 check (first_flush_loss_litres >= 0),
  estimated_water_litres numeric(16, 2) not null check (estimated_water_litres >= 0),
  daily_demand_litres numeric(12, 2),
  monthly_data jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now()
);

-- 5. Storage designs table
create table if not exists public.storage_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  calculation_id uuid references public.calculations(id) on delete cascade,
  structure_type text not null
    check (structure_type in ('rectangular_tank', 'cylindrical_tank', 'farm_pond', 'recharge_pit')),
  dimensions jsonb not null,
  capacity_litres numeric(16, 2) not null check (capacity_litres >= 0),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_locations_city on public.locations (lower(city));
create index if not exists idx_rainfall_records_loc_year on public.rainfall_records (location_id, year, month);
create index if not exists idx_calculations_user_created on public.calculations (user_id, created_at desc);
create index if not exists idx_storage_designs_user on public.storage_designs (user_id, created_at desc);
create index if not exists idx_storage_designs_calc on public.storage_designs (calculation_id);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.rainfall_records enable row level security;
alter table public.calculations enable row level security;
alter table public.storage_designs enable row level security;

-- RLS Policies: Profiles (owner only)
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- RLS Policies: Public reference datasets (read-only for everyone)
drop policy if exists "Public can read locations" on public.locations;
create policy "Public can read locations"
  on public.locations for select
  using (true);

drop policy if exists "Public can read rainfall records" on public.rainfall_records;
create policy "Public can read rainfall records"
  on public.rainfall_records for select
  using (true);

-- RLS Policies: Calculations (strict owner isolation)
drop policy if exists "Users can view own calculations" on public.calculations;
create policy "Users can view own calculations"
  on public.calculations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own calculations" on public.calculations;
create policy "Users can insert own calculations"
  on public.calculations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own calculations" on public.calculations;
create policy "Users can update own calculations"
  on public.calculations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own calculations" on public.calculations;
create policy "Users can delete own calculations"
  on public.calculations for delete
  using (auth.uid() = user_id);

-- RLS Policies: Storage designs (strict owner isolation)
drop policy if exists "Users can view own storage designs" on public.storage_designs;
create policy "Users can view own storage designs"
  on public.storage_designs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own storage designs" on public.storage_designs;
create policy "Users can insert own storage designs"
  on public.storage_designs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own storage designs" on public.storage_designs;
create policy "Users can delete own storage designs"
  on public.storage_designs for delete
  using (auth.uid() = user_id);

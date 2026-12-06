-- Supabase schema for profiles and centrally managed calculator settings.
-- Run this entire file in the Supabase SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create or replace function public.is_calculator_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_calculator_admin() from public;
grant execute on function public.is_calculator_admin() to authenticated;

create table if not exists public.calculator_settings (
  id text primary key check (id = 'calculator'),
  postpaid_packages jsonb not null,
  standalone_packages jsonb not null,
  device_bundles jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.calculator_settings enable row level security;
grant select on public.calculator_settings to anon, authenticated;
grant insert, update, delete on public.calculator_settings to authenticated;

drop policy if exists "Calculator settings are readable" on public.calculator_settings;
create policy "Calculator settings are readable"
  on public.calculator_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admins can insert calculator settings" on public.calculator_settings;
create policy "Admins can insert calculator settings"
  on public.calculator_settings for insert to authenticated
  with check (public.is_calculator_admin() and updated_by = (select auth.uid()));

drop policy if exists "Admins can update calculator settings" on public.calculator_settings;
create policy "Admins can update calculator settings"
  on public.calculator_settings for update to authenticated
  using (public.is_calculator_admin())
  with check (public.is_calculator_admin() and updated_by = (select auth.uid()));

drop policy if exists "Admins can delete calculator settings" on public.calculator_settings;
create policy "Admins can delete calculator settings"
  on public.calculator_settings for delete to authenticated
  using (public.is_calculator_admin());

-- Do not create client-side INSERT/UPDATE/DELETE policies for profile roles.
-- Assign roles only through the SQL Editor or a trusted server-side process.

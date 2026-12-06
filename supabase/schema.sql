-- Supabase schema for profiles and centrally managed calculator settings.
-- Apply through the Supabase SQL Editor or the Supabase migration workflow.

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

-- Keep the SECURITY DEFINER helper outside the exposed public API schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_calculator_admin()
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

revoke all on function private.is_calculator_admin() from public, anon;
grant execute on function private.is_calculator_admin() to authenticated;

drop policy if exists "Admins can insert calculator settings" on public.calculator_settings;
create policy "Admins can insert calculator settings"
  on public.calculator_settings for insert to authenticated
  with check (private.is_calculator_admin() and updated_by = (select auth.uid()));

drop policy if exists "Admins can update calculator settings" on public.calculator_settings;
create policy "Admins can update calculator settings"
  on public.calculator_settings for update to authenticated
  using (private.is_calculator_admin())
  with check (private.is_calculator_admin() and updated_by = (select auth.uid()));

drop policy if exists "Admins can delete calculator settings" on public.calculator_settings;
create policy "Admins can delete calculator settings"
  on public.calculator_settings for delete to authenticated
  using (private.is_calculator_admin());

-- Do not create client-side INSERT/UPDATE/DELETE policies for profile roles.
-- Assign roles only through the SQL Editor or a trusted server-side process.


-- Restrict new registrations to six-digit Batelco email addresses.
-- New matching users receive the staff role automatically. Existing roles
-- (including the initial administrator) are never overwritten.
create or replace function private.handle_batelco_auth_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) !~ '^[0-9]{6}@btc\\.com\\.bh$' then
    raise exception 'Only six-digit @btc.com.bh email addresses may register.';
  end if;

  insert into public.profiles (id, role)
  values (new.id, 'staff')
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_batelco_auth_signup() from public, anon, authenticated;

drop trigger if exists on_batelco_auth_user_created on auth.users;
create trigger on_batelco_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_batelco_auth_signup();

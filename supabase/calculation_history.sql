-- Calculation history: each authenticated staff/admin account can
-- save, read, and delete only its own calculation snapshots.
create table if not exists public.calculation_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  staff_email text,
  calculator_type text not null check (calculator_type in ('postpaid', 'standalone')),
  customer_tenure text not null check (customer_tenure in ('new', 'mid', 'existing')),
  customer_segment text,
  package_name text,
  device_bundle text,
  device_price numeric(12,3) not null check (device_price >= 0),
  installment_months integer not null check (installment_months in (12, 18, 24)),
  risk_category text not null,
  insurance_name text,
  device_cap numeric(12,3),
  amount_over_cap numeric(12,3) not null default 0,
  device_monthly numeric(12,3) not null default 0,
  insurance_monthly numeric(12,3) not null default 0,
  risk_down_payment numeric(12,3) not null default 0,
  device_vat numeric(12,3) not null default 0,
  insurance_vat numeric(12,3) not null default 0,
  total_upfront numeric(12,3) not null default 0,
  total_monthly numeric(12,3) not null default 0,
  total_monthly_with_rental numeric(12,3) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists calculation_history_user_created_idx
  on public.calculation_history (user_id, created_at desc);

alter table public.calculation_history enable row level security;

revoke all on table public.calculation_history from anon, authenticated;
grant select, insert, delete on table public.calculation_history to authenticated;

drop policy if exists "Staff can view their own calculation history" on public.calculation_history;
create policy "Staff can view their own calculation history"
  on public.calculation_history for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Staff can save their own calculations" on public.calculation_history;
create policy "Staff can save their own calculations"
  on public.calculation_history for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Staff can delete their own calculation history" on public.calculation_history;
create policy "Staff can delete their own calculation history"
  on public.calculation_history for delete
  to authenticated
  using ((select auth.uid()) = user_id);

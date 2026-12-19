-- Administrator settings audit. Apply once to the calculator Supabase project.
-- Audit data is recorded inside the settings transaction, not by the browser.
begin;

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default clock_timestamp(),
  actor_id uuid,
  actor_email text,
  action text not null check (action in ('added', 'updated', 'deleted')),
  item_type text not null check (item_type in ('postpaid_package', 'standalone_package', 'device_bundle')),
  item_key text not null,
  item_name text not null,
  before_value jsonb,
  after_value jsonb,
  constraint admin_audit_log_values_check check (
    (action = 'added' and before_value is null and after_value is not null) or
    (action = 'updated' and before_value is not null and after_value is not null) or
    (action = 'deleted' and before_value is not null and after_value is null)
  )
);
alter table public.admin_audit_log enable row level security;
revoke all on table public.admin_audit_log from public, anon, authenticated, service_role;
grant select on table public.admin_audit_log to authenticated;
revoke all on sequence public.admin_audit_log_id_seq from public, anon, authenticated, service_role;

-- Both conditions are required; the existing role function uses the protected profiles table.
create policy "Verified administrators can read audit log"
on public.admin_audit_log for select to authenticated
using ((select private.is_calculator_admin()) and (select auth.jwt()->>'aal') = 'aal2');

-- The primary key serves newest-first pagination. These indexes support filters.
create index admin_audit_log_action_id_idx on public.admin_audit_log (action, id desc);
create index admin_audit_log_type_id_idx on public.admin_audit_log (item_type, id desc);

-- Privileged, non-API trigger: the application cannot insert or edit audit events.
-- Explicitly check the JWT identity for browser writes. SQL/service changes without
-- an end-user identity are marked as system changes rather than attributed to updated_by.
create function private.record_calculator_settings_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  actor_address text;
  category text;
  previous_items jsonb;
  next_items jsonb;
  previous_map jsonb;
  next_map jsonb;
begin
  if actor is not null then
    if not private.is_calculator_admin() or coalesce(auth.jwt()->>'aal', '') <> 'aal2' then
      raise exception 'Verified administrator required for configuration changes' using errcode = '42501';
    end if;
    select email into actor_address from auth.users where id = actor;
  elsif current_setting('role', true) in ('anon', 'authenticated') then
    raise exception 'Authenticated administrator required' using errcode = '42501';
  end if;

  foreach category in array array['postpaid_package', 'standalone_package', 'device_bundle']
  loop
    if category = 'device_bundle' then
      previous_map := case when tg_op = 'INSERT' then '{}'::jsonb else old.device_bundles end;
      next_map := case when tg_op = 'DELETE' then '{}'::jsonb else new.device_bundles end;
      if jsonb_typeof(previous_map) <> 'object' or jsonb_typeof(next_map) <> 'object' then
        raise exception 'Device bundles must be a JSON object';
      end if;
    else
      previous_items := case when tg_op = 'INSERT' then '[]'::jsonb
                             when category = 'postpaid_package' then old.postpaid_packages
                             else old.standalone_packages end;
      next_items := case when tg_op = 'DELETE' then '[]'::jsonb
                         when category = 'postpaid_package' then new.postpaid_packages
                         else new.standalone_packages end;

      -- Each package must have a unique key so no change can disappear in a map.
      if (select count(distinct e->>'key') from jsonb_array_elements(previous_items) e) <> jsonb_array_length(previous_items)
         or (select count(distinct e->>'key') from jsonb_array_elements(next_items) e) <> jsonb_array_length(next_items) then
        raise exception 'Package keys must be present and unique';
      end if;
      select coalesce(jsonb_object_agg(e->>'key', e), '{}'::jsonb)
      into previous_map from jsonb_array_elements(previous_items) e;
      select coalesce(jsonb_object_agg(e->>'key', e), '{}'::jsonb)
      into next_map from jsonb_array_elements(next_items) e;
    end if;

    insert into public.admin_audit_log
      (actor_id, actor_email, action, item_type, item_key, item_name, before_value, after_value)
    select
      actor, actor_address,
      case when o.key is null then 'added' when n.key is null then 'deleted' else 'updated' end,
      category,
      coalesce(n.key, o.key),
      case when category = 'device_bundle' then coalesce(n.key, o.key)
           else coalesce(n.value->>'label', o.value->>'label', n.key, o.key) end,
      o.value, n.value
    from jsonb_each(previous_map) o
    full join jsonb_each(next_map) n on o.key = n.key
    where o.value is distinct from n.value;
  end loop;
  return null; -- AFTER trigger only
end;
$$;
revoke all on function private.record_calculator_settings_audit() from public, anon, authenticated, service_role;

create trigger calculator_settings_audit
after insert or update or delete on public.calculator_settings
for each row execute function private.record_calculator_settings_audit();

commit;

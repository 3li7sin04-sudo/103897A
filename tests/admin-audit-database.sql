-- Run as project SQL administrator after applying supabase/admin_audit_log.sql.
-- Creates only a temporary settings fixture and rolls back all audit rows.
DO $test$
DECLARE
  admin_uid uuid;
  staff_uid uuid;
  k text := '__audit_verify_' || replace(gen_random_uuid()::text,'-','');
  n int;
  v jsonb;
BEGIN
  select id into admin_uid from public.profiles where role='admin' limit 1;
  select id into staff_uid from public.profiles where role='staff' limit 1;
  if admin_uid is null or staff_uid is null then raise exception 'Test requires existing admin and staff profiles'; end if;
  BEGIN
    -- A temporary disconnected copy exercises the exact deployed trigger. No live package data is edited.
    create temporary table audit_settings_fixture (
      postpaid_packages jsonb not null, standalone_packages jsonb not null, device_bundles jsonb not null
    );
    create trigger audit_fixture_trigger after insert or update or delete on audit_settings_fixture
      for each row execute function private.record_calculator_settings_audit();
    perform set_config('request.jwt.claims', jsonb_build_object('sub',admin_uid,'role','authenticated','aal','aal2')::text,true);
    perform set_config('request.jwt.claim.sub', admin_uid::text,true);
    insert into audit_settings_fixture values (
      jsonb_build_array(jsonb_build_object('key',k||'_p','label','Synthetic fixture','new',100,'mid',200,'existing',300)),
      jsonb_build_array(jsonb_build_object('key',k||'_s','label','Synthetic fixture','new',400,'mid',400,'existing',500)),
      jsonb_build_object(k||'_b',10.000)
    );
    update audit_settings_fixture set postpaid_packages=jsonb_set(postpaid_packages,'{0,new}','150'::jsonb),device_bundles=jsonb_build_object(k||'_b',11.000);
    update audit_settings_fixture set standalone_packages='[]'::jsonb;
    update audit_settings_fixture set device_bundles=device_bundles;
    delete from audit_settings_fixture;
    select count(*) into n from public.admin_audit_log where item_key like k||'%';
    if n <> 8 then raise exception 'Expected 8 item-level events; got %',n; end if;
    select count(*) into n from public.admin_audit_log where item_key like k||'%' and action='added' and actor_id=admin_uid;
    if n <> 3 then raise exception 'Add audit/actor mismatch'; end if;
    select count(*) into n from public.admin_audit_log where item_key like k||'%' and action='updated' and actor_id=admin_uid;
    if n <> 2 then raise exception 'Update audit mismatch'; end if;
    select count(*) into n from public.admin_audit_log where item_key like k||'%' and action='deleted' and actor_id=admin_uid;
    if n <> 3 then raise exception 'Delete audit mismatch'; end if;
    select count(*) into n from public.admin_audit_log where item_key=k||'_b' and action='updated' and before_value='10'::jsonb and after_value='11'::jsonb;
    if n <> 1 then raise exception 'Old/new bundle price mismatch'; end if;
    select count(*) into n from public.admin_audit_log where item_key=k||'_p' and action='updated' and before_value->>'new'='100' and after_value->>'new'='150';
    if n <> 1 then raise exception 'Package cap diff mismatch'; end if;
    perform set_config('role','authenticated',true);
    select count(*) into n from public.admin_audit_log where item_key like k||'%';
    if n <> 8 then raise exception 'Verified admin visibility mismatch'; end if;
    perform set_config('request.jwt.claims', jsonb_build_object('sub',admin_uid,'role','authenticated','aal','aal1')::text,true);
    select count(*) into n from public.admin_audit_log where item_key like k||'%';
    if n <> 0 then raise exception 'AAL1 administrator must be denied'; end if;
    perform set_config('request.jwt.claims', jsonb_build_object('sub',staff_uid,'role','authenticated','aal','aal2')::text,true);
    perform set_config('request.jwt.claim.sub', staff_uid::text,true);
    select count(*) into n from public.admin_audit_log where item_key like k||'%';
    if n <> 0 then raise exception 'Staff must be denied'; end if;
    perform set_config('role','none',true);
    -- Roll back all fixture rows, audit entries and temporary table.
    raise exception using errcode='Z9999',message='audit fixture passed; roll back';
  EXCEPTION WHEN SQLSTATE 'Z9999' THEN NULL;
  END;
END $test$;
select 'PASS: add/update/delete, no-op, actor attribution, price/cap differences, admin MFA, staff denial; fixture rolled back' as result;

# Administrator audit log

## Access
Open the calculator, sign in as an administrator with your authenticator code, open Admin Control, and choose View audit log. Use Action, Item type, Refresh, and Load older entries to browse the records.

## Events and storage
The database trigger records successful, actual adds, updates, and deletes to Postpaid packages, Standalone packages, and device bundles in shared calculator settings. Each entry records the server timestamp (the UI displays Bahrain time), authenticated administrator identity, item, action, and previous/new values. An unchanged save does not produce an event. SQL changes made without an authenticated user are marked as system/database changes. Existing settings are not backfilled; logging begins when the migration is applied. Calculation history and customer quotation details are not audited by this feature.

Row-level security allows reading only for administrators whose JWT indicates AAL2 (verified MFA). Browser roles cannot insert, update, or delete audit events. The trigger lives in the private schema, obtains identity from Supabase Auth, and writes audit events in the same transaction as the settings change. The service's database owner remains privileged; this is not an immutable external log or a record of failed login attempts.

## Deployment
Apply `supabase/admin_audit_log.sql` once to the existing Supabase project after the core calculator schema and MFA policies. This migration creates only audit objects and a trigger on the existing settings table. It does not backfill or change current packages and bundles. The corresponding GitHub Pages UI uses `admin-audit.js` and `admin-audit.css`.

## Checks
- `node tests/admin-audit-ui.cjs` runs the audit interface simulation using synthetic data.
- `node tests/calculator-regression.cjs` checks existing calculation behaviour.
- `tests/admin-audit-database.sql` exercises the deployed trigger on a temporary fixture, verifies MFA/admin access and staff denial, and rolls back its test data. Run it as the project SQL administrator. It requires an existing administrator and staff profile. Sequence numbering can have gaps after rollback.
- For a personal end-to-end test, log in as an MFA-verified administrator, create a clearly named test package, update a cap, remove it, and verify the three records. Check that a staff account cannot access the audit log. Do not use customer data in these tests.

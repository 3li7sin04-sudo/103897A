# Authentication and administrator data security

The calculator supports two authenticated roles:

- **Staff:** can sign in and use the calculator. Staff cannot manage packages, device bundles, or administrator settings.
- **Admin:** can use the calculator and manage shared package, cap, and device-bundle settings.

## 1. Configure Supabase

1. Open the Batelco Device Calculator project in Supabase.
2. In **Authentication → Providers → Email**, keep Email enabled.
3. In **Authentication → Settings / Sign-in**, keep **Confirm email** enabled. Staff must verify their mailbox before signing in.
4. Set the project Site URL and allowed redirect URLs to the calculator's deployed HTTPS address (and localhost during development if needed).
5. In **Project Settings → API Keys**, use only the project URL and public publishable key in `auth-config.js`.

The publishable key is intended for browser use. **Never put a service_role key, secret key, or database password in frontend files or GitHub.**

## 2. Database protections

The database schema creates:

- `profiles`: maps each Auth user to `admin` or `staff`.
- `calculator_settings`: centrally stores package caps and device bundle prices.
- Row Level Security policies that permit settings writes only for admins.

The database also has a signup trigger in the private schema. It validates every new Auth user's email against `^[0-9]{6}@btc\\.com\\.bh$` and automatically inserts a `staff` profile. Invalid addresses are rejected by the database even if someone bypasses the website form. Existing profiles are not overwritten, so the current admin role is preserved.

The private `is_calculator_admin()` function performs the database-side role check. The browser's role check is for interface behavior only; RLS is the actual enforcement boundary.

## 3. Staff registration

1. Open the calculator and choose **Admin Control**.
2. Select **New staff member? Create an account**.
3. Register with a six-digit Batelco email address, for example `123456@btc.com.bh`.
4. Use a password of at least 8 characters.
5. Open the verification email and confirm the address.
6. Return to the calculator and sign in.

Each eligible employee creates their own account. The system does not create accounts for every possible six-digit number. A verified mailbox proves control of that address, but it does not independently verify current employment; for a production company deployment, prefer Batelco-managed SSO or an HR-maintained allowlist if available.

## 4. Administrator accounts

Only a trusted project owner should assign or change roles. The current administrator remains an admin. To assign another administrator, use the SQL Editor with that person's Auth UUID:

```sql
insert into public.profiles (id, role)
values ('USER-UUID-HERE', 'admin')
on conflict (id) do update set role = 'admin';
```

Do not give staff access to the SQL Editor or project-owner credentials.

## 5. Authentication and settings flow

1. Staff register with a matching email and confirm their mailbox.
2. The database creates their `staff` profile automatically.
3. Staff sign in and can use the calculator.
4. Admins sign in with their existing account and see the Admin Control panel.
5. RLS rejects package and bundle writes from staff even if they bypass the frontend.

Calculator settings are readable without sign-in because they contain package caps and device bundle prices, not customer records or credentials. Do not store customer personal information in this table.

## 6. Production security checklist

- Keep email confirmation enabled and configure the correct redirect URLs.
- Enable leaked-password protection in **Authentication → Settings**.
- Configure and enforce Supabase MFA for administrators; require an AAL2 session for privileged operations before production use. MFA is not implemented by this signup change.
- Review the security advisors, backups, monitoring, and recovery process.
- Test a staff account and an admin account before publishing. Confirm staff cannot create, edit, or delete package settings.

## 7. Calculation history

The `calculation_history` table stores saved Postpaid and Standalone calculation snapshots. Staff and administrators can save, view, and delete only records belonging to their own Auth user ID. Row Level Security enforces this ownership in the database.

The history stores calculation inputs and financial outputs, plus the staff email and timestamp. Customer name, mobile number, and CPR/ID are deliberately excluded from history to minimize personal data retention.

The table grants authenticated users only `SELECT`, `INSERT`, and `DELETE`; it has no client-side update policy. The SQL definition is maintained in `supabase/calculation_history.sql`.

## Files

- `auth-config.js`: public Supabase project URL and publishable key.
- `auth.js`: staff signup, sign-in, session handling, and role-aware admin gate.
- `secure-admin-data.js`: central settings loading and admin-only write operations.
- `supabase/schema.sql`: profile/settings tables and RLS policies.

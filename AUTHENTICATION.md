# Authentication and administrator data security

The calculator remains available to staff without signing in. The **Admin Control** panel is gated by Supabase Authentication and an administrator role in the Row-Level-Security-protected `public.profiles` table.

## 1. Configure Supabase

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and public anon/publishable key.
3. Replace the placeholders in `auth-config.js`.

The anon/publishable key is intended for browser use. **Never place a `service_role` key, database password, or other secret in frontend files or GitHub.**

## 2. Create the database tables and policies

Run the complete `supabase/schema.sql` file in the Supabase SQL Editor. It creates:

- `profiles`: maps each Supabase Auth user to `admin` or `staff`.
- `calculator_settings`: centrally stores postpaid caps, standalone caps, and device bundle prices.
- Row Level Security policies: allow calculator settings to be read, but permit INSERT, UPDATE, and DELETE only for users whose profile role is `admin`.

The `public.is_calculator_admin()` function performs the database-side role check. The browser's role check is for interface feedback only; the database policies are the actual enforcement boundary.

## 3. Create accounts and assign roles

1. Create staff accounts under Supabase **Authentication → Users**. Disable public sign-ups unless required.
2. Copy each user's UUID.
3. Assign the role from the SQL Editor:

```sql
insert into public.profiles (id, role)
values ('USER-UUID-HERE', 'admin');
```

Use `staff` for standard users. Only a trusted project owner should assign or change roles. The client has read-only access to `profiles`; users cannot promote themselves.

## 4. Authentication and settings flow

1. Staff can use the calculator without signing in.
2. Clicking **Admin Control** opens the sign-in dialog.
3. Supabase Auth verifies email/password and manages the user's session and token refresh.
4. The app reads the signed-in user's own profile row.
5. The admin panel is displayed only when the role is `admin`.
6. Calculator settings are loaded from `calculator_settings`.
7. Admin package/bundle changes are sent to Supabase. RLS rejects writes from standard staff or anonymous users even if they bypass the frontend.

The first verified administrator initializes the shared settings row from the repository's built-in package and bundle defaults. Review the values in the calculator after the first setup. Existing per-browser Local Storage settings are no longer the source of truth.

## 5. Security notes

- Calculator settings are readable without sign-in because they contain package caps and device bundle prices, not customer records or credentials. Do not store customer personal information in this table.
- The `updated_by` field is checked against the authenticated user by RLS.
- The public anon/publishable key is not a secret. Never expose a `service_role` key in browser code.
- MFA is not configured by this integration. Enable and enforce Supabase MFA, and require an AAL2 session for privileged operations, before production use.
- This change protects writes to package and bundle settings at the database layer. Production deployment should still include operational review, backups, monitoring, and a tested recovery process.

## Files

- `auth-config.js`: public Supabase project settings placeholders.
- `auth.js`: sign-in, session handling, and administrator-role gate.
- `secure-admin-data.js`: central settings loading and admin-only write operations.
- `supabase/schema.sql`: profile/settings tables and RLS policies.

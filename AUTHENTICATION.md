# Authentication setup

The calculator remains available to staff without signing in. The **Admin Control** panel is gated by Supabase Authentication and an administrator role in a Row-Level-Security-protected `public.profiles` table.

## 1. Configure Supabase

1. Create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and public anon/publishable key.
3. Replace the placeholders in `auth-config.js`.

The anon/publishable key is intended for browser use. **Never place a `service_role` key, database password, or other secret in frontend files or GitHub.**

## 2. Create the profile table

Run `supabase/schema.sql` in the Supabase SQL Editor. It creates the `profiles` table, a `calculator_settings` table, and Row Level Security policies. Calculator settings can be read by staff, but only users whose profile role is `admin` can insert, update, or delete them.

## 3. Create accounts and assign roles

1. Create staff accounts under Supabase **Authentication → Users**. Disable public sign-ups unless required.
2. Copy each user's UUID.
3. Assign the role from the SQL Editor:

```sql
insert into public.profiles (id, role)
values ('USER-UUID-HERE', 'admin');
```

Use `staff` for standard users. Only a trusted project owner should assign roles.

## 4. Authentication flow

1. Staff use the calculator normally.
2. Clicking **Admin Control** opens the sign-in dialog.
3. Supabase Auth verifies email/password and manages the session and token refresh.
4. The app queries the signed-in user's own profile row.
5. The panel opens only when the role is `admin`. Other authenticated users are denied.

## Security boundary and remaining work

This adds real sign-in and a database-backed role check for displaying the admin interface. It does **not yet protect package/bundle changes on the server**: existing settings are still stored in browser Local Storage. A user with developer tools can change local values or manipulate frontend code. Do not treat this as production-grade protection for confidential company data.

For full server-side authorization, move package and bundle records into Supabase tables and add RLS policies that allow INSERT/UPDATE/DELETE only when the caller's profile role is `admin`. Keep privileged operations out of browser code. The public anon key is not secret; database RLS policies are the security boundary.

MFA is not configured by this initial integration. Enable and enforce Supabase MFA (and require an AAL2 session for privileged operations) before production use.

## Files

- `auth-config.js`: public Supabase project settings placeholders.
- `auth.js`: sign-in, session handling, and admin-role gate.
- `secure-admin-data.js`: central settings load and admin-only write operations.
- `supabase/schema.sql`: profile/settings tables and RLS policies.

# Multi-factor authentication (MFA)

The Batelco Device Calculator uses Supabase Auth TOTP MFA (authenticator-app codes).

## User flow

1. Staff or administrators sign in with their verified `@btc.com.bh` email address and password.
2. On the first authenticated access to staff history or administrator controls, the app prompts the user to enroll an authenticator factor.
3. The user scans the QR code with an authenticator app (for example, Google Authenticator or Microsoft Authenticator) or enters the displayed setup key.
4. The user enters the current six-digit code to verify enrollment.
5. On later sign-ins, the app challenges the user for a six-digit authenticator code.
6. The app checks the Supabase Authenticator Assurance Level (AAL) and only permits protected actions when the session is `aal2`.

The public calculator interface remains available without signing in. MFA protects authenticated staff history and administrator package/device-setting changes.

## Database enforcement

Restrictive Row Level Security policies require `auth.jwt()->>'aal' = 'aal2'` for:
- Reading, inserting, and deleting calculation history.
- Inserting, updating, and deleting calculator settings.

The existing ownership and administrator-role policies remain in place. MFA is an additional requirement; it does not replace user ownership checks or administrator authorization.

## First-use test

- Sign in with a verified staff account.
- Confirm the authenticator setup QR code appears.
- Scan it and enter a current six-digit code.
- Confirm the account reaches AAL2 and staff history can be accessed.
- Sign out and sign in again; confirm a code challenge appears.
- Repeat with an administrator account and verify administrator package/device controls only work after MFA.
- Confirm a session at AAL1 cannot read/write protected history or change calculator settings.

## Important

Do not include authenticator setup keys, QR codes, one-time codes, passwords, or recovery information in screenshots or the thesis. The application currently uses TOTP authenticator codes; email confirmation remains the account-verification step.

# Portfolio Studio Authentication Setup Guide (Phase 6B)

This guide covers all manual configuration steps required in **Google Cloud Console**, **Supabase Dashboard**, and **Local / Antigravity Verification** to complete interactive Email/Password, Google OAuth, and Password Recovery testing for **Portfolio Studio** (`/admin`).

> **Important Security Rule:** Keep **Allow new users to sign up** disabled (`OFF`) in Supabase Auth at all times. Never share passwords, access tokens, Google Client Secrets, or `SUPABASE_SERVICE_ROLE_KEY` in chat, source files, or client bundles.

---

## Derived Project Endpoint

From your configured `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`:

- **Supabase OAuth Callback URI:**  
  `https://zkgepdwytcuhgxxcenzs.supabase.co/auth/v1/callback`

---

## Part 1 — Google Cloud Console & Google Auth Platform Setup

Follow these steps in **[Google Cloud Console](https://console.cloud.google.com/)** using your Google account:

### 1.1 Create or Select a Google Cloud Project
1. Open the project selector at the top of Google Cloud Console.
2. Click **New Project** (or select your existing portfolio project).
3. Enter a clear name such as `Portfolio Studio Auth` and click **Create**.
4. Confirm the new project is selected in the top bar.

### 1.2 Configure Google Auth Platform (OAuth Consent Screen)
1. Open the left navigation menu → **Google Auth Platform** (or **APIs & Services → OAuth consent screen**).
2. Under **Overview / Branding**:
   - **App name:** `Portfolio Studio`
   - **User support email:** Select your administrator email address.
   - **Developer contact email:** Enter your administrator email address.
   - Click **Save**.
3. Under **Audience**:
   - Select **External** (required for personal Gmail accounts outside Google Workspace).
   - Keep **Publishing status** in **Testing** initially (this restricts Google OAuth login strictly to your listed test users before publishing).
   - Under **Test users**, click **+ Add users** and add your exact administrator Gmail address (the same email as your single Supabase administrator account).
   - Click **Save**.
4. Under **Data Access (Scopes)** *(if prompted)*:
   - Ensure only basic sign-in scopes (`openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`) are included. Do not request extra sensitive scopes.

### 1.3 Create OAuth 2.0 Web Application Client
1. In Google Auth Platform → **Clients** (or **APIs & Services → Credentials → + Create Credentials → OAuth client ID**).
2. Choose **Application type:** `Web application`.
3. **Name:** `Portfolio Studio Supabase Web Client`.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - *(Future production)* `https://<your-production-domain>`
5. Under **Authorized redirect URIs**, add the exact derived Supabase callback URL:
   - `https://zkgepdwytcuhgxxcenzs.supabase.co/auth/v1/callback`
6. Click **Create**.
7. Copy the generated **Client ID** and **Client Secret** (store temporarily in a password manager; never commit them to Git).

---

## Part 2 — Supabase Dashboard Configuration

Open your Supabase Dashboard for project `zkgepdwytcuhgxxcenzs`.

### 2.1 Configure Google OAuth Provider
1. Navigate to **Authentication → Sign In / Providers → Google**.
2. Toggle **Enable Sign in with Google** **ON**.
3. Paste your Google **Client ID** and **Client Secret**.
4. Confirm **Authorized Client IDs** is left empty unless using native mobile tokens, and leave **Skip nonce checks** **OFF**.
5. Click **Save**.

### 2.2 Verify Public Registration Remains Disabled
1. In **Authentication → Sign In / Providers** (or **User Signups**):
2. Confirm **Allow new users to sign up** is **OFF** (`disable_signup = true`).
3. Confirm **Allow manual linking** / automatic identity linking for verified emails is enabled as expected:
   - Look under **Authentication → Sign In / Providers** or **Auth Settings** for identity linking behavior. When your single administrator user already exists in `auth.users` with a verified email (matching your Google account email), Supabase links the Google identity to that **exact same `auth.users.id` UUID** instead of creating a new duplicate user (especially with signups disabled).
   - Wait: if Supabase rejects linking because the existing email/password account is not marked email-verified or identity linking is disabled, run the read-only SQL check in **Part 3** to verify `email_confirmed_at` and `auth.identities`.

### 2.3 Configure URL Configuration (Site URL & Redirect URLs)
1. Navigate to **Authentication → URL Configuration**.
2. Set **Site URL**:
   - Local development: `http://localhost:3000`
   - *(Switch this to `https://<your-production-domain>` when deploying to production in Phase 7/Deployment.)*
3. Under **Redirect URLs**, click **Add URL** and add:
   - `http://localhost:3000/admin/auth/callback`
   - `http://localhost:3000/admin/reset-password`
   - *(Future production)* `https://<your-production-domain>/admin/auth/callback`
   - *(Future production)* `https://<your-production-domain>/admin/reset-password`
4. Click **Save changes**.

### 2.4 Email Templates & Password Recovery Delivery Notes
1. Navigate to **Authentication → Emails → Templates → Reset Password**.
2. Ensure the template sends users through `/admin/auth/callback?next=/admin/reset-password` (when initiated from `/admin/forgot-password`, `requestPasswordResetAction` passes `redirectTo: <origin>/admin/auth/callback?next=/admin/reset-password` to `resetPasswordForEmail`).
3. If your template uses `{{ .ConfirmationURL }}`, verify it preserves the `redirect_to` target. If using custom PKCE/OTP token links (`{{ .SiteURL }}/admin/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/admin/reset-password`), our callback route handles both `?code=...` (PKCE) and `?token_hash=...&type=recovery`!
4. **SMTP note:** Supabase built-in email has strict rate limits (e.g., ~2–4 emails/hour on free tiers) and may filter unverified recipients. Check spam/junk folders when testing password recovery locally, or configure custom SMTP before production.

---

## Part 3 — Manual Read-Only SQL Verification & Non-Admin Test Provisioning

> **Important:** All Phase 6A migrations (`202612070001`, `202612070002`, `202612110001`) are already applied. Do **NOT** re-run them.

### Query 1 — Verify Single Administrator Allowlist & Identity Linking Readiness

- **Purpose:** Confirm your single administrator user exists in `auth.users`, has a confirmed email, matches `public.admin_users`, and inspect linked auth providers (`email`, `google`).
- **Execution Mode:** **Just Run**
- **Recommended Saved Query Name:** `Phase 6B - Verify Admin Identity & Allowlist` (or leave unsaved)
- **Expected Output:** `1` row for your admin user with `in_admin_allowlist = true`, `email_confirmed = true`, and `providers` listing `["email"]` (and `"google"` once linked).
- **Modifies the Database:** **No** (read-only `SELECT`).
- **Safe to Rerun:** **Yes**.

```sql
SELECT
  au.user_id,
  u.email_confirmed_at IS NOT NULL AS email_confirmed,
  au.label,
  COALESCE(
    ARRAY_AGG(i.provider ORDER BY i.provider) FILTER (WHERE i.provider IS NOT NULL),
    ARRAY[]::text[]
  ) AS linked_providers
FROM public.admin_users AS au
INNER JOIN auth.users AS u ON u.id = au.user_id
LEFT JOIN auth.identities AS i ON i.user_id = u.id
GROUP BY au.user_id, u.email_confirmed_at, au.label;
```

### Optional Non-Admin Acceptance Test Procedure (With Explicit Owner Approval Only)

Because public registration (`disable_signup = true`) is disabled, testing an **authenticated non-administrator** account requires temporarily creating an un-allowlisted test user **without** adding it to `public.admin_users`:

1. In Supabase Dashboard → **Authentication → Users → Add user → Create new user**:
   - Create a temporary email/password user (e.g., `test-nonadmin@example.com`) with **Auto Confirm User** checked.
   - **Do NOT** insert its UUID into `public.admin_users`.
2. In your browser at `http://localhost:3000/admin/login`, attempt to sign in with that temporary non-admin user:
   - Expected behavior: sign-in is rejected with `"Access denied. This account is not authorized..."` / redirected to `/admin/login?error=unauthorized`, `public.is_admin()` returns `false`, session cookies are terminated immediately, and visiting `/admin` redirects back to `/admin/login`.
3. **Immediately delete** the temporary non-admin user in **Authentication → Users** once verification passes!

---

## Part 4 — Manual Interactive Browser Acceptance Tests (Localhost / Antigravity)

Run the development server (`npm run dev`) locally and verify:

1. **Email/Password Admin Login:**
   - Open `http://localhost:3000/admin/login` (in both dark and light themes).
   - Sign in with your authorized administrator email and password.
   - Confirm redirect to `/admin`, `"Welcome back, P.Sriker."`, live PostgreSQL status (`Connected`), real project/content counts, and empty-state or real `admin_activity_logs`.
   - Navigate across `/admin/profile`, `/admin/skills`, `/admin/projects`, `/admin/resume`, `/admin/timeline`, `/admin/socials`, `/admin/settings`.
2. **Sign Out & Route Protection:**
   - Click **Sign Out** in the sidebar or top-right account menu.
   - Confirm redirect to `/admin/login?message=signed_out`, and confirm visiting `/admin` or `/admin/projects` redirects immediately to `/admin/login`.
3. **Google OAuth Login *(after Parts 1 & 2 above are completed)*:**
   - Click **Continue with Google** on `/admin/login`.
   - Select your authorized Gmail address.
   - Confirm redirect through `/admin/auth/callback` into `/admin`, and re-run **Query 1** in SQL Editor to confirm `linked_providers` now includes both `email` and `google` on the **exact same `user_id` UUID** (`admin_count` still `1`).
4. **Password Recovery Flow *(once SMTP/rate-limit allows)*:**
   - Open `/admin/forgot-password`, submit email, verify generic confirmation message, follow email link into `/admin/reset-password`, update password, confirm automatic sign-out, and sign back in with the new password.

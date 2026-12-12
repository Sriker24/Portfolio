# Supabase & Portfolio Studio Backend Setup (Phase 6A)

This document describes the backend foundation for **Portfolio Studio**, the single-administrator content management architecture built with **Supabase** and **PostgreSQL**.

> **Important:** During Phase 6A, the public portfolio website continues to read exclusively from local TypeScript modules (`src/config/*`). Switching public rendering to Supabase occurs in Phase 6E.

---

## 1. Backend Architecture

```text
src/lib/
├── auth/
│   └── admin.ts            # Server-only JWT verification (`auth.getUser()`) & `public.is_admin()` check
├── data/
│   ├── errors.ts           # Sanitized `DataResult<T>` error wrapper (no raw SQL/secret leaks)
│   ├── health.ts           # Development-only `verifySupabaseConnection()` diagnostic helper
│   ├── repositories.ts     # Typed public read queries (ready for Phase 6E)
│   └── seed-mapping.ts     # Non-destructive mapping of current Phase 1–5 local content
├── supabase/
│   ├── client.ts           # Browser client (`@supabase/ssr` `createBrowserClient`)
│   ├── config.ts           # Safe env validation & missing-variable reporting
│   ├── server.ts           # Request-scoped SSR client (`createServerClient` + Next.js async `cookies()`) & cookie-less public client
│   └── types.ts            # Full PostgreSQL `Database` TypeScript contract
└── validation/
    └── schemas.ts          # Reusable Zod schemas (URLs, slugs, storage paths, rich-text JSON, media limits)

supabase/
├── migrations/
│   ├── 202612070001_initial_schema.sql   # Tables, constraints, indexes, triggers, `admin_users`, `is_admin()`
│   └── 202612070002_rls_and_storage.sql  # RLS enablement, least-privilege grants, private Storage buckets & policies
└── seed/
    └── portfolio_seed.sql                # Idempotent `ON CONFLICT DO NOTHING` seed for Phase 6E
```

---

## 2. Environment Variables

Configure the following variables in `.env.local` (never commit `.env.local` to Git):

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase Project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes (Primary) | Supabase Publishable API key (`sb_publishable_...`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional fallback | Legacy anon key supported if `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is omitted |

- **Chosen convention:** `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is the primary key convention, with `NEXT_PUBLIC_SUPABASE_ANON_KEY` accepted as a fallback in [`src/lib/supabase/config.ts`](src/lib/supabase/config.ts).
- **Security rule:** Never place `SUPABASE_SERVICE_ROLE_KEY` in client code, `NEXT_PUBLIC_*` variables, or normal application queries.

---

## 3. Applying Database Migrations

Because remote database writes should remain explicitly controlled, migrations are version-controlled under [`supabase/migrations/`](supabase/migrations/) and must be applied intentionally in order:

### Option A: Supabase Dashboard SQL Editor (Manual)

1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste and run [`supabase/migrations/202612070001_initial_schema.sql`](supabase/migrations/202612070001_initial_schema.sql).
3. Paste and run [`supabase/migrations/202612070002_rls_and_storage.sql`](supabase/migrations/202612070002_rls_and_storage.sql).
4. Verify in **Table Editor** and **Storage** that all 12 tables and both private buckets (`portfolio-media`, `portfolio-resumes`) exist.

### Option B: Supabase CLI

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

---

## 4. Database Schema Summary

1. `public.admin_users`: Single-admin UUID allowlist referencing `auth.users(id) ON DELETE CASCADE`.
2. `public.site_profile`: Singleton (`id = 1`) public hero, About Me, university (`Sreenidhi University`), degree, graduation year (`2028`), location, and current focus.
3. `public.skills`: Confirmable/manageable skills with safe predefined `icon_key` allowlist (`python`, `cpp`, `java`, `html`, `css`, `git`, `github`, etc.), `display_order`, and `is_visible`.
4. `public.projects`: Draft/published/archived projects with validated structured rich-text JSONB columns, `published_snapshot` for safe draft editing of live projects, `is_featured`, `display_order`, and HTTP/HTTPS URL checks.
5. `public.project_revisions`: Immutable revision snapshots per project (`UNIQUE (project_id, revision_number)`).
6. `public.project_images`: Cover, screenshot, and inline rich-text image metadata linked to `portfolio-media`.
7. `public.resumes`: Resume PDF and thumbnail storage references with `resumes_single_active_idx` guaranteeing at most one active public resume.
8. `public.timeline_entries`: Academic, learning, internship, experience, and milestone entries.
9. `public.social_links`: Public profile URLs (`github`, `linkedin`, `x`, `youtube`, `website`)—excludes private emails and API tokens.
10. `public.site_settings`: Singleton (`id = 1`) public section visibility, default theme, and SEO metadata.
11. `public.admin_private_settings`: Singleton (`id = 1`) admin-only Studio preferences.
12. `public.admin_activity_logs`: Admin-only audit trail for future Studio mutations (no credentials or tokens stored).

---

## 5. Administrator Authorization Model & Phase 6B Provisioning

- **Allowlist-based authorization:** Authentication alone (`auth.uid() IS NOT NULL`) NEVER grants admin privileges. All admin policies check `public.is_admin()`, a `SECURITY DEFINER` function (`SET search_path = ''`) verifying `(SELECT auth.uid())` exists in `public.admin_users`.
- **No self-escalation:** `anon` has no execute grant on `public.is_admin()`, and neither `anon` nor `authenticated` has `INSERT`, `UPDATE`, or `DELETE` grants on `public.admin_users`.
- **No metadata or email auto-grant:** User-editable `user_metadata` and email matching are never trusted for authorization.

### Manual Administrator Bootstrap (Before Phase 6B)

1. In Supabase Dashboard → **Authentication → Providers**:
   - Keep **Allow new users to sign up** disabled (or disable public signups after creating your single admin account) so arbitrary visitors cannot register.
   - Configure **Email** (and **Google** OAuth for Phase 6B) with **Automatic Identity Linking** verified for your single verified administrator email, OR manually link the Google identity after signing in with email/password so both sign-in methods resolve to the exact same `auth.users.id` UUID.
2. Create your single administrator account in Supabase Dashboard → **Authentication → Users**.
3. Copy your user's **UUID** and run this SQL once in the Supabase SQL Editor:
   ```sql
   INSERT INTO public.admin_users (user_id, label, notes)
   VALUES ('<your-auth-user-uuid>', 'P.Sriker', 'Primary portfolio administrator')
   ON CONFLICT (user_id) DO NOTHING;
   ```

---

## 6. Row Level Security (RLS) Summary

- RLS is enabled on **all 12 tables**, preceded by `REVOKE ALL` and least-privilege `GRANT`s.
- **Public (`anon` & non-admin `authenticated`):**
  - May read ONLY `site_profile`, `site_settings`, visible `skills`, `timeline_entries`, `social_links`, `projects` where `publishing_status = 'published'`, `project_images` belonging to published projects, and `resumes` where `is_active = true`.
  - Cannot read `admin_users`, `project_revisions`, `admin_private_settings`, `admin_activity_logs`, draft/archived projects, or inactive resumes.
  - Cannot insert, update, or delete any row in any table.
- **Authorized Admin (`public.is_admin()`):**
  - Full read/write access across all content tables and append/read access to `admin_activity_logs`.

---

## 7. Private Storage Architecture & File Restrictions

Both buckets are created with `public = false`:

- **`portfolio-media`** (max `5 MB`, allowed MIME types: `image/jpeg`, `image/png`, `image/webp`)
  - Public `SELECT` on `storage.objects` is permitted **only** when a matching `project_images` row joins to a `projects` row with `publishing_status = 'published'`.
  - Draft project images stay private and will be previewed via admin-only signed URLs in Phase 6C.
- **`portfolio-resumes`** (max `10 MB`, allowed MIME types: `application/pdf`, `image/png` for first-page thumbnail)
  - Public `SELECT` is permitted **only** for objects linked to the single `resumes` row with `is_active = true`.

Unrestricted SVG uploads and executable file types are blocked at both storage bucket configuration and Zod validation layers (`src/lib/validation/schemas.ts`).

---

## 8. Existing Content Migration Strategy (Phase 6E)

- [`supabase/seed/portfolio_seed.sql`](supabase/seed/portfolio_seed.sql) and [`src/lib/data/seed-mapping.ts`](src/lib/data/seed-mapping.ts) map current Phase 1–5 content (`P.Sriker`, `Sreenidhi University`, 7 confirmed skills, 3 timeline milestones, GitHub & LinkedIn links, and `0` sample projects).
- All seed inserts use `ON CONFLICT DO NOTHING` so re-running never overwrites future administrator edits.
- Local resume assets (`public/resume/P-Sriker-Resume.pdf` and `resume-thumbnail.png`) remain local during Phase 6A and will be uploaded intentionally during Phase 6E.

---

## 9. Known Limitations (Phase 6A)

- Public website rendering still uses local `src/config/*` sources until Phase 6E.
- Admin login UI, Google OAuth callback routes, Studio UI, and file upload workflows are intentionally excluded until Phases 6B–6D.
- Remote RLS policy execution tests against live anonymous, non-admin authenticated, and admin JWT sessions require applying the migrations and provisioning an admin UUID in Supabase.

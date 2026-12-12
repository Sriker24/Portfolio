# Phase 6A Security Closure Report — Portfolio Studio Backend Foundation

**Date:** December 11, 2026  
**Project:** P.Sriker AI & ML Personal Portfolio (`Portfolio Studio` Phase 6A)  
**Final Readiness Decision:** **READY FOR PHASE 6B** *(subject to mandatory authenticated security acceptance tests in Phase 6B / before Phase 6C publishing)*

---

## 1. Executive Summary

Final targeted remote verification of Phase 6A (**Backend Foundation**) was executed after re-applying the updated [`supabase/migrations/202612110001_publishing_security_hardening.sql`](supabase/migrations/202612110001_publishing_security_hardening.sql). All previously observed `42501 permission denied for table projects` policy mismatch errors on `public.project_images` and Supabase Storage (`portfolio-media`, `portfolio-resumes`) are now **RESOLVED AND VERIFIED LIVE**.

- **`verifySupabaseConnection()` (Live):** Passed cleanly (`configured: true`, `clientInitialized: true`, `databaseConnected: true`, `requiredSchemaAvailable: true`) with **all 8** public relations (`site_profile`, `skills`, `project_images`, `resumes`, `timeline_entries`, `social_links`, `site_settings`, `published_projects`) reporting `"available"`.
- **`project_images` & Storage policies (Live):** Anonymous `SELECT` on `project_images?select=id,project_id,is_published,storage_path` returned `HTTP 200` (`0` rows), and anonymous `storage.from(...).list()` succeeded with `0` objects and `error: null` on both `portfolio-media` and `portfolio-resumes`.
- **No blocking security findings remain.** Phase 6A is closed cleanly, and the codebase is ready to begin **Phase 6B (Authentication and Dashboard)** upon user approval, with live administrator, authenticated non-admin, and populated draft-vs-published fixture tests mandated as Phase 6B/6C acceptance gates.

---

## 2. Corrective Migration Review and Application Status

**Verification Basis:** Live remote REST/Storage/Health probes + static inspection of [`supabase/migrations/202612110001_publishing_security_hardening.sql`](supabase/migrations/202612110001_publishing_security_hardening.sql).

| Migration Element | Verification Method | Live / Static Result |
| --- | --- | --- |
| `REVOKE SELECT ON TABLE public.projects FROM anon` & drop `projects_anon_select` | **Live** `anon` REST query | **Applied & Verified** (`401 / 42501 permission denied for table projects`) |
| `public.published_projects` view (`security_barrier = true, security_invoker = false`) | **Live** `anon` REST query & `health.ts` | **Applied & Verified** (`200`, `0` rows, `"available"`) |
| `projects_auth_select` (`USING (public.is_admin())`) | **Static SQL inspection** | Configured; **live non-admin JWT check queued for Phase 6B** |
| `project_images.is_published BOOLEAN NOT NULL DEFAULT false` & `project_images_published_idx` | **Live** `anon` REST query selecting `is_published` | **Applied & Verified** (`200`, `0` rows) |
| `project_images_anon_select`, `project_images_auth_select`, `portfolio_media_published_read` using `public.published_projects` | **Live** `anon` REST & Storage `list()` probes + **Static SQL** | **Applied & Verified** (`project_images` `200`; `portfolio-media` & `portfolio-resumes` list `error: null`) |

---

## 3. Supabase Connection Status (Live Verification)

Executed via `verifySupabaseConnection()` and `live-verify-closure.mjs`:

| Metric | Observed Result |
| --- | --- |
| `configured` / `missingEnvVars` | `true` / `[]` |
| Browser & Server clients | Both initialized (`true` / `true`) |
| `databaseConnected` | `true` |
| `requiredSchemaAvailable` | `true` |
| Production diagnostic guard (`NODE_ENV=production`) | Disabled (`"Database diagnostics are restricted to development mode."`) |
| Public relations (`site_profile`, `skills`, `project_images`, `resumes`, `timeline_entries`, `social_links`, `site_settings`, `published_projects`) | All 8 `"available"` (`200`, `0` rows — confirms `portfolio_seed.sql` was **not** executed) |
| Private relations (`projects`, `project_revisions`, `admin_users`, `admin_private_settings`, `admin_activity_logs`, `is_admin` RPC) | All return `401 / 42501 permission denied` to `anon` |

---

## 4. Original Security Findings — Closure Matrix

| ID | Finding | Final Status | Verification Evidence |
| --- | --- | --- | --- |
| **F-01** | Working-draft column exposure on published `public.projects` rows | **RESOLVED AND VERIFIED** *(for `anon` & TS data layer; authenticated non-admin pending Phase 6B)* | **Live:** `/rest/v1/projects` returns `401 / 42501`; `/rest/v1/published_projects` returns `200`; [repositories.ts](src/lib/data/repositories.ts) & [types.ts](src/lib/supabase/types.ts) target `published_projects`. |
| **F-02** | Draft project media exposure (`project_images` & `portfolio-media`) on already-published projects | **RESOLVED AND VERIFIED** *(for schema, `anon` policy resolution, & Zod default; populated draft-vs-published media fixture pending Phase 6B/6C admin auth)* | **Live:** `/rest/v1/project_images?select=id,project_id,is_published,storage_path` returns `200`; `portfolio-media` and `portfolio-resumes` list probes succeed (`error: null`). **Static SQL/Zod:** `is_published` defaults `false` and joins `published_projects`. |
| **F-03** | Public registration enabled (`disable_signup: false`) | **RESOLVED AND VERIFIED** | **Live:** `GET /auth/v1/settings` returns `disable_signup: true`; live `auth.signUp()` returns `422 / signup_disabled`. |
| **F-04** | Remote `admin_users` allowlist & DB metadata verification | **USER-CONFIRMED / LIVE ADMIN JWT PENDING PHASE 6B** | **Live:** `admin_users` & `is_admin()` deny `anon` (`401 / 42501`). User confirmed allowlist check; `is_admin() === true` runtime proof awaits Phase 6B admin login. |
| **F-05** | `published_projects` working-row metadata (`slug`, `is_featured`, `display_order`, `updated_at`) vs. frozen snapshot | **LOW / PHASE 6C DESIGN CONSTRAINT** | **Static SQL:** `published_snapshot` and `published_at` are frozen; see Section 6 below. No blocking security impact. |

---

## 5. Project Images & Storage Listing Results (Live Verification)

| Endpoint / Probe | Previous Result | Latest Live Result | Status |
| --- | --- | --- | --- |
| `GET /rest/v1/project_images?select=id,project_id,is_published,storage_path` | `401 / 42501 permission denied for table projects` | `HTTP 200` (`0` rows) | **Pass (Fixed)** |
| `storage.from("portfolio-media").list()` | `anonListError: "permission denied for table projects"` | `anonListCount: 0`, `anonListError: null` | **Pass (Fixed)** |
| `storage.from("portfolio-resumes").list()` | `anonListError: "permission denied for table projects"` | `anonListCount: 0`, `anonListError: null` | **Pass (Fixed)** |
| Anonymous upload `POST portfolio-media` (`image/png`) | `400` / body `403 AccessDenied` | `400` / body `403 AccessDenied ("new row violates row-level security policy")` | **Pass** |
| Anonymous upload `POST portfolio-resumes` (`application/pdf`) | `400` / body `403 AccessDenied` | `400` / body `403 AccessDenied ("new row violates row-level security policy")` | **Pass** |
| Public Storage URL `GET /object/public/portfolio-media/...` & `portfolio-resumes/...` | `400 NoSuchBucket` | `400 NoSuchBucket` (both buckets private) | **Pass** |

---

## 6. Draft Content, Draft Media & `published_projects` View Review

- **Draft content protection (`public.projects` & `public.project_revisions`):**
  - **Live:** Direct anonymous queries to `public.projects` and `public.project_revisions` return `401 / 42501 permission denied`. Anonymous `SELECT` on `public.published_projects` succeeds (`200`, `0` rows).
  - **Static SQL:** `projects_auth_select` and `project_revisions_admin_all` restrict direct table reads to `public.is_admin()`.
- **`public.published_projects` exposed columns audit (Static SQL review):**
  - Currently selects `id`, `slug`, `is_featured`, `display_order`, `published_snapshot`, `published_at`, `created_at`, `updated_at` (`WHERE publishing_status = 'published' AND published_snapshot IS NOT NULL`).
  - `published_snapshot` and `published_at` are strictly frozen on publish; `id` and `created_at` are immutable creation fields.
  - **Architectural note (Low/Informational):** `slug`, `is_featured`, `display_order`, and `updated_at` come from the `public.projects` working row directly (`projects_set_updated_at` updates `updated_at` on draft saves, and uncommitted edits to `slug`/`is_featured`/`display_order` on a published row would appear immediately). This does **not** expose draft text, descriptions, URLs, or media. **Phase 6C rule:** store edits to already-published projects in `project_revisions` until Publish (or only write `slug`/`is_featured`/`display_order` to `public.projects` on publish and render `published_at` publicly instead of `updated_at`).
- **Draft media protection (`project_images.is_published`):**
  - **Static SQL & Zod:** `project_images.is_published` is `NOT NULL DEFAULT false`, Zod `projectImageSchema` defaults `is_published` to `false`, and both `project_images_anon_select` / `project_images_auth_select` and `portfolio_media_published_read` require `is_published = true` paired with `public.published_projects`.
  - **Important caveat:** Currently all tables contain `0` rows; empty-table `200` responses prove schema/policy compilation and absence of `42501` privilege errors, **not** multi-row isolation behavior under populated draft-vs-published states. Populated fixture tests remain mandatory before Phase 6C publishing goes live.

---

## 7. Anonymous Write Protection, Public Registration & Admin Readiness

- **Anonymous write protection (Live):** All 8 write probes (`POST published_projects`, `POST projects`, `POST project_images`, `POST project_revisions`, `POST admin_users`, `POST skills`, `PATCH site_profile`, `DELETE skills`) returned **`HTTP 401 / 42501`** (including `permission denied for table project_images`, confirming stale `projects` lookup is gone).
- **Public registration status (Live):** `GET /auth/v1/settings` returned `disable_signup: true`, `email_enabled: true`, `google_enabled: false`, `autoconfirm: false`; active `supabase.auth.signUp()` failed with **`422 / signup_disabled`**.
- **Administrator authorization readiness (Static SQL + Code + Live `anon` denial):** [src/lib/auth/admin.ts](src/lib/auth/admin.ts) checks `supabase.auth.getUser()` + `supabase.rpc("is_admin")` (`SECURITY DEFINER`, `SET search_path = ''`, allowlisted UUID in `public.admin_users`). Live `anon` access to `admin_users` and `is_admin()` returns `401 / 42501`.

---

## 8. Local Regression, Build & Phase 1–5 Status

No local source code, SQL migration, seed data, resume PDF, or Phase 1–5 files were modified during this remote verification pass. Prior verified closure checks remain current:
- `npx tsc --noEmit` (`0`), `npm run lint` (`0`), `npm run build` (`0`).
- `verify-projects.mjs`, `verify-resume.mjs`, `verify-github.mjs`, and `verify-phase6a.mjs` all exited `0`.
- Phases 1–5 (`HeroSection`, `AboutSection`, `SkillsSection`, `ProjectsSection`, `ResumeSection`, `DeveloperPresenceSection`, `/resume/P-Sriker-Resume.pdf`) verified intact via live `next start -p 3024` probes; `portfolio_seed.sql` unexecuted; `.env.local` untracked and gitignored.

---

## 9. Mandatory Acceptance Tests Queued for Phase 6B / Before Phase 6C

Empty-table anonymous checks cannot substitute for populated authenticated authorization tests. The following tests **must** be executed as mandatory acceptance criteria during **Phase 6B** (auth) and before enabling **Phase 6C** publishing:

1. **Authorized administrator session test (Phase 6B):** Sign in with the allowlisted administrator account (Email/Password and Google OAuth) and verify `is_admin() === true`, admin read/write access on `site_profile`, `projects`, `project_images`, `resumes`, `admin_private_settings`, `admin_activity_logs`, and private Storage buckets without a service-role key.
2. **Authenticated non-admin isolation test (Phase 6B):** Verify with an un-allowlisted authenticated JWT (`user_id` absent from `public.admin_users`, even if using a privileged test harness or revoked admin row) that `is_admin() === false` and reads/writes against `projects`, `project_revisions`, `admin_users`, `admin_private_settings`, `admin_activity_logs`, inactive `resumes`, and `is_published = false` images are blocked.
3. **Populated draft-vs-published & draft-media fixture test (Before Phase 6C publishing):** Create a temporary published project (`published_snapshot` v1 + cover `is_published = true`), save working-draft edits (v2 text on `projects` + new image with `is_published = false`), verify anonymous and non-admin callers still receive only v1 via `published_projects` and cannot read or download the `is_published = false` image via `project_images` or `storage.objects`, then clean up test fixtures.

---

## 10. Remaining Manual Actions & Readiness Decision

- **Remaining manual SQL actions:** **None required to begin Phase 6B.** *(Optional read-only confirmation if you want visual proof of policy text or `admin_count` in SQL Editor using **Just Run** — query name none needed / read-only, no DB modification, safe to re-run: `SELECT COUNT(*) AS admin_count FROM public.admin_users;`.)*
- **GitHub / Phase 6B constraints:** No changes were committed or pushed; Google OAuth and login UI remain deferred to Phase 6B.

**Final Readiness Decision: READY FOR PHASE 6B** *(subject to completing the mandatory authenticated administrator, authenticated non-admin, and populated draft-vs-published acceptance tests in Section 9 during Phase 6B and before enabling Phase 6C publishing).*

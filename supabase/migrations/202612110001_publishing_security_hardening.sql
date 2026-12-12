-- Phase 6A Corrective Security Hardening Migration (Pending Owner Approval)
-- Addresses two publishing-workflow findings identified during Phase 6A security audit:
--   1. Prevents column-level draft leakage on already-published `public.projects` rows
--      by exposing only `published_snapshot` via `public.published_projects` and
--      restricting direct `public.projects` reads to authorized administrators.
--   2. Prevents newly uploaded draft images on already-published projects from
--      becoming publicly readable before publication via `project_images.is_published`.

-- ============================================================================
-- 1. Published Snapshot Isolation (Prevent Working-Draft Column Leakage)
-- ============================================================================

-- Restrict direct `public.projects` access strictly to authorized administrators
-- so anonymous / non-admin callers cannot read unpublished working-draft columns
-- on rows where `publishing_status = 'published'`.
REVOKE SELECT ON TABLE public.projects FROM anon;

DROP POLICY IF EXISTS "projects_anon_select" ON public.projects;

DROP POLICY IF EXISTS "projects_auth_select" ON public.projects;
CREATE POLICY "projects_auth_select"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Dedicated security-barrier view exposing ONLY published snapshots.
-- Created with `security_invoker = false` so `anon` and non-admin `authenticated`
-- callers can safely read published snapshots (and downstream image policies can
-- verify publication status) without having direct SELECT access to `public.projects`.
CREATE OR REPLACE VIEW public.published_projects
  WITH (security_barrier = true, security_invoker = false)
AS
SELECT
  id,
  slug,
  is_featured,
  display_order,
  published_snapshot,
  published_at,
  created_at,
  updated_at
FROM public.projects
WHERE publishing_status = 'published'
  AND published_snapshot IS NOT NULL;

REVOKE ALL ON TABLE public.published_projects FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.published_projects TO anon, authenticated;

-- ============================================================================
-- 2. Draft Image Isolation (`project_images.is_published`)
-- ============================================================================

ALTER TABLE public.project_images
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS project_images_published_idx
  ON public.project_images (project_id, is_published, display_order);

DROP POLICY IF EXISTS "project_images_anon_select" ON public.project_images;
CREATE POLICY "project_images_anon_select"
  ON public.project_images
  FOR SELECT
  TO anon
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.published_projects AS pp
      WHERE pp.id = project_images.project_id
    )
  );

DROP POLICY IF EXISTS "project_images_auth_select" ON public.project_images;
CREATE POLICY "project_images_auth_select"
  ON public.project_images
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR (
      is_published = true
      AND EXISTS (
        SELECT 1
        FROM public.published_projects AS pp
        WHERE pp.id = project_images.project_id
      )
    )
  );

DROP POLICY IF EXISTS "portfolio_media_published_read" ON storage.objects;
CREATE POLICY "portfolio_media_published_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'portfolio-media'
    AND EXISTS (
      SELECT 1
      FROM public.project_images AS pi
      INNER JOIN public.published_projects AS pp ON pp.id = pi.project_id
      WHERE pi.storage_bucket = storage.objects.bucket_id
        AND pi.storage_path = storage.objects.name
        AND pi.is_published = true
    )
  );

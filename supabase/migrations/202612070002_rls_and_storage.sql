-- Phase 6A: Row Level Security (RLS), Least-Privilege Grants, and Private Storage Policies

-- ============================================================================
-- Enable Row Level Security on ALL application tables
-- ============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_private_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Explicit Table Grants (Least Privilege)
-- ============================================================================

REVOKE ALL ON TABLE
  public.admin_users,
  public.site_profile,
  public.skills,
  public.projects,
  public.project_revisions,
  public.project_images,
  public.resumes,
  public.timeline_entries,
  public.social_links,
  public.site_settings,
  public.admin_private_settings,
  public.admin_activity_logs
FROM PUBLIC, anon, authenticated;

-- Anonymous visitors may only SELECT from public-facing tables (row access filtered by RLS)
GRANT SELECT ON TABLE
  public.site_profile,
  public.skills,
  public.projects,
  public.project_images,
  public.resumes,
  public.timeline_entries,
  public.social_links,
  public.site_settings
TO anon;

-- Authenticated sessions receive SELECT on public + admin tables and write grants gated by RLS `public.is_admin()`
-- Note: `admin_users` cannot be inserted/updated/deleted by any API user (manual SQL / service bootstrap only).
GRANT SELECT ON TABLE
  public.admin_users,
  public.site_profile,
  public.skills,
  public.projects,
  public.project_revisions,
  public.project_images,
  public.resumes,
  public.timeline_entries,
  public.social_links,
  public.site_settings,
  public.admin_private_settings,
  public.admin_activity_logs
TO authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.site_profile,
  public.skills,
  public.projects,
  public.project_revisions,
  public.project_images,
  public.resumes,
  public.timeline_entries,
  public.social_links,
  public.site_settings,
  public.admin_private_settings
TO authenticated;

GRANT INSERT ON TABLE public.admin_activity_logs TO authenticated;

-- ============================================================================
-- Policies: admin_users (strictly hidden from anon & non-admin; no self-escalation)
-- ============================================================================

DROP POLICY IF EXISTS "admin_users_admin_select" ON public.admin_users;
CREATE POLICY "admin_users_admin_select"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- Policies: site_profile
-- ============================================================================

DROP POLICY IF EXISTS "site_profile_public_select" ON public.site_profile;
CREATE POLICY "site_profile_public_select"
  ON public.site_profile
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_profile_admin_write" ON public.site_profile;
CREATE POLICY "site_profile_admin_write"
  ON public.site_profile
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: skills
-- ============================================================================

DROP POLICY IF EXISTS "skills_anon_select" ON public.skills;
CREATE POLICY "skills_anon_select"
  ON public.skills
  FOR SELECT
  TO anon
  USING (is_visible = true);

DROP POLICY IF EXISTS "skills_auth_select" ON public.skills;
CREATE POLICY "skills_auth_select"
  ON public.skills
  FOR SELECT
  TO authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
CREATE POLICY "skills_admin_write"
  ON public.skills
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: projects & project_revisions
-- ============================================================================

DROP POLICY IF EXISTS "projects_anon_select" ON public.projects;
CREATE POLICY "projects_anon_select"
  ON public.projects
  FOR SELECT
  TO anon
  USING (publishing_status = 'published');

DROP POLICY IF EXISTS "projects_auth_select" ON public.projects;
CREATE POLICY "projects_auth_select"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (publishing_status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_write" ON public.projects;
CREATE POLICY "projects_admin_write"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "project_revisions_admin_all" ON public.project_revisions;
CREATE POLICY "project_revisions_admin_all"
  ON public.project_revisions
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: project_images (public sees media ONLY for published projects)
-- ============================================================================

DROP POLICY IF EXISTS "project_images_anon_select" ON public.project_images;
CREATE POLICY "project_images_anon_select"
  ON public.project_images
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1
      FROM public.projects AS p
      WHERE p.id = project_images.project_id
        AND p.publishing_status = 'published'
    )
  );

DROP POLICY IF EXISTS "project_images_auth_select" ON public.project_images;
CREATE POLICY "project_images_auth_select"
  ON public.project_images
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.projects AS p
      WHERE p.id = project_images.project_id
        AND p.publishing_status = 'published'
    )
  );

DROP POLICY IF EXISTS "project_images_admin_write" ON public.project_images;
CREATE POLICY "project_images_admin_write"
  ON public.project_images
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: resumes (public sees ONLY active resume)
-- ============================================================================

DROP POLICY IF EXISTS "resumes_anon_select" ON public.resumes;
CREATE POLICY "resumes_anon_select"
  ON public.resumes
  FOR SELECT
  TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "resumes_auth_select" ON public.resumes;
CREATE POLICY "resumes_auth_select"
  ON public.resumes
  FOR SELECT
  TO authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "resumes_admin_write" ON public.resumes;
CREATE POLICY "resumes_admin_write"
  ON public.resumes
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: timeline_entries
-- ============================================================================

DROP POLICY IF EXISTS "timeline_anon_select" ON public.timeline_entries;
CREATE POLICY "timeline_anon_select"
  ON public.timeline_entries
  FOR SELECT
  TO anon
  USING (is_visible = true);

DROP POLICY IF EXISTS "timeline_auth_select" ON public.timeline_entries;
CREATE POLICY "timeline_auth_select"
  ON public.timeline_entries
  FOR SELECT
  TO authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "timeline_admin_write" ON public.timeline_entries;
CREATE POLICY "timeline_admin_write"
  ON public.timeline_entries
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: social_links
-- ============================================================================

DROP POLICY IF EXISTS "social_links_anon_select" ON public.social_links;
CREATE POLICY "social_links_anon_select"
  ON public.social_links
  FOR SELECT
  TO anon
  USING (is_visible = true);

DROP POLICY IF EXISTS "social_links_auth_select" ON public.social_links;
CREATE POLICY "social_links_auth_select"
  ON public.social_links
  FOR SELECT
  TO authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "social_links_admin_write" ON public.social_links;
CREATE POLICY "social_links_admin_write"
  ON public.social_links
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: site_settings (public) & admin_private_settings (admin-only)
-- ============================================================================

DROP POLICY IF EXISTS "site_settings_public_select" ON public.site_settings;
CREATE POLICY "site_settings_public_select"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_admin_write"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_private_settings_admin_all" ON public.admin_private_settings;
CREATE POLICY "admin_private_settings_admin_all"
  ON public.admin_private_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Policies: admin_activity_logs (admin read & append only)
-- ============================================================================

DROP POLICY IF EXISTS "admin_activity_logs_admin_select" ON public.admin_activity_logs;
CREATE POLICY "admin_activity_logs_admin_select"
  ON public.admin_activity_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin_activity_logs_admin_insert" ON public.admin_activity_logs;
CREATE POLICY "admin_activity_logs_admin_insert"
  ON public.admin_activity_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- ============================================================================
-- Private Supabase Storage Buckets & Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-media',
    'portfolio-media',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'portfolio-resumes',
    'portfolio-resumes',
    false,
    10485760,
    ARRAY['application/pdf', 'image/png']
  )
ON CONFLICT (id) DO NOTHING;

-- Public visitors can read storage objects ONLY when tied to published project_images or active resumes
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
      INNER JOIN public.projects AS p ON p.id = pi.project_id
      WHERE pi.storage_bucket = storage.objects.bucket_id
        AND pi.storage_path = storage.objects.name
        AND p.publishing_status = 'published'
    )
  );

DROP POLICY IF EXISTS "portfolio_resumes_active_read" ON storage.objects;
CREATE POLICY "portfolio_resumes_active_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'portfolio-resumes'
    AND EXISTS (
      SELECT 1
      FROM public.resumes AS r
      WHERE r.is_active = true
        AND (
          (r.storage_bucket = storage.objects.bucket_id AND r.storage_path = storage.objects.name)
          OR (r.thumbnail_storage_bucket = storage.objects.bucket_id AND r.thumbnail_storage_path = storage.objects.name)
        )
    )
  );

-- Administrators have full storage object access across both private portfolio buckets
DROP POLICY IF EXISTS "portfolio_storage_admin_select" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_select"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-resumes')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('portfolio-media', 'portfolio-resumes')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-resumes')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('portfolio-media', 'portfolio-resumes')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-resumes')
    AND public.is_admin()
  );

-- Phase 6A: Initial Portfolio Studio PostgreSQL Schema
-- Safe, repeatable migration for single-administrator portfolio CMS.

-- ============================================================================
-- Helper functions
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_valid_http_url(url TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT url ~* '^https?://[^\s/$.?#].[^\s]*$';
$$;

-- ============================================================================
-- Administrator allowlist & authorization helper
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Primary Administrator'
    CHECK (char_length(label) BETWEEN 1 AND 80),
  notes TEXT
    CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

DROP TRIGGER IF EXISTS admin_users_set_updated_at ON public.admin_users;
CREATE TRIGGER admin_users_set_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users AS au
      WHERE au.user_id = (SELECT auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- ============================================================================
-- Singleton Public Profile
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.site_profile (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 80),
  brand_initials TEXT NOT NULL CHECK (char_length(brand_initials) BETWEEN 1 AND 6),
  greeting TEXT NOT NULL CHECK (char_length(greeting) BETWEEN 1 AND 80),
  headline TEXT NOT NULL CHECK (char_length(headline) BETWEEN 1 AND 120),
  subtitle TEXT NOT NULL CHECK (char_length(subtitle) BETWEEN 1 AND 160),
  short_intro TEXT NOT NULL CHECK (char_length(short_intro) BETWEEN 1 AND 600),
  about_heading TEXT NOT NULL CHECK (char_length(about_heading) BETWEEN 1 AND 120),
  about_bio JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(about_bio) = 'array'),
  personality_tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  availability_enabled BOOLEAN NOT NULL DEFAULT true,
  availability_label TEXT NOT NULL CHECK (char_length(availability_label) BETWEEN 1 AND 160),
  academic_role TEXT NOT NULL CHECK (char_length(academic_role) BETWEEN 1 AND 120),
  university TEXT NOT NULL CHECK (char_length(university) BETWEEN 1 AND 160),
  degree TEXT NOT NULL CHECK (char_length(degree) BETWEEN 1 AND 200),
  expected_graduation_year INTEGER NOT NULL
    CHECK (expected_graduation_year BETWEEN 2020 AND 2100),
  location TEXT NOT NULL CHECK (char_length(location) BETWEEN 1 AND 120),
  current_focus TEXT[] NOT NULL DEFAULT '{}'::text[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

DROP TRIGGER IF EXISTS site_profile_set_updated_at ON public.site_profile;
CREATE TRIGGER site_profile_set_updated_at
  BEFORE UPDATE ON public.site_profile
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Skills
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  slug TEXT NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 1 AND 80),
  category TEXT NOT NULL CHECK (category IN ('programming', 'web', 'tools')),
  category_label TEXT NOT NULL CHECK (char_length(category_label) BETWEEN 1 AND 60),
  icon_key TEXT NOT NULL CHECK (
    icon_key IN (
      'python', 'cpp', 'java', 'html', 'css', 'git', 'github',
      'code', 'terminal', 'database', 'cpu', 'layers'
    )
  ),
  accent TEXT NOT NULL DEFAULT 'primary' CHECK (accent IN ('primary', 'secondary')),
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

CREATE INDEX IF NOT EXISTS skills_visible_order_idx
  ON public.skills (is_visible, display_order);

DROP TRIGGER IF EXISTS skills_set_updated_at ON public.skills;
CREATE TRIGGER skills_set_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Projects & Revisions
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 2 AND 100),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  short_description TEXT NOT NULL CHECK (char_length(short_description) BETWEEN 1 AND 400),
  category TEXT NOT NULL CHECK (
    category IN ('AI / ML', 'Web Development', 'Data Science', 'Computer Vision', 'Other')
  ),
  project_status TEXT NOT NULL DEFAULT 'In Development'
    CHECK (project_status IN ('Completed', 'In Development', 'Experimental')),
  technologies TEXT[] NOT NULL DEFAULT '{}'::text[],
  rich_content JSONB CHECK (rich_content IS NULL OR jsonb_typeof(rich_content) = 'object'),
  overview_content JSONB CHECK (overview_content IS NULL OR jsonb_typeof(overview_content) = 'object'),
  problem_statement_content JSONB CHECK (problem_statement_content IS NULL OR jsonb_typeof(problem_statement_content) = 'object'),
  approach_content JSONB CHECK (approach_content IS NULL OR jsonb_typeof(approach_content) = 'object'),
  implementation_content JSONB CHECK (implementation_content IS NULL OR jsonb_typeof(implementation_content) = 'object'),
  results_content JSONB CHECK (results_content IS NULL OR jsonb_typeof(results_content) = 'object'),
  challenges_content JSONB CHECK (challenges_content IS NULL OR jsonb_typeof(challenges_content) = 'object'),
  future_improvements_content JSONB CHECK (future_improvements_content IS NULL OR jsonb_typeof(future_improvements_content) = 'object'),
  cover_image_id UUID,
  github_url TEXT CHECK (github_url IS NULL OR public.is_valid_http_url(github_url)),
  live_demo_url TEXT CHECK (live_demo_url IS NULL OR public.is_valid_http_url(live_demo_url)),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  publishing_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (publishing_status IN ('draft', 'published', 'archived')),
  published_snapshot JSONB CHECK (published_snapshot IS NULL OR jsonb_typeof(published_snapshot) = 'object'),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

CREATE INDEX IF NOT EXISTS projects_status_order_idx
  ON public.projects (publishing_status, display_order);

CREATE INDEX IF NOT EXISTS projects_featured_status_idx
  ON public.projects (is_featured, publishing_status);

DROP TRIGGER IF EXISTS projects_set_updated_at ON public.projects;
CREATE TRIGGER projects_set_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.project_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  revision_number INTEGER NOT NULL CHECK (revision_number >= 1),
  snapshot JSONB NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  is_published_snapshot BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (project_id, revision_number)
);

CREATE INDEX IF NOT EXISTS project_revisions_project_idx
  ON public.project_revisions (project_id, revision_number DESC);

-- ============================================================================
-- Project Images
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  storage_bucket TEXT NOT NULL DEFAULT 'portfolio-media'
    CHECK (storage_bucket = 'portfolio-media'),
  storage_path TEXT NOT NULL
    CHECK (char_length(storage_path) BETWEEN 3 AND 300 AND storage_path !~ '\.\.'),
  alt_text TEXT NOT NULL CHECK (char_length(alt_text) BETWEEN 1 AND 300),
  caption TEXT CHECK (caption IS NULL OR char_length(caption) <= 300),
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  image_role TEXT NOT NULL CHECK (image_role IN ('cover', 'screenshot', 'inline')),
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (storage_bucket, storage_path)
);

CREATE INDEX IF NOT EXISTS project_images_project_order_idx
  ON public.project_images (project_id, display_order);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'projects_cover_image_fkey'
  ) THEN
    ALTER TABLE public.projects
      ADD CONSTRAINT projects_cover_image_fkey
      FOREIGN KEY (cover_image_id)
      REFERENCES public.project_images(id)
      ON DELETE SET NULL;
  END IF;
END $$;

-- ============================================================================
-- Resumes
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  storage_bucket TEXT NOT NULL DEFAULT 'portfolio-resumes'
    CHECK (storage_bucket = 'portfolio-resumes'),
  storage_path TEXT NOT NULL
    CHECK (char_length(storage_path) BETWEEN 3 AND 300 AND storage_path !~ '\.\.'),
  original_filename TEXT NOT NULL CHECK (char_length(original_filename) BETWEEN 1 AND 160),
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  mime_type TEXT NOT NULL DEFAULT 'application/pdf' CHECK (mime_type = 'application/pdf'),
  thumbnail_storage_bucket TEXT
    CHECK (thumbnail_storage_bucket IS NULL OR thumbnail_storage_bucket = 'portfolio-resumes'),
  thumbnail_storage_path TEXT
    CHECK (
      thumbnail_storage_path IS NULL
      OR (char_length(thumbnail_storage_path) BETWEEN 3 AND 300 AND thumbnail_storage_path !~ '\.\.')
    ),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (storage_bucket, storage_path)
);

CREATE UNIQUE INDEX IF NOT EXISTS resumes_single_active_idx
  ON public.resumes (is_active)
  WHERE is_active = true;

DROP TRIGGER IF EXISTS resumes_set_updated_at ON public.resumes;
CREATE TRIGGER resumes_set_updated_at
  BEFORE UPDATE ON public.resumes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Timeline Entries
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.timeline_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_key TEXT UNIQUE
    CHECK (entry_key IS NULL OR (entry_key ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(entry_key) BETWEEN 2 AND 100)),
  label TEXT NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  organization TEXT CHECK (organization IS NULL OR char_length(organization) <= 160),
  institution TEXT CHECK (institution IS NULL OR char_length(institution) <= 160),
  subtitle TEXT CHECK (subtitle IS NULL OR char_length(subtitle) <= 200),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 600),
  date_label TEXT CHECK (date_label IS NULL OR char_length(date_label) <= 80),
  start_date DATE,
  end_date DATE,
  milestone_type TEXT NOT NULL
    CHECK (milestone_type IN ('Education', 'Learning', 'Internship', 'Experience', 'Milestone')),
  status TEXT NOT NULL CHECK (status IN ('Completed', 'In Progress', 'Planned')),
  technologies TEXT[] NOT NULL DEFAULT '{}'::text[],
  marker_accent TEXT NOT NULL DEFAULT 'primary'
    CHECK (marker_accent IN ('primary', 'secondary', 'muted')),
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS timeline_visible_order_idx
  ON public.timeline_entries (is_visible, display_order);

DROP TRIGGER IF EXISTS timeline_entries_set_updated_at ON public.timeline_entries;
CREATE TRIGGER timeline_entries_set_updated_at
  BEFORE UPDATE ON public.timeline_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Social Links (Public URLs only — never store API tokens or private emails)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL UNIQUE
    CHECK (platform IN ('github', 'linkedin', 'x', 'youtube', 'website')),
  label TEXT NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  profile_url TEXT NOT NULL CHECK (public.is_valid_http_url(profile_url)),
  username TEXT CHECK (username IS NULL OR char_length(username) <= 80),
  is_visible BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

CREATE INDEX IF NOT EXISTS social_links_visible_order_idx
  ON public.social_links (is_visible, display_order);

DROP TRIGGER IF EXISTS social_links_set_updated_at ON public.social_links;
CREATE TRIGGER social_links_set_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Public Site Settings & Private Admin Settings (Strictly Separated)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  default_theme TEXT NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
  show_focus_overview BOOLEAN NOT NULL DEFAULT true,
  show_about BOOLEAN NOT NULL DEFAULT true,
  show_skills BOOLEAN NOT NULL DEFAULT true,
  show_projects BOOLEAN NOT NULL DEFAULT true,
  show_resume BOOLEAN NOT NULL DEFAULT true,
  show_profiles BOOLEAN NOT NULL DEFAULT true,
  show_github_stats BOOLEAN NOT NULL DEFAULT true,
  show_github_contributions BOOLEAN NOT NULL DEFAULT true,
  show_github_languages BOOLEAN NOT NULL DEFAULT true,
  show_github_repositories BOOLEAN NOT NULL DEFAULT true,
  seo_title TEXT NOT NULL CHECK (char_length(seo_title) BETWEEN 1 AND 140),
  seo_description TEXT NOT NULL CHECK (char_length(seo_description) BETWEEN 1 AND 320),
  seo_keywords TEXT[] NOT NULL DEFAULT '{}'::text[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

DROP TRIGGER IF EXISTS site_settings_set_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_set_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.admin_private_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  studio_name TEXT NOT NULL DEFAULT 'Portfolio Studio'
    CHECK (char_length(studio_name) BETWEEN 1 AND 80),
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  notes TEXT CHECK (notes IS NULL OR char_length(notes) <= 1000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

DROP TRIGGER IF EXISTS admin_private_settings_set_updated_at ON public.admin_private_settings;
CREATE TRIGGER admin_private_settings_set_updated_at
  BEFORE UPDATE ON public.admin_private_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- Administrator Activity Logs
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'project_created',
      'project_updated',
      'project_published',
      'project_unpublished',
      'project_archived',
      'project_deleted',
      'resume_uploaded',
      'resume_replaced',
      'profile_updated',
      'skill_added',
      'skill_updated',
      'skill_removed',
      'timeline_updated',
      'social_links_updated',
      'settings_updated'
    )
  ),
  entity_type TEXT NOT NULL CHECK (char_length(entity_type) BETWEEN 1 AND 60),
  entity_id TEXT CHECK (entity_id IS NULL OR char_length(entity_id) <= 120),
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 1 AND 300),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(metadata) = 'object'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);

CREATE INDEX IF NOT EXISTS admin_activity_logs_created_idx
  ON public.admin_activity_logs (created_at DESC);

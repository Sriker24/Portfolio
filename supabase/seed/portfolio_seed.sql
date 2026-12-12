-- Phase 6A: Idempotent Content Seed Migration (Prepared for Phase 6E)
-- Safe to re-run: uses ON CONFLICT DO NOTHING so future admin edits are never overwritten.
-- Does NOT insert fictional projects, experience, certifications, or private tokens.
-- Resume PDF upload to Supabase Storage occurs manually/in Phase 6E with owner approval.

INSERT INTO public.site_profile (
  id,
  display_name,
  brand_initials,
  greeting,
  headline,
  subtitle,
  short_intro,
  about_heading,
  about_bio,
  personality_tags,
  availability_enabled,
  availability_label,
  academic_role,
  university,
  degree,
  expected_graduation_year,
  location,
  current_focus
)
VALUES (
  1,
  'P.Sriker',
  'PS',
  'Hello, World! I''m',
  'Building intelligence.',
  'AI & ML Student · Developer · Problem Solver',
  'I''m an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University, building a strong foundation across machine learning, deep learning, data structures and algorithms, and full-stack development.',
  'Hey, I''m P.Sriker.',
  '["I''m an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University, passionate about building intelligent solutions and solving real-world problems through technology.", "I''m currently strengthening my knowledge of machine learning, deep learning, data structures and full-stack development. I enjoy exploring new technologies and turning ideas into practical applications."]'::jsonb,
  ARRAY['Curious learner', 'Problem solver', 'AI enthusiast'],
  true,
  'Open to AI/ML learning & collaborative projects',
  'AI & ML Undergraduate',
  'Sreenidhi University',
  'B.Tech — Artificial Intelligence and Machine Learning',
  2028,
  'Hyderabad, India',
  ARRAY['Machine Learning', 'Deep Learning', 'Data Structures & Algorithms', 'Full Stack Development']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.skills (name, slug, category, category_label, icon_key, accent, display_order, is_visible)
VALUES
  ('Python', 'python', 'programming', 'Programming', 'python', 'primary', 1, true),
  ('C++', 'cpp', 'programming', 'Programming', 'cpp', 'secondary', 2, true),
  ('Java', 'java', 'programming', 'Programming', 'java', 'primary', 3, true),
  ('HTML', 'html', 'web', 'Web Development', 'html', 'secondary', 4, true),
  ('CSS', 'css', 'web', 'Web Development', 'css', 'primary', 5, true),
  ('Git', 'git', 'tools', 'Developer Tools', 'git', 'secondary', 6, true),
  ('GitHub', 'github', 'tools', 'Developer Tools', 'github', 'primary', 7, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.timeline_entries (
  entry_key,
  label,
  title,
  organization,
  institution,
  subtitle,
  description,
  date_label,
  milestone_type,
  status,
  technologies,
  marker_accent,
  display_order,
  is_visible
)
VALUES
  (
    'btech-aiml-sreenidhi',
    'CURRENTLY PURSUING',
    'B.Tech — AI & ML',
    'Sreenidhi University',
    'Sreenidhi University',
    'B.Tech — Artificial Intelligence and Machine Learning',
    NULL,
    'Expected graduation: 2028',
    'Education',
    'In Progress',
    '{}'::text[],
    'primary',
    1,
    true
  ),
  (
    'technical-development-focus',
    'CURRENT FOCUS',
    'Technical Development',
    NULL,
    NULL,
    NULL,
    'Strengthening my foundation in intelligent systems and software development.',
    NULL,
    'Learning',
    'In Progress',
    ARRAY['Machine Learning', 'Deep Learning', 'Data Structures & Algorithms', 'Full Stack Development'],
    'secondary',
    2,
    true
  ),
  (
    'expected-graduation-2028',
    '2028 / EXPECTED',
    'Graduation',
    NULL,
    NULL,
    NULL,
    'The next chapter of my professional journey.',
    NULL,
    'Milestone',
    'Planned',
    '{}'::text[],
    'muted',
    3,
    true
  )
ON CONFLICT (entry_key) DO NOTHING;

INSERT INTO public.social_links (platform, label, profile_url, username, is_visible, display_order)
VALUES
  ('github', 'GitHub', 'https://github.com/Sriker24', 'Sriker24', true, 1),
  ('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/srikar-p-1a0440338', NULL, true, 2)
ON CONFLICT (platform) DO NOTHING;

INSERT INTO public.site_settings (
  id,
  default_theme,
  show_focus_overview,
  show_about,
  show_skills,
  show_projects,
  show_resume,
  show_profiles,
  show_github_stats,
  show_github_contributions,
  show_github_languages,
  show_github_repositories,
  seo_title,
  seo_description,
  seo_keywords
)
VALUES (
  1,
  'dark',
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  'P.Sriker — AI & ML Student Portfolio',
  'Portfolio of P.Sriker, an Artificial Intelligence and Machine Learning undergraduate at Sreenidhi University in Hyderabad, India.',
  ARRAY['P.Sriker', 'Artificial Intelligence', 'Machine Learning', 'Sreenidhi University', 'Hyderabad', 'Portfolio']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.admin_private_settings (id, studio_name, maintenance_mode)
VALUES (1, 'Portfolio Studio', false)
ON CONFLICT (id) DO NOTHING;

import { portfolioConfig } from "@/config/portfolio";
import { projectsData } from "@/config/projects";
import { resumeConfig } from "@/config/resume";
import { developerPresenceConfig } from "@/config/socials";
import { timelineEntries } from "@/config/timeline";
import type { Database, SkillIconKey } from "@/lib/supabase/types";

export interface PortfolioSeedBundle {
  siteProfile: Database["public"]["Tables"]["site_profile"]["Insert"];
  skills: Database["public"]["Tables"]["skills"]["Insert"][];
  projects: Database["public"]["Tables"]["projects"]["Insert"][];
  timelineEntries: Database["public"]["Tables"]["timeline_entries"]["Insert"][];
  socialLinks: Database["public"]["Tables"]["social_links"]["Insert"][];
  siteSettings: Database["public"]["Tables"]["site_settings"]["Insert"];
  localResumeReference: {
    title: string;
    localFileUrl: string;
    localFileName: string;
    localThumbnailUrl: string | null | undefined;
    fileSizeLabel: string | null | undefined;
    updatedAtLabel: string | null | undefined;
    available: boolean;
  };
}

/**
 * Builds an exact, non-destructive migration mapping from the existing Phase 1–5
 * local TypeScript configurations without inventing sample records.
 * Used for Phase 6E migration while keeping public components on local sources in Phase 6A.
 */
export function buildPortfolioSeedBundle(): PortfolioSeedBundle {
  const siteProfile: Database["public"]["Tables"]["site_profile"]["Insert"] = {
    id: 1,
    display_name: portfolioConfig.hero.name,
    brand_initials: portfolioConfig.brand.initials,
    greeting: portfolioConfig.hero.greeting,
    headline: portfolioConfig.hero.headline,
    subtitle: portfolioConfig.hero.subtitle,
    short_intro: portfolioConfig.hero.introduction,
    about_heading: portfolioConfig.about.introCard.heading,
    about_bio: portfolioConfig.about.introCard.paragraphs,
    personality_tags: portfolioConfig.about.introCard.tags,
    availability_enabled: portfolioConfig.hero.availability.enabled,
    availability_label: portfolioConfig.hero.availability.label,
    academic_role: developerPresenceConfig.linkedin.role,
    university: portfolioConfig.about.educationCard.institution,
    degree: portfolioConfig.about.educationCard.degree,
    expected_graduation_year: 2028,
    location: portfolioConfig.about.locationCard.location,
    current_focus: portfolioConfig.about.focusCard.items.map(
      (item) => item.title
    ),
  };

  const skills: Database["public"]["Tables"]["skills"]["Insert"][] =
    portfolioConfig.skills.items.map((item, index) => ({
      name: item.name,
      slug: item.id,
      category: item.category,
      category_label: item.categoryLabel,
      icon_key: item.id as SkillIconKey,
      accent: item.accent,
      display_order: index + 1,
      is_visible: true,
    }));

  // Preserve empty production project collection (0 sample projects)
  const projects: Database["public"]["Tables"]["projects"]["Insert"][] =
    projectsData.map((project) => ({
      slug: project.slug,
      title: project.title,
      short_description: project.shortDescription,
      category: project.category,
      project_status: project.status,
      technologies: project.technologies,
      github_url: project.githubUrl ?? null,
      live_demo_url: project.liveDemoUrl ?? null,
      is_featured: project.featured,
      display_order: project.displayOrder,
      publishing_status: project.published ? "published" : "draft",
    }));

  const mappedTimeline: Database["public"]["Tables"]["timeline_entries"]["Insert"][] =
    timelineEntries.map((entry) => ({
      entry_key: entry.id,
      label: entry.label,
      title: entry.title,
      organization: entry.organization ?? null,
      institution:
        entry.category === "Education"
          ? portfolioConfig.about.educationCard.institution
          : null,
      subtitle: entry.subtitle ?? null,
      description: entry.description ?? null,
      date_label: entry.dateLabel ?? null,
      start_date: entry.startDate ?? null,
      end_date: entry.endDate && /^\d{4}-\d{2}-\d{2}$/.test(entry.endDate)
        ? entry.endDate
        : null,
      milestone_type: entry.category,
      status: entry.status,
      technologies: entry.technologies ?? [],
      marker_accent: entry.markerAccent,
      display_order: entry.displayOrder,
      is_visible: true,
    }));

  const socialLinks: Database["public"]["Tables"]["social_links"]["Insert"][] = [
    {
      platform: "github",
      label: developerPresenceConfig.github.heading,
      profile_url: developerPresenceConfig.github.profileUrl,
      username: developerPresenceConfig.github.username,
      is_visible: developerPresenceConfig.github.enabled,
      display_order: 1,
    },
    {
      platform: "linkedin",
      label: developerPresenceConfig.linkedin.heading,
      profile_url: developerPresenceConfig.linkedin.profileUrl,
      username: null,
      is_visible: developerPresenceConfig.linkedin.enabled,
      display_order: 2,
    },
  ];

  const siteSettings: Database["public"]["Tables"]["site_settings"]["Insert"] = {
    id: 1,
    default_theme: "dark",
    show_focus_overview: true,
    show_about: true,
    show_skills: true,
    show_projects: true,
    show_resume: true,
    show_profiles: developerPresenceConfig.github.enabled || developerPresenceConfig.linkedin.enabled,
    show_github_stats: developerPresenceConfig.sections.showStats,
    show_github_contributions: developerPresenceConfig.sections.showContributions,
    show_github_languages: developerPresenceConfig.sections.showLanguages,
    show_github_repositories: developerPresenceConfig.sections.showTopRepositories,
    seo_title: portfolioConfig.seo.title,
    seo_description: portfolioConfig.seo.description,
    seo_keywords: portfolioConfig.seo.keywords,
  };

  return {
    siteProfile,
    skills,
    projects,
    timelineEntries: mappedTimeline,
    socialLinks,
    siteSettings,
    localResumeReference: {
      title: resumeConfig.title,
      localFileUrl: resumeConfig.fileUrl,
      localFileName: resumeConfig.fileName,
      localThumbnailUrl: resumeConfig.thumbnailUrl,
      fileSizeLabel: resumeConfig.fileSize,
      updatedAtLabel: resumeConfig.updatedAt,
      available: resumeConfig.available,
    },
  };
}

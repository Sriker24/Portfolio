export type SectionStatus = "implemented" | "upcoming";

export type SocialPlatform = "github" | "linkedin" | "email";

export type BentoIconName =
  | "brain-circuit"
  | "code-2"
  | "database"
  | "compass";

export type LearningFocusIconName =
  | "brain-circuit"
  | "network"
  | "binary"
  | "layers";

export type SkillCategoryId =
  | "all"
  | "programming"
  | "web"
  | "tools";

export type SkillId =
  | "python"
  | "cpp"
  | "java"
  | "html"
  | "css"
  | "git"
  | "github";

export interface AvailabilityConfig {
  enabled: boolean;
  label: string;
}

export interface SocialLinkConfig {
  platform: SocialPlatform;
  label: string;
  /**
   * Set to a valid URL (or `mailto:...` for email) to activate this link.
   * Leave as `null` while unconfigured so no broken or invented URLs are exposed.
   */
  href: string | null;
}

export interface HeroCtaConfig {
  label: string;
  targetSectionId: "projects" | "resume";
  href?: string;
  status: SectionStatus;
  upcomingLabel: string;
  upcomingDescription: string;
}

export interface HeroConfig {
  availability: AvailabilityConfig;
  greeting: string;
  name: string;
  headline: string;
  subtitle: string;
  introduction: string;
  primaryCta: HeroCtaConfig;
  secondaryCta: HeroCtaConfig;
}

export interface BentoCardConfig {
  id: string;
  title: string;
  description: string;
  icon: BentoIconName;
  /** Optional conceptual focus areas (keep strictly factual / non-fabricated). */
  focusAreas: string[];
  /** Optional internal anchor to connect related sections (e.g. `#skills`, `#projects`). */
  actionHref?: string;
  actionLabel?: string;
  /** Grid span hint for desktop asymmetrical bento layout. */
  layoutSpan: "wide" | "compact";
  accent: "primary" | "secondary";
}

export interface BentoSectionConfig {
  eyebrow: string;
  heading: string;
  description: string;
  cards: [BentoCardConfig, BentoCardConfig, BentoCardConfig, BentoCardConfig];
}

export interface LearningFocusItem {
  id: string;
  title: string;
  icon: LearningFocusIconName;
  accent: "primary" | "secondary";
}

export interface AboutSectionConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  introCard: {
    heading: string;
    paragraphs: string[];
    tags: string[];
  };
  educationCard: {
    institution: string;
    degree: string;
    expectedGraduation: string;
  };
  locationCard: {
    location: string;
  };
  focusCard: {
    heading: string;
    items: LearningFocusItem[];
  };
}

export interface SkillItem {
  id: SkillId;
  name: string;
  category: Exclude<SkillCategoryId, "all">;
  categoryLabel: string;
  accent: "primary" | "secondary";
}

export interface SkillCategoryFilter {
  id: SkillCategoryId;
  label: string;
}

export interface SkillsSectionConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  footerCaption: string;
  categories: SkillCategoryFilter[];
  items: SkillItem[];
}

export interface NavigationItem {
  id: "home" | "about" | "skills" | "projects" | "resume" | "profiles" | "contact";
  label: string;
  href: string;
  status: SectionStatus;
  upcomingNote?: string;
}

export interface BrandConfig {
  initials: string;
  name: string;
  tagline: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string[];
}

export interface PortfolioConfig {
  seo: SeoConfig;
  brand: BrandConfig;
  hero: HeroConfig;
  bento: BentoSectionConfig;
  about: AboutSectionConfig;
  skills: SkillsSectionConfig;
  socialLinks: SocialLinkConfig[];
  footer: {
    copyrightHolder: string;
    note: string;
  };
}

export type ProjectStatus = "Completed" | "In Development" | "Experimental";

export type ProjectCategory =
  | "AI / ML"
  | "Web Development"
  | "Data Science"
  | "Computer Vision"
  | "Other";

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description?: string;
  category: ProjectCategory;
  technologies: string[];
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  coverImage?: string;
  coverImageAlt?: string;
  screenshots?: ProjectScreenshot[];
  githubUrl?: string;
  liveDemoUrl?: string;
  problemStatement?: string;
  approach?: string;
  features?: string[];
  architecture?: string;
  challenges?: Array<ProjectChallenge | string>;
  results?: string[];
  learnings?: string[];
  futureImprovements?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface ProjectsSectionConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  emptyState: {
    label: string;
    heading: string;
    description: string;
    footerCaption: string;
  };
}

export interface ResumeConfig {
  id: string;
  title: string;
  subtitle: string;
  fileUrl: string;
  fileName: string;
  thumbnailUrl?: string | null;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  updatedAt?: string | null;
  fileSize?: string | null;
  pageCount?: number;
  available: boolean;
}

export interface ResumeSectionConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  unavailableHeading: string;
  unavailableDescription: string;
}

export type TimelineCategory =
  | "Education"
  | "Learning"
  | "Internship"
  | "Experience"
  | "Milestone";

export type TimelineStatus = "Completed" | "In Progress" | "Planned";

export interface TimelineEntry {
  id: string;
  label: string;
  title: string;
  organization?: string;
  subtitle?: string;
  description?: string;
  dateLabel?: string;
  startDate?: string;
  endDate?: string;
  category: TimelineCategory;
  status: TimelineStatus;
  technologies?: string[];
  markerAccent: "primary" | "secondary" | "muted";
  displayOrder: number;
}

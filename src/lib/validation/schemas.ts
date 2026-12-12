import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STORAGE_PATH_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9/_.-]*$/;

export const MAX_PROJECT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_RESUME_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_RESUME_MIME_TYPES = ["application/pdf"] as const;

export const ALLOWED_SKILL_ICON_KEYS = [
  "python",
  "cpp",
  "java",
  "html",
  "css",
  "git",
  "github",
  "code",
  "terminal",
  "database",
  "cpu",
  "layers",
] as const;

/**
 * Accepts strictly `http:` and `https:` URLs; rejects `javascript:`, `data:`,
 * `vbscript:`, `file:`, and malformed URLs.
 */
export const httpUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be 500 characters or fewer.")
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL must use http:// or https://.");

export const optionalHttpUrlSchema = httpUrlSchema.nullable().optional();

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(100, "Slug must be 100 characters or fewer.")
  .regex(
    SLUG_REGEX,
    "Slug must contain only lowercase letters, numbers, and single hyphens."
  );

export const safeStoragePathSchema = z
  .string()
  .trim()
  .min(3)
  .max(300)
  .refine(
    (value) => !value.includes("..") && STORAGE_PATH_REGEX.test(value),
    "Storage path contains invalid characters or path traversal."
  );

const ALLOWED_RICH_TEXT_NODES = new Set([
  "doc",
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "hardBreak",
  "horizontalRule",
  "image",
  "text",
]);

const ALLOWED_RICH_TEXT_MARKS = new Set([
  "bold",
  "italic",
  "code",
  "strike",
  "underline",
  "link",
]);

function isSafeRichTextNode(node: unknown, depth = 0): boolean {
  if (depth > 12 || !node || typeof node !== "object" || Array.isArray(node)) {
    return false;
  }

  const record = node as Record<string, unknown>;
  if (
    typeof record.type !== "string" ||
    !ALLOWED_RICH_TEXT_NODES.has(record.type)
  ) {
    return false;
  }

  if (record.type === "text" && record.text !== undefined) {
    if (typeof record.text !== "string") return false;
  }

  if (record.marks !== undefined) {
    if (!Array.isArray(record.marks)) return false;
    for (const mark of record.marks) {
      if (!mark || typeof mark !== "object" || Array.isArray(mark)) {
        return false;
      }
      const markRecord = mark as Record<string, unknown>;
      if (
        typeof markRecord.type !== "string" ||
        !ALLOWED_RICH_TEXT_MARKS.has(markRecord.type)
      ) {
        return false;
      }
      if (markRecord.type === "link") {
        const href = (markRecord.attrs as Record<string, unknown> | undefined)
          ?.href;
        if (typeof href !== "string" || !httpUrlSchema.safeParse(href).success) {
          return false;
        }
      }
    }
  }

  if (record.content !== undefined) {
    if (!Array.isArray(record.content)) return false;
    return record.content.every((child) => isSafeRichTextNode(child, depth + 1));
  }

  return true;
}

/**
 * Validates structured ProseMirror/TipTap JSON documents while blocking
 * arbitrary HTML nodes or unsafe link schemes.
 */
export const richTextDocumentSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (doc) => doc.type === "doc" && isSafeRichTextNode(doc, 0),
    "Rich text content must be a valid structured JSON document."
  );

export const profileSchema = z.object({
  display_name: z.string().trim().min(1).max(80),
  brand_initials: z.string().trim().min(1).max(6),
  greeting: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().min(1).max(160),
  short_intro: z.string().trim().min(1).max(600),
  about_heading: z.string().trim().min(1).max(120),
  about_bio: z.array(z.string().trim().min(1).max(1000)).min(1).max(8),
  personality_tags: z.array(z.string().trim().min(1).max(40)).max(8),
  availability_enabled: z.boolean(),
  availability_label: z.string().trim().min(1).max(160),
  academic_role: z.string().trim().min(1).max(120),
  university: z.string().trim().min(1).max(160),
  degree: z.string().trim().min(1).max(200),
  expected_graduation_year: z.number().int().min(2020).max(2100),
  location: z.string().trim().min(1).max(120),
  current_focus: z.array(z.string().trim().min(1).max(80)).max(12),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: slugSchema,
  category: z.enum(["programming", "web", "tools"]),
  category_label: z.string().trim().min(1).max(60),
  icon_key: z.enum(ALLOWED_SKILL_ICON_KEYS),
  accent: z.enum(["primary", "secondary"]).default("primary"),
  display_order: z.number().int().min(0).max(9999),
  is_visible: z.boolean().default(true),
});

export const publishingStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
]);

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(140),
  short_description: z.string().trim().min(1).max(400),
  category: z.enum([
    "AI / ML",
    "Web Development",
    "Data Science",
    "Computer Vision",
    "Other",
  ]),
  project_status: z
    .enum(["Completed", "In Development", "Experimental"])
    .default("In Development"),
  technologies: z.array(z.string().trim().min(1).max(50)).max(25),
  rich_content: richTextDocumentSchema.nullable().optional(),
  overview_content: richTextDocumentSchema.nullable().optional(),
  problem_statement_content: richTextDocumentSchema.nullable().optional(),
  approach_content: richTextDocumentSchema.nullable().optional(),
  implementation_content: richTextDocumentSchema.nullable().optional(),
  results_content: richTextDocumentSchema.nullable().optional(),
  challenges_content: richTextDocumentSchema.nullable().optional(),
  future_improvements_content: richTextDocumentSchema.nullable().optional(),
  github_url: optionalHttpUrlSchema,
  live_demo_url: optionalHttpUrlSchema,
  is_featured: z.boolean().default(false),
  display_order: z.number().int().min(0).max(9999),
  publishing_status: publishingStatusSchema.default("draft"),
});

export const projectImageSchema = z.object({
  project_id: z.string().uuid(),
  storage_bucket: z.literal("portfolio-media"),
  storage_path: safeStoragePathSchema,
  alt_text: z.string().trim().min(1).max(300),
  caption: z.string().trim().max(300).nullable().optional(),
  display_order: z.number().int().min(0).max(9999),
  image_role: z.enum(["cover", "screenshot", "inline"]),
  mime_type: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  file_size_bytes: z.number().int().min(1).max(MAX_PROJECT_IMAGE_BYTES),
  is_published: z.boolean().default(false),
});

export const resumeMetadataSchema = z.object({
  title: z.string().trim().min(1).max(120),
  storage_bucket: z.literal("portfolio-resumes"),
  storage_path: safeStoragePathSchema,
  original_filename: z.string().trim().min(1).max(160),
  file_size_bytes: z.number().int().min(1).max(MAX_RESUME_PDF_BYTES),
  mime_type: z.literal("application/pdf"),
  thumbnail_storage_bucket: z.literal("portfolio-resumes").nullable().optional(),
  thumbnail_storage_path: safeStoragePathSchema.nullable().optional(),
  version: z.number().int().min(1).max(9999),
  is_active: z.boolean(),
});

export const timelineEntrySchema = z
  .object({
    entry_key: slugSchema.nullable().optional(),
    label: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(140),
    organization: z.string().trim().max(160).nullable().optional(),
    institution: z.string().trim().max(160).nullable().optional(),
    subtitle: z.string().trim().max(200).nullable().optional(),
    description: z.string().trim().max(600).nullable().optional(),
    date_label: z.string().trim().max(80).nullable().optional(),
    start_date: z.string().date().nullable().optional(),
    end_date: z.string().date().nullable().optional(),
    milestone_type: z.enum([
      "Education",
      "Learning",
      "Internship",
      "Experience",
      "Milestone",
    ]),
    status: z.enum(["Completed", "In Progress", "Planned"]),
    technologies: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
    marker_accent: z.enum(["primary", "secondary", "muted"]).default("primary"),
    display_order: z.number().int().min(0).max(9999),
    is_visible: z.boolean().default(true),
  })
  .refine(
    (entry) => {
      if (entry.start_date && entry.end_date) {
        return entry.end_date >= entry.start_date;
      }
      return true;
    },
    {
      message: "end_date must be on or after start_date.",
      path: ["end_date"],
    }
  );

export const socialLinkSchema = z.object({
  platform: z.enum(["github", "linkedin", "x", "youtube", "website"]),
  label: z.string().trim().min(1).max(80),
  profile_url: httpUrlSchema,
  username: z.string().trim().max(80).nullable().optional(),
  is_visible: z.boolean().default(true),
  display_order: z.number().int().min(0).max(9999),
});

export const siteSettingsSchema = z.object({
  default_theme: z.enum(["dark", "light"]),
  show_focus_overview: z.boolean(),
  show_about: z.boolean(),
  show_skills: z.boolean(),
  show_projects: z.boolean(),
  show_resume: z.boolean(),
  show_profiles: z.boolean(),
  show_github_stats: z.boolean(),
  show_github_contributions: z.boolean(),
  show_github_languages: z.boolean(),
  show_github_repositories: z.boolean(),
  seo_title: z.string().trim().min(1).max(140),
  seo_description: z.string().trim().min(1).max(320),
  seo_keywords: z.array(z.string().trim().min(1).max(40)).max(20),
});

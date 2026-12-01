import { projectsData } from "@/config/projects";
import type { Project, ProjectCategory } from "@/types/portfolio";

const URL_SAFE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const CATEGORY_ORDER: ProjectCategory[] = [
  "AI / ML",
  "Web Development",
  "Data Science",
  "Computer Vision",
  "Other",
];

export interface ProjectValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates project configuration integrity (unique IDs, URL-safe unique slugs,
 * and required text fields). Designed to keep local config safe and easy to
 * replace with a database layer later.
 */
export function validateProjects(
  projects: readonly Project[]
): ProjectValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const project of projects) {
    if (!project.id.trim()) {
      errors.push("Project is missing a non-empty `id`.");
    } else if (seenIds.has(project.id)) {
      errors.push(`Duplicate project id detected: "${project.id}".`);
    } else {
      seenIds.add(project.id);
    }

    if (!project.slug.trim()) {
      errors.push(`Project "${project.id}" is missing a non-empty \`slug\`.`);
    } else if (!URL_SAFE_SLUG_PATTERN.test(project.slug)) {
      errors.push(
        `Project "${project.id}" has an invalid slug "${project.slug}". Use lowercase alphanumeric words separated by hyphens.`
      );
    } else if (seenSlugs.has(project.slug)) {
      errors.push(`Duplicate project slug detected: "${project.slug}".`);
    } else {
      seenSlugs.add(project.slug);
    }

    if (!project.title.trim()) {
      errors.push(`Project "${project.id}" is missing a title.`);
    }

    if (!project.shortDescription.trim()) {
      errors.push(`Project "${project.id}" is missing a shortDescription.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Deterministic project sorting:
 * 1. `displayOrder` ascending
 * 2. `featured` first
 * 3. `createdAt` descending
 * 4. `title` ascending
 */
export function sortProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    const dateCompare = b.createdAt.localeCompare(a.createdAt);
    if (dateCompare !== 0) {
      return dateCompare;
    }
    return a.title.localeCompare(b.title);
  });
}

function getValidatedSource(source: readonly Project[]): readonly Project[] {
  const validation = validateProjects(source);
  if (!validation.valid) {
    throw new Error(
      `Invalid project configuration:\n- ${validation.errors.join("\n- ")}`
    );
  }
  return source;
}

/**
 * Retrieves all published projects in deterministic display order.
 */
export function getPublishedProjects(
  source: readonly Project[] = projectsData
): Project[] {
  const validated = getValidatedSource(source);
  return sortProjects(validated.filter((project) => project.published));
}

/**
 * Retrieves the single primary featured project from published projects.
 * Returns `null` when no published project is marked `featured`.
 */
export function getFeaturedProject(
  source: readonly Project[] = projectsData
): Project | null {
  const published = getPublishedProjects(source);
  const featured = published.filter((project) => project.featured);
  return featured.length > 0 ? featured[0] : null;
}

/**
 * Retrieves a single published project by slug.
 * Returns `null` for unpublished or unknown slugs.
 */
export function getProjectBySlug(
  slug: string,
  source: readonly Project[] = projectsData
): Project | null {
  const published = getPublishedProjects(source);
  return published.find((project) => project.slug === slug) ?? null;
}

export type ProjectFilterCategory = "All" | ProjectCategory;

/**
 * Generates visible category filter options strictly from published projects.
 */
export function getAvailableProjectCategories(
  source: readonly Project[] = projectsData
): ProjectFilterCategory[] {
  const published = getPublishedProjects(source);
  if (published.length === 0) {
    return [];
  }

  const presentCategories = new Set(published.map((p) => p.category));
  const ordered = CATEGORY_ORDER.filter((category) =>
    presentCategories.has(category)
  );

  return ["All", ...ordered];
}

export interface ProjectQueryOptions {
  category?: ProjectFilterCategory;
  query?: string;
}

/**
 * Filters and searches a project list by category and case-insensitive text query
 * across title, shortDescription, technology names, and category.
 */
export function filterAndSearchProjects(
  projects: readonly Project[],
  options: ProjectQueryOptions = {}
): Project[] {
  const { category = "All", query = "" } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory =
      category === "All" || project.category === category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      project.title,
      project.shortDescription,
      project.category,
      ...project.technologies,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

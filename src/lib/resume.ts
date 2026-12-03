import { resumeConfig } from "@/config/resume";
import { timelineEntries } from "@/config/timeline";
import type { ResumeConfig, TimelineEntry } from "@/types/portfolio";

/**
 * Returns the centralized resume configuration.
 * Abstracts the data source so local files can later be swapped to
 * Supabase Storage and database metadata without rewriting UI components.
 */
export function getResumeConfig(
  override?: ResumeConfig
): ResumeConfig {
  return override ?? resumeConfig;
}

/**
 * Checks whether the configured resume is available for preview and download.
 */
export function isResumeAvailable(
  config: ResumeConfig = resumeConfig
): boolean {
  return Boolean(config.available && config.fileUrl.trim().length > 0);
}

/**
 * Returns timeline entries sorted deterministically by `displayOrder`.
 */
export function getTimelineEntries(
  source: readonly TimelineEntry[] = timelineEntries
): TimelineEntry[] {
  return [...source].sort((a, b) => a.displayOrder - b.displayOrder);
}

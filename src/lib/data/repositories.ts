import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import {
  errorResult,
  okResult,
  toSafeDatabaseError,
  type DataResult,
} from "@/lib/data/errors";

type SiteProfileRow = Database["public"]["Tables"]["site_profile"]["Row"];
type SkillRow = Database["public"]["Tables"]["skills"]["Row"];
type PublishedProjectRow =
  Database["public"]["Views"]["published_projects"]["Row"];
type ResumeRow = Database["public"]["Tables"]["resumes"]["Row"];
type TimelineRow = Database["public"]["Tables"]["timeline_entries"]["Row"];
type SocialLinkRow = Database["public"]["Tables"]["social_links"]["Row"];
type SiteSettingsRow = Database["public"]["Tables"]["site_settings"]["Row"];

function requirePublicClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createPublicSupabaseClient();
}

export async function fetchPublicProfileFromDb(): Promise<
  DataResult<SiteProfileRow>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("site_profile")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchPublicSkillsFromDb(): Promise<
  DataResult<SkillRow[]>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchPublishedProjectsFromDb(): Promise<
  DataResult<PublishedProjectRow[]>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("published_projects")
    .select("*")
    .order("display_order", { ascending: true });

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchPublishedProjectBySlugFromDb(
  slug: string
): Promise<DataResult<PublishedProjectRow>> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("published_projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchActiveResumeFromDb(): Promise<
  DataResult<ResumeRow>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchVisibleTimelineFromDb(): Promise<
  DataResult<TimelineRow[]>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("timeline_entries")
    .select("*")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchVisibleSocialLinksFromDb(): Promise<
  DataResult<SocialLinkRow[]>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

export async function fetchPublicSiteSettingsFromDb(): Promise<
  DataResult<SiteSettingsRow>
> {
  const supabase = requirePublicClient();
  if (!supabase) {
    return errorResult("NOT_CONFIGURED", "Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return toSafeDatabaseError(error);
  }
  return okResult(data);
}

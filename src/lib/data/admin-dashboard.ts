import { requireAuthorizedAdmin } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type ActivityLogRow =
  Database["public"]["Tables"]["admin_activity_logs"]["Row"];

export interface CountMetric {
  value: number | null;
  error: boolean;
}

export interface AdminDashboardOverviewData {
  admin: {
    userId: string;
    email: string | null;
    label: string;
  };
  databaseStatus: {
    connected: boolean;
    errorMessage: string | null;
  };
  metrics: {
    publishedProjects: CountMetric;
    draftProjects: CountMetric;
    skills: CountMetric;
    activeResumes: CountMetric;
    timelineEntries: CountMetric;
    socialLinks: CountMetric;
  };
  recentActivity: {
    items: ActivityLogRow[];
    error: boolean;
  };
}

function toCountMetric(result: {
  count: number | null;
  error: unknown;
}): CountMetric {
  if (result.error) {
    return { value: null, error: true };
  }
  return { value: result.count ?? 0, error: false };
}

/**
 * Fetches live Portfolio Studio overview metrics through the authorized
 * administrator SSR Supabase client (RLS enforced; never uses service-role or
 * development-only diagnostics).
 */
export async function getAdminDashboardOverview(): Promise<AdminDashboardOverviewData> {
  const admin = await requireAuthorizedAdmin();
  const supabase = await createServerSupabaseClient();

  try {
    const [
      publishedRes,
      draftRes,
      skillsRes,
      resumesRes,
      timelineRes,
      socialsRes,
      adminUserRes,
      activityRes,
    ] = await Promise.all([
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("publishing_status", "published"),
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("publishing_status", "draft"),
      supabase.from("skills").select("id", { count: "exact", head: true }),
      supabase
        .from("resumes")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("timeline_entries")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("social_links")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("admin_users")
        .select("label")
        .eq("user_id", admin.userId)
        .maybeSingle(),
      supabase
        .from("admin_activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    const coreErrors = [
      publishedRes.error,
      draftRes.error,
      skillsRes.error,
      resumesRes.error,
      timelineRes.error,
      socialsRes.error,
      adminUserRes.error,
    ].filter(Boolean);

    const anyQuerySucceeded = coreErrors.length < 7;

    return {
      admin: {
        userId: admin.userId,
        email: admin.email,
        label: adminUserRes.data?.label ?? "Primary Administrator",
      },
      databaseStatus: anyQuerySucceeded
        ? {
            connected: coreErrors.length === 0,
            errorMessage:
              coreErrors.length > 0
                ? "Some authorized queries could not be completed."
                : null,
          }
        : {
            connected: false,
            errorMessage: "Unable to query PostgreSQL via authorized session.",
          },
      metrics: {
        publishedProjects: toCountMetric(publishedRes),
        draftProjects: toCountMetric(draftRes),
        skills: toCountMetric(skillsRes),
        activeResumes: toCountMetric(resumesRes),
        timelineEntries: toCountMetric(timelineRes),
        socialLinks: toCountMetric(socialsRes),
      },
      recentActivity: {
        items: activityRes.error ? [] : (activityRes.data ?? []),
        error: Boolean(activityRes.error),
      },
    };
  } catch {
    return {
      admin: {
        userId: admin.userId,
        email: admin.email,
        label: "Primary Administrator",
      },
      databaseStatus: {
        connected: false,
        errorMessage: "Database connection could not be verified.",
      },
      metrics: {
        publishedProjects: { value: null, error: true },
        draftProjects: { value: null, error: true },
        skills: { value: null, error: true },
        activeResumes: { value: null, error: true },
        timelineEntries: { value: null, error: true },
        socialLinks: { value: null, error: true },
      },
      recentActivity: {
        items: [],
        error: true,
      },
    };
  }
}

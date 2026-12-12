import {
  getMissingSupabaseEnvVars,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";

export interface SupabaseHealthCheckResult {
  environment: string;
  configured: boolean;
  missingEnvVars: string[];
  clientInitialized: boolean;
  databaseConnected: boolean;
  requiredSchemaAvailable: boolean;
  checkedTables: Record<
    string,
    "available" | "missing" | "restricted" | "unreachable"
  >;
  message: string;
}

const PUBLIC_SCHEMA_TABLES = [
  "site_profile",
  "skills",
  "project_images",
  "resumes",
  "timeline_entries",
  "social_links",
  "site_settings",
] as const;

const PUBLIC_SCHEMA_VIEWS = ["published_projects"] as const;

/**
 * Development-only Supabase connection and schema verification helper.
 * Disabled in production to avoid exposing administrative diagnostics.
 */
export async function verifySupabaseConnection(): Promise<SupabaseHealthCheckResult> {
  if (typeof window !== "undefined") {
    throw new Error("Database connection verification must run on the server.");
  }

  if (process.env.NODE_ENV !== "development") {
    return {
      environment: process.env.NODE_ENV ?? "unknown",
      configured: isSupabaseConfigured(),
      missingEnvVars: [],
      clientInitialized: false,
      databaseConnected: false,
      requiredSchemaAvailable: false,
      checkedTables: {},
      message: "Database diagnostics are restricted to development mode.",
    };
  }

  const missingEnvVars = getMissingSupabaseEnvVars();
  if (!isSupabaseConfigured()) {
    return {
      environment: "development",
      configured: false,
      missingEnvVars,
      clientInitialized: false,
      databaseConnected: false,
      requiredSchemaAvailable: false,
      checkedTables: {},
      message: `Missing required Supabase configuration: ${missingEnvVars.join(", ")}.`,
    };
  }

  try {
    const supabase = createPublicSupabaseClient();
    const checkedTables: Record<
      string,
      "available" | "missing" | "restricted" | "unreachable"
    > = {};
    let anyConnected = false;
    let allAvailable = true;

    const recordProbe = (
      name: string,
      error: { code?: string; message?: string } | null,
      status: number
    ) => {
      if (!error) {
        checkedTables[name] = "available";
        anyConnected = true;
      } else if (error.code === "42501" || status === 401 || status === 403) {
        checkedTables[name] = "restricted";
        anyConnected = true;
      } else if (
        status === 404 ||
        error.code === "PGRST205" ||
        error.code === "42P01" ||
        error.message?.toLowerCase().includes("could not find the table")
      ) {
        checkedTables[name] = "missing";
        anyConnected = true;
        allAvailable = false;
      } else {
        checkedTables[name] = "unreachable";
        allAvailable = false;
      }
    };

    for (const table of PUBLIC_SCHEMA_TABLES) {
      const { error, status } = await supabase
        .from(table)
        .select("*")
        .limit(1);
      recordProbe(table, error, status);
    }

    for (const view of PUBLIC_SCHEMA_VIEWS) {
      const { error, status } = await supabase
        .from(view)
        .select("*")
        .limit(1);
      recordProbe(view, error, status);
    }

    return {
      environment: "development",
      configured: true,
      missingEnvVars: [],
      clientInitialized: true,
      databaseConnected: anyConnected,
      requiredSchemaAvailable: allAvailable,
      checkedTables,
      message: allAvailable
        ? "Supabase connection and public schema verified."
        : anyConnected
          ? "Connected to Supabase, but Phase 6A SQL migrations have not been applied yet."
          : "Could not reach Supabase to verify database connectivity.",
    };
  } catch {
    return {
      environment: "development",
      configured: true,
      missingEnvVars: [],
      clientInitialized: false,
      databaseConnected: false,
      requiredSchemaAvailable: false,
      checkedTables: {},
      message: "Supabase client initialization or network check failed.",
    };
  }
}

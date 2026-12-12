export interface SupabaseEnvConfig {
  url: string;
  publishableKey: string;
  keySource: "publishable" | "legacy-anon";
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Returns missing Supabase environment variable names without ever reading or
 * exposing secret values.
 */
export function getMissingSupabaseEnvVars(): string[] {
  const missing: string[] = [];
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawPublishable =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const rawLegacyAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !isValidHttpUrl(rawUrl)) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!rawPublishable && !rawLegacyAnon) {
    missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }

  return missing;
}

/**
 * Validates and returns public Supabase client configuration, or `null` when
 * Supabase has not been configured yet.
 *
 * Uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as the primary convention and
 * falls back to `NEXT_PUBLIC_SUPABASE_ANON_KEY` for legacy setups.
 */
export function getSupabaseConfig(): SupabaseEnvConfig | null {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawPublishable =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const rawLegacyAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!rawUrl || !isValidHttpUrl(rawUrl)) {
    return null;
  }

  if (rawPublishable) {
    return {
      url: rawUrl,
      publishableKey: rawPublishable,
      keySource: "publishable",
    };
  }

  if (rawLegacyAnon) {
    return {
      url: rawUrl,
      publishableKey: rawLegacyAnon,
      keySource: "legacy-anon",
    };
  }

  return null;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Throws a clear error listing missing variable names (never credential values).
 */
export function requireSupabaseConfig(): SupabaseEnvConfig {
  const config = getSupabaseConfig();
  if (!config) {
    const missing = getMissingSupabaseEnvVars();
    throw new Error(
      `Supabase configuration is missing or invalid: ${missing.join(", ")}.`
    );
  }
  return config;
}

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error("Server Supabase client must only be invoked on the server.");
  }
}

/**
 * Creates a request-scoped Supabase server client using Next.js 16 async
 * `cookies()`. Always instantiate per request—never share across requests.
 */
export async function createServerSupabaseClient(): Promise<
  SupabaseClient<Database>
> {
  assertServerOnly();
  const { url, publishableKey } = requireSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot mutate response cookies directly;
          // session refresh is handled in proxy/middleware in Phase 6B.
        }
      },
    },
  });
}

/**
 * Creates a cookie-less read-only Supabase client for unauthenticated public
 * data queries on the server.
 */
export function createPublicSupabaseClient(): SupabaseClient<Database> {
  assertServerOnly();
  const { url, publishableKey } = requireSupabaseConfig();

  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

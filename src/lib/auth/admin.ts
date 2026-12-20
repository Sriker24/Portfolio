import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/redirects";

export type AdminAuthErrorCode =
  | "not_configured"
  | "unauthenticated"
  | "forbidden"
  | "auth_error";

export interface AdminAuthStatus {
  authenticated: boolean;
  authorized: boolean;
  userId: string | null;
  email: string | null;
  errorCode?: AdminAuthErrorCode;
}

export class AdminAuthorizationError extends Error {
  readonly code: AdminAuthErrorCode;

  constructor(code: AdminAuthErrorCode, message: string) {
    super(message);
    this.name = "AdminAuthorizationError";
    this.code = code;
  }
}

/**
 * Verifies the active Supabase user via `auth.getUser()` (server-verified JWT)
 * and checks membership in `public.admin_users` via `public.is_admin()`.
 * Never trusts user-editable metadata or email matching alone.
 */
export async function getAdminAuthStatus(): Promise<AdminAuthStatus> {
  if (typeof window !== "undefined") {
    throw new Error("Admin authorization checks must run on the server.");
  }

  if (!isSupabaseConfigured()) {
    return {
      authenticated: false,
      authorized: false,
      userId: null,
      email: null,
      errorCode: "not_configured",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        authenticated: false,
        authorized: false,
        userId: null,
        email: null,
        errorCode: "unauthenticated",
      };
    }

    const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
    if (rpcError || isAdmin !== true) {
      return {
        authenticated: true,
        authorized: false,
        userId: user.id,
        email: user.email ?? null,
        errorCode: "forbidden",
      };
    }

    return {
      authenticated: true,
      authorized: true,
      userId: user.id,
      email: user.email ?? null,
    };
  } catch {
    return {
      authenticated: false,
      authorized: false,
      userId: null,
      email: null,
      errorCode: "auth_error",
    };
  }
}

/**
 * Guard helper for Phase 6B+ Server Actions and protected admin routes.
 */
export async function requireAuthorizedAdmin(): Promise<{
  userId: string;
  email: string | null;
}> {
  const status = await getAdminAuthStatus();

  if (status.errorCode === "not_configured") {
    throw new AdminAuthorizationError(
      "not_configured",
      "Supabase is not configured."
    );
  }
  if (!status.authenticated || !status.userId) {
    throw new AdminAuthorizationError(
      "unauthenticated",
      "Authentication required."
    );
  }
  if (!status.authorized) {
    throw new AdminAuthorizationError(
      "forbidden",
      "Administrator authorization required."
    );
  }

  return {
    userId: status.userId,
    email: status.email,
  };
}

/**
 * Server Component guard for protected `/admin/(protected)` layouts and pages.
 * Fails closed and redirects unauthorized callers to `/admin/login`.
 */
export async function requireAdminPageSession(): Promise<{
  userId: string;
  email: string | null;
}> {
  await connection();
  const status = await getAdminAuthStatus();

  if (status.errorCode === "not_configured") {
    redirect(`${ADMIN_LOGIN_PATH}?error=not_configured`);
  }
  if (!status.authenticated || !status.userId) {
    redirect(ADMIN_LOGIN_PATH);
  }
  if (!status.authorized) {
    redirect(`${ADMIN_LOGIN_PATH}?error=unauthorized`);
  }

  return {
    userId: status.userId,
    email: status.email,
  };
}

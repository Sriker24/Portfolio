import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";
import {
  ADMIN_BASE_PATH,
  ADMIN_CALLBACK_PATH,
  ADMIN_FORGOT_PASSWORD_PATH,
  ADMIN_LOGIN_PATH,
  ADMIN_RESET_PASSWORD_PATH,
  sanitizeAdminRedirectPath,
} from "@/lib/auth/redirects";

const PUBLIC_AUTH_PATHS = new Set([
  ADMIN_LOGIN_PATH,
  ADMIN_FORGOT_PASSWORD_PATH,
  ADMIN_RESET_PASSWORD_PATH,
]);

function applyPrivateSecurityHeaders(response: NextResponse) {
  response.headers.set(
    "Cache-Control",
    "private, no-store, no-cache, must-revalidate"
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
}

function redirectWithSessionCookies(
  target: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(target);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  applyPrivateSecurityHeaders(redirectResponse);
  return redirectResponse;
}

/**
 * Next.js 16 Proxy guarding `/admin/:path*`:
 * - Refreshes Supabase SSR session cookies via `getUser()`.
 * - Prevents unauthenticated users and authenticated non-administrators from
 *   entering protected Portfolio Studio routes.
 * - Avoids caching private administrator responses.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!pathname.startsWith(ADMIN_BASE_PATH)) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  applyPrivateSecurityHeaders(response);

  // Let the PKCE / OTP callback and signout handlers manage their own cookies/redirects
  if (
    pathname === ADMIN_CALLBACK_PATH ||
    pathname.startsWith(`${ADMIN_CALLBACK_PATH}/`) ||
    pathname === "/admin/auth/signout"
  ) {
    return response;
  }

  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) {
    if (PUBLIC_AUTH_PATHS.has(pathname)) {
      return response;
    }
    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
    loginUrl.searchParams.set("error", "not_configured");
    return redirectWithSessionCookies(loginUrl, response);
  }

  const supabase = createServerClient<Database>(
    supabaseConfig.url,
    supabaseConfig.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          applyPrivateSecurityHeaders(response);
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublicAuthRoute = PUBLIC_AUTH_PATHS.has(pathname);

  if (!user) {
    if (isPublicAuthRoute) {
      return response;
    }
    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
    const requested = sanitizeAdminRedirectPath(`${pathname}${search}`, "");
    if (requested) {
      loginUrl.searchParams.set("next", requested);
    }
    return redirectWithSessionCookies(loginUrl, response);
  }

  // Verify UUID allowlist membership via `public.is_admin()` (never metadata or email)
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) {
    await supabase.auth.signOut().catch(() => {});

    // Avoid redirect loops if already displaying unauthorized state on /admin/login
    if (
      pathname === ADMIN_LOGIN_PATH &&
      request.nextUrl.searchParams.get("error") === "unauthorized"
    ) {
      return response;
    }

    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
    loginUrl.searchParams.set("error", "unauthorized");
    return redirectWithSessionCookies(loginUrl, response);
  }

  // Already-authorized administrator visiting `/admin/login` moves directly to `/admin`
  if (pathname === ADMIN_LOGIN_PATH) {
    const nextPath = sanitizeAdminRedirectPath(
      request.nextUrl.searchParams.get("next"),
      ADMIN_BASE_PATH
    );
    return redirectWithSessionCookies(new URL(nextPath, request.url), response);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};

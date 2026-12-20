import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";
import {
  ADMIN_BASE_PATH,
  ADMIN_LOGIN_PATH,
  sanitizeAdminRedirectPath,
} from "@/lib/auth/redirects";

type BufferedCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

function buildRedirectResponse(
  url: URL,
  bufferedCookies: BufferedCookie[]
): NextResponse {
  const response = NextResponse.redirect(url);
  response.headers.set(
    "Cache-Control",
    "private, no-store, no-cache, must-revalidate"
  );
  response.headers.set("X-Robots-Tag", "noindex, nofollow");

  bufferedCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const oauthError = requestUrl.searchParams.get("error");
  const safeNext = sanitizeAdminRedirectPath(
    requestUrl.searchParams.get("next"),
    ADMIN_BASE_PATH
  );

  const supabaseConfig = getSupabaseConfig();
  if (!supabaseConfig) {
    const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
    loginUrl.searchParams.set("error", "not_configured");
    return buildRedirectResponse(loginUrl, []);
  }

  if (oauthError) {
    const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
    loginUrl.searchParams.set("error", "oauth_error");
    return buildRedirectResponse(loginUrl, []);
  }

  const bufferedCookies: BufferedCookie[] = [];
  const supabase = createServerClient<Database>(
    supabaseConfig.url,
    supabaseConfig.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            bufferedCookies.push({ name, value, options });
          });
        },
      },
    }
  );

  if (code) {
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) {
      const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
      loginUrl.searchParams.set("error", "oauth_error");
      return buildRedirectResponse(loginUrl, bufferedCookies);
    }
  } else if (tokenHash && type) {
    const { error: otpError } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (otpError) {
      const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
      loginUrl.searchParams.set("error", "session_expired");
      return buildRedirectResponse(loginUrl, bufferedCookies);
    }
  } else {
    const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
    loginUrl.searchParams.set("error", "oauth_error");
    return buildRedirectResponse(loginUrl, bufferedCookies);
  }

  // Server-side user verification + strict administrator allowlist verification
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut().catch(() => {});
    const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
    loginUrl.searchParams.set("error", "session_expired");
    return buildRedirectResponse(loginUrl, bufferedCookies);
  }

  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) {
    await supabase.auth.signOut().catch(() => {});
    const loginUrl = new URL(ADMIN_LOGIN_PATH, requestUrl.origin);
    loginUrl.searchParams.set("error", "unauthorized");
    return buildRedirectResponse(loginUrl, bufferedCookies);
  }

  return buildRedirectResponse(
    new URL(safeNext, requestUrl.origin),
    bufferedCookies
  );
}

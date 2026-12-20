export const ADMIN_BASE_PATH = "/admin";
export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_FORGOT_PASSWORD_PATH = "/admin/forgot-password";
export const ADMIN_RESET_PASSWORD_PATH = "/admin/reset-password";
export const ADMIN_CALLBACK_PATH = "/admin/auth/callback";

const BLOCKED_POST_LOGIN_PREFIXES = [
  ADMIN_LOGIN_PATH,
  ADMIN_FORGOT_PASSWORD_PATH,
  ADMIN_CALLBACK_PATH,
];

/**
 * Restricts post-authentication redirects strictly to internal `/admin` paths.
 * Rejects protocol-relative URLs (`//`), full origins (`https://...`), backslashes,
 * control characters, and login/callback paths that could trigger loops.
 */
export function sanitizeAdminRedirectPath(
  rawNext: string | null | undefined,
  fallback = ADMIN_BASE_PATH
): string {
  if (!rawNext || typeof rawNext !== "string") {
    return fallback;
  }

  const trimmed = rawNext.trim();
  if (!trimmed || /[\r\n\t\\]/.test(trimmed)) {
    return fallback;
  }

  if (trimmed.startsWith("//") || trimmed.includes("://")) {
    return fallback;
  }

  if (
    trimmed !== ADMIN_BASE_PATH &&
    !trimmed.startsWith(`${ADMIN_BASE_PATH}/`) &&
    !trimmed.startsWith(`${ADMIN_BASE_PATH}?`)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "https://portfolio-studio.local");
    if (parsed.origin !== "https://portfolio-studio.local") {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}`;
    if (
      normalized !== ADMIN_BASE_PATH &&
      !normalized.startsWith(`${ADMIN_BASE_PATH}/`) &&
      !normalized.startsWith(`${ADMIN_BASE_PATH}?`)
    ) {
      return fallback;
    }

    if (
      BLOCKED_POST_LOGIN_PREFIXES.some(
        (prefix) =>
          parsed.pathname === prefix || parsed.pathname.startsWith(`${prefix}/`)
      )
    ) {
      return fallback;
    }

    return normalized;
  } catch {
    return fallback;
  }
}

export type AuthErrorContext = "login" | "oauth" | "recovery" | "reset";

/**
 * Returns sanitized, user-safe authentication error messages without exposing
 * internal Supabase SQL details, tokens, or account-enumeration signals.
 */
export function sanitizeAuthError(
  error: unknown,
  context: AuthErrorContext
): string {
  const rawMessage =
    typeof error === "string"
      ? error
      : error &&
          typeof error === "object" &&
          "message" in error &&
          typeof (error as { message?: unknown }).message === "string"
        ? (error as { message: string }).message
        : "";
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("429")
  ) {
    return "Too many authentication attempts. Please wait a moment and try again.";
  }

  if (
    lower.includes("provider is not enabled") ||
    lower.includes("unsupported provider")
  ) {
    return "Google sign-in is not yet enabled in the Supabase Auth provider settings.";
  }

  if (context === "login") {
    if (
      lower.includes("invalid login credentials") ||
      lower.includes("email not confirmed")
    ) {
      return "Invalid email or password, or account not authorized.";
    }
    if (lower.includes("signup") && lower.includes("disabled")) {
      return "Public sign-up is disabled. Sign in with the authorized administrator account.";
    }
    return "Unable to sign in right now. Verify your credentials and try again.";
  }

  if (context === "oauth") {
    if (lower.includes("access_denied") || lower.includes("cancelled")) {
      return "Google sign-in was cancelled before completion.";
    }
    return "Google authentication could not be completed. Verify OAuth configuration and administrator authorization.";
  }

  if (context === "recovery") {
    return "Unable to process password recovery right now. Please try again later.";
  }

  if (
    lower.includes("session missing") ||
    lower.includes("expired") ||
    lower.includes("invalid")
  ) {
    return "Your recovery session has expired or is invalid. Request a new password reset link.";
  }

  if (lower.includes("same password") || lower.includes("different from")) {
    return "Please choose a new password that differs from your current password.";
  }

  return "Unable to update your password right now. Request a fresh recovery link and try again.";
}

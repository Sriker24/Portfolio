"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAdminAuthStatus } from "@/lib/auth/admin";
import {
  ADMIN_BASE_PATH,
  ADMIN_CALLBACK_PATH,
  ADMIN_LOGIN_PATH,
  ADMIN_RESET_PASSWORD_PATH,
  sanitizeAdminRedirectPath,
  sanitizeAuthError,
} from "@/lib/auth/redirects";
import {
  forgotPasswordFormSchema,
  loginFormSchema,
  resetPasswordFormSchema,
} from "@/lib/auth/validation";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string>;
}

const GENERIC_RECOVERY_MESSAGE =
  "If an authorized administrator account matches that email address, a password recovery link has been sent.";

async function resolveSafeAppOrigin(): Promise<string> {
  const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envSiteUrl) {
    try {
      const parsed = new URL(envSiteUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed env override and fall back to verified request host
    }
  }

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host || /[\s\\/@]/.test(host)) {
    return "http://localhost:3000";
  }

  const isLocalHost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");
  const forwardedProto = headerList.get("x-forwarded-proto");
  const protocol =
    forwardedProto === "http" && isLocalHost ? "http" : isLocalHost ? "http" : "https";

  return `${protocol}://${host}`;
}

export async function signInWithPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: typeof formData.get("next") === "string" ? formData.get("next") : undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Authentication backend is not configured.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (signInError) {
    return {
      status: "error",
      message: sanitizeAuthError(signInError, "login"),
    };
  }

  // Server-side JWT verification + strict UUID allowlist check (fail closed)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut().catch(() => {});
    return {
      status: "error",
      message: "Session verification failed. Please try signing in again.",
    };
  }

  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) {
    await supabase.auth.signOut().catch(() => {});
    return {
      status: "error",
      message:
        "Access denied. This workspace is restricted to the authorized administrator.",
    };
  }

  const targetPath = sanitizeAdminRedirectPath(
    parsed.data.next,
    ADMIN_BASE_PATH
  );
  redirect(targetPath);
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = forgotPasswordFormSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      fieldErrors: {
        email: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      },
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Authentication backend is not configured.",
    };
  }

  try {
    const origin = await resolveSafeAppOrigin();
    const redirectTo = `${origin}${ADMIN_CALLBACK_PATH}?next=${encodeURIComponent(
      ADMIN_RESET_PASSWORD_PATH
    )}`;

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      { redirectTo }
    );

    // Rate limiting is safe to surface; all unknown-account / email delivery nuances
    // collapse to a generic message to avoid user enumeration.
    if (error && error.status === 429) {
      return {
        status: "error",
        message: sanitizeAuthError(error, "recovery"),
      };
    }

    return {
      status: "success",
      message: GENERIC_RECOVERY_MESSAGE,
    };
  } catch (err) {
    return {
      status: "error",
      message: sanitizeAuthError(err, "recovery"),
    };
  }
}

export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resetPasswordFormSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      message: "Please fix the password validation errors below.",
      fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "Authentication backend is not configured.",
    };
  }

  // Enforce verified recovery session AND administrator allowlist before password mutation
  const authStatus = await getAdminAuthStatus();
  if (!authStatus.authenticated) {
    return {
      status: "error",
      message:
        "Your recovery session has expired or is missing. Request a new password reset link.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!authStatus.authorized) {
    await supabase.auth.signOut().catch(() => {});
    return {
      status: "error",
      message: "Access denied. Only the authorized administrator may reset credentials here.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (updateError) {
    return {
      status: "error",
      message: sanitizeAuthError(updateError, "reset"),
    };
  }

  // Terminate recovery session so the administrator reauthenticates with new credentials
  await supabase.auth.signOut().catch(() => {});
  redirect(`${ADMIN_LOGIN_PATH}?message=password_updated`);
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut().catch(() => {});
  }
  redirect(`${ADMIN_LOGIN_PATH}?message=signed_out`);
}

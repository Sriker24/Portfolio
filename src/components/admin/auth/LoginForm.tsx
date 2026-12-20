"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  ADMIN_CALLBACK_PATH,
  ADMIN_FORGOT_PASSWORD_PATH,
  sanitizeAdminRedirectPath,
  sanitizeAuthError,
} from "@/lib/auth/redirects";
import { signInWithPasswordAction, type AuthActionState } from "@/lib/auth/actions";
import { loginFormSchema } from "@/lib/auth/validation";
import { Button } from "@/components/ui/Button";

interface LoginFormProps {
  supabaseConfigured: boolean;
  nextPath: string;
  initialBanner?: {
    tone: "error" | "success" | "info";
    text: string;
  } | null;
}

const initialState: AuthActionState = { status: "idle" };

function GoogleBrandIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.56-5.15 3.56-8.66Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}

export function LoginForm({
  supabaseConfigured,
  nextPath,
  initialBanner,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    signInWithPasswordAction,
    initialState
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isOAuthPending, setIsOAuthPending] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const safeNext = sanitizeAdminRedirectPath(nextPath, "/admin");
  const mergedFieldErrors = {
    ...state.fieldErrors,
    ...clientErrors,
  };

  const handleGoogleSignIn = async () => {
    setOauthError(null);
    if (!supabaseConfigured) {
      setOauthError("Authentication backend is not configured.");
      return;
    }

    setIsOAuthPending(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const redirectTo = `${window.location.origin}${ADMIN_CALLBACK_PATH}?next=${encodeURIComponent(safeNext)}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setOauthError(sanitizeAuthError(error, "oauth"));
        setIsOAuthPending(false);
      }
    } catch (err) {
      setOauthError(sanitizeAuthError(err, "oauth"));
      setIsOAuthPending(false);
    }
  };

  const handleClientValidate: React.FormEventHandler<HTMLFormElement> = (e) => {
    setOauthError(null);
    const form = new FormData(e.currentTarget);
    const parsed = loginFormSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
      next: form.get("next"),
    });

    if (!parsed.success) {
      e.preventDefault();
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setClientErrors(nextErrors);
      return;
    }

    setClientErrors({});
  };

  const activeError =
    oauthError ??
    (state.status === "error" ? state.message : null) ??
    (initialBanner?.tone === "error" ? initialBanner.text : null);

  const activeNotice =
    !activeError && initialBanner && initialBanner.tone !== "error"
      ? initialBanner
      : null;

  const isBusy = isPending || isOAuthPending;

  return (
    <div className="space-y-5">
      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {activeNotice && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-3.5 py-3 text-sm text-[var(--text-primary)]"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
            aria-hidden="true"
          />
          <span>{activeNotice.text}</span>
        </div>
      )}

      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={handleGoogleSignIn}
        disabled={isBusy || !supabaseConfigured}
        className="w-full"
      >
        {isOAuthPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Redirecting to Google…</span>
          </>
        ) : (
          <>
            <GoogleBrandIcon />
            <span>Continue with Google</span>
          </>
        )}
      </Button>

      <div className="relative flex items-center py-1" aria-hidden="true">
        <div className="w-full border-t border-[var(--border-subtle)]" />
        <span className="shrink-0 bg-[var(--bg-elevated)] px-3 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          or email
        </span>
        <div className="w-full border-t border-[var(--border-subtle)]" />
      </div>

      <form
        action={formAction}
        onSubmit={handleClientValidate}
        noValidate
        className="space-y-4"
      >
        <input type="hidden" name="next" value={safeNext} />

        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isBusy || !supabaseConfigured}
              aria-invalid={Boolean(mergedFieldErrors.email)}
              aria-describedby={
                mergedFieldErrors.email ? "admin-email-error" : undefined
              }
              placeholder="you@example.com"
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {mergedFieldErrors.email && (
            <p
              id="admin-email-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {mergedFieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Password
            </label>
            <Link
              href={ADMIN_FORGOT_PASSWORD_PATH}
              className="text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={isBusy || !supabaseConfigured}
              aria-invalid={Boolean(mergedFieldErrors.password)}
              aria-describedby={
                mergedFieldErrors.password ? "admin-password-error" : undefined
              }
              placeholder="Enter your password"
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] py-2.5 pr-11 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {mergedFieldErrors.password && (
            <p
              id="admin-password-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {mergedFieldErrors.password}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isBusy || !supabaseConfigured}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verifying access…</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </Button>
      </form>
    </div>
  );
}

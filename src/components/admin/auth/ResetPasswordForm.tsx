"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { ADMIN_FORGOT_PASSWORD_PATH, ADMIN_LOGIN_PATH } from "@/lib/auth/redirects";
import {
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { resetPasswordFormSchema } from "@/lib/auth/validation";
import { Button } from "@/components/ui/Button";

interface ResetPasswordFormProps {
  hasValidRecoverySession: boolean;
  isAuthorizedAdmin: boolean;
}

const initialState: AuthActionState = { status: "idle" };

export function ResetPasswordForm({
  hasValidRecoverySession,
  isAuthorizedAdmin,
}: ResetPasswordFormProps) {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    initialState
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  if (!hasValidRecoverySession || !isAuthorizedAdmin) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {!hasValidRecoverySession
              ? "This password recovery session is missing or has expired. Request a fresh recovery email to continue."
              : "This session is not authorized for administrator password recovery."}
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={ADMIN_FORGOT_PASSWORD_PATH}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[var(--accent-primary-solid)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            Request reset link
          </Link>
          <Link
            href={ADMIN_LOGIN_PATH}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  const strengthChecks = [
    { label: "At least 10 characters", met: password.length >= 10 },
    { label: "Uppercase & lowercase letters", met: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { label: "At least one number", met: /[0-9]/.test(password) },
    { label: "Passwords match", met: Boolean(password) && password === confirmPassword },
  ];

  const mergedFieldErrors = {
    ...state.fieldErrors,
    ...clientErrors,
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    const parsed = resetPasswordFormSchema.safeParse({
      password,
      confirmPassword,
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

  return (
    <div className="space-y-5">
      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            New password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="new-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              disabled={isPending}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(mergedFieldErrors.password)}
              aria-describedby={
                mergedFieldErrors.password ? "new-password-error" : undefined
              }
              placeholder="Minimum 10 characters"
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] py-2.5 pr-11 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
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
              id="new-password-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {mergedFieldErrors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Confirm new password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              disabled={isPending}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              aria-invalid={Boolean(mergedFieldErrors.confirmPassword)}
              aria-describedby={
                mergedFieldErrors.confirmPassword
                  ? "confirm-password-error"
                  : undefined
              }
              placeholder="Re-enter your new password"
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {mergedFieldErrors.confirmPassword && (
            <p
              id="confirm-password-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {mergedFieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <ul
          aria-label="Password strength requirements"
          className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3"
        >
          {strengthChecks.map((check) => (
            <li
              key={check.label}
              className="flex items-center gap-2 text-xs text-[var(--text-secondary)]"
            >
              <Check
                className={`h-3.5 w-3.5 shrink-0 ${
                  check.met
                    ? "text-[var(--accent-secondary)]"
                    : "text-[var(--text-muted)] opacity-45"
                }`}
                aria-hidden="true"
              />
              <span className={check.met ? "text-[var(--text-primary)]" : ""}>
                {check.label}
              </span>
            </li>
          ))}
        </ul>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Updating password…</span>
            </>
          ) : (
            <span>Update password</span>
          )}
        </Button>
      </form>
    </div>
  );
}

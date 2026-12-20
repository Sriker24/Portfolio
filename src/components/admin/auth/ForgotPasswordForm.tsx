"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/redirects";
import {
  requestPasswordResetAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { forgotPasswordFormSchema } from "@/lib/auth/validation";
import { Button } from "@/components/ui/Button";

interface ForgotPasswordFormProps {
  supabaseConfigured: boolean;
}

const initialState: AuthActionState = { status: "idle" };

export function ForgotPasswordForm({
  supabaseConfigured,
}: ForgotPasswordFormProps) {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
    initialState
  );
  const [clientError, setClientError] = useState<string | null>(null);

  const emailError = clientError ?? state.fieldErrors?.email ?? null;

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    const form = new FormData(e.currentTarget);
    const parsed = forgotPasswordFormSchema.safeParse({
      email: form.get("email"),
    });
    if (!parsed.success) {
      e.preventDefault();
      setClientError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setClientError(null);
  };

  return (
    <div className="space-y-5">
      {state.status === "success" && state.message && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-3.5 py-3 text-sm text-[var(--text-primary)]"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
            aria-hidden="true"
          />
          <span>{state.message}</span>
        </div>
      )}

      {state.status === "error" && state.message && !emailError && (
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
            htmlFor="recovery-email"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Administrator email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isPending || !supabaseConfigured}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "recovery-email-error" : undefined}
              placeholder="you@example.com"
              className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {emailError && (
            <p
              id="recovery-email-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {emailError}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isPending || !supabaseConfigured}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sending reset link…</span>
            </>
          ) : (
            <span>Send reset link</span>
          )}
        </Button>
      </form>

      <div className="flex justify-center pt-1">
        <Link
          href={ADMIN_LOGIN_PATH}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Shield } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface AdminAuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AdminAuthShell({
  title,
  subtitle,
  children,
}: AdminAuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Subtle coordinate matrix and restrained purple/cyan ambient accents */}
      <div
        aria-hidden="true"
        className="bg-architectural-dots pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full bg-[var(--accent-primary-soft)] opacity-55 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-64 w-80 rounded-full bg-[var(--accent-secondary-soft)] opacity-45 blur-3xl" />
      </div>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors duration-200 hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to portfolio</span>
        </Link>

        <ThemeToggle />
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6"
      >
        <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="mb-6 flex flex-col items-start gap-3">
            <div className="flex w-full items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] font-heading text-sm font-bold text-[var(--accent-primary)]">
                  PS
                </span>
                <div>
                  <p className="font-heading text-base font-semibold tracking-tight text-[var(--text-primary)]">
                    Portfolio Studio
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-secondary-text)]">
                    Private Workspace
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                <Shield
                  className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span>Admin</span>
              </span>
            </div>

            <div className="mt-2">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {subtitle}
              </p>
            </div>
          </div>

          {children}

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
            <p className="text-center text-xs text-[var(--text-muted)]">
              Authorized administrator only. Public registration is disabled.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

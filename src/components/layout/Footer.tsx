"use client";

import { ArrowUp } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio";
import { SocialLinks } from "@/components/ui/SocialLinks";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
              {portfolioConfig.brand.initials}
            </span>
            <span className="font-heading text-sm font-semibold text-[var(--text-primary)]">
              {portfolioConfig.brand.name}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            &copy; {CURRENT_YEAR} {portfolioConfig.footer.copyrightHolder}.{" "}
            {portfolioConfig.footer.note}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SocialLinks
            links={portfolioConfig.socialLinks}
            mode="hide-unavailable"
          />

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

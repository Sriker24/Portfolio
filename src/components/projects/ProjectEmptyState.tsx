"use client";

import { FolderCode } from "lucide-react";
import { projectsSectionConfig } from "@/config/projects";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";

export function ProjectEmptyState() {
  const { emptyState } = projectsSectionConfig;

  return (
    <Reveal delay={0.08}>
      <Card className="p-8 sm:p-12">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            <FolderCode className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]"
            />
            <span>{emptyState.label}</span>
          </div>

          <h3 className="font-heading text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[1.75rem]">
            {emptyState.heading}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {emptyState.description}
          </p>

          <p className="mt-7 border-t border-[var(--border-subtle)] pt-5 font-mono text-xs tracking-wide text-[var(--text-muted)]">
            {emptyState.footerCaption}
          </p>
        </div>
      </Card>
    </Reveal>
  );
}

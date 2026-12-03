"use client";

import { FileText } from "lucide-react";
import { resumeSectionConfig } from "@/config/resume";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";

export function ResumeEmptyState() {
  return (
    <Reveal delay={0.05} className="flex h-full">
      <Card className="flex w-full flex-col items-center justify-center p-8 text-center sm:p-10">
        <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
          <FileText className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="mb-3 font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
          RESUME // UNAVAILABLE
        </p>

        <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          {resumeSectionConfig.unavailableHeading}
        </h3>

        <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
          {resumeSectionConfig.unavailableDescription}
        </p>
      </Card>
    </Reveal>
  );
}

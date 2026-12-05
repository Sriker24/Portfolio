import { Code2 } from "lucide-react";
import type { LanguageDistributionData } from "@/lib/github/types";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";

interface LanguageDistributionProps {
  languages: LanguageDistributionData | null;
}

export function LanguageDistribution({ languages }: LanguageDistributionProps) {
  if (!languages || languages.slices.length === 0) {
    return (
      <Reveal delay={0.1}>
        <Card className="p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                Language distribution
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Repository language distribution is currently unavailable.
              </p>
            </div>
          </div>
        </Card>
      </Reveal>
    );
  }

  const barSummary = languages.slices
    .map((slice) => `${slice.name}: ${slice.percentage}%`)
    .join(", ");

  return (
    <Reveal delay={0.1}>
      <Card className="p-6 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Language distribution
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
              Repository language distribution by code bytes (
              {languages.reposAnalyzed}
              {languages.isPartial ? ` of ${languages.reposTotal}` : ""}{" "}
              {languages.reposAnalyzed === 1 ? "repository" : "repositories"})
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            CODEBASE
          </span>
        </div>

        {/* Stacked Horizontal Bar */}
        <div
          role="img"
          aria-label={`Repository language distribution: ${barSummary}`}
          className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
        >
          {languages.slices.map((slice) => (
            <div
              key={slice.name}
              title={`${slice.name}: ${slice.percentage}%`}
              style={{
                width: `${Math.max(slice.percentage, 1.5)}%`,
                backgroundColor: slice.color,
              }}
              className="h-full border-r border-[var(--bg-elevated)] last:border-r-0"
            />
          ))}
        </div>

        {/* Legend */}
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
          {languages.slices.map((slice) => (
            <li key={slice.name} className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                style={{ backgroundColor: slice.color }}
                className="h-2.5 w-2.5 shrink-0 rounded-full"
              />
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {slice.name}
              </span>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {slice.percentage}%
              </span>
            </li>
          ))}
        </ul>

        {languages.isPartial && (
          <p className="mt-4 font-mono text-[11px] text-[var(--text-muted)]">
            Partial aggregation: calculated across {languages.reposAnalyzed} of{" "}
            {languages.reposTotal} public non-fork repositories.
          </p>
        )}
      </Card>
    </Reveal>
  );
}

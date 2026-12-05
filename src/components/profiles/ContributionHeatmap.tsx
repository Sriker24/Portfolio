"use client";

import { useState } from "react";
import { CalendarDays, ExternalLink } from "lucide-react";
import type {
  ContributionCalendarData,
  ContributionDay,
  ContributionLevel,
} from "@/lib/github/types";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface ContributionHeatmapProps {
  contributions: ContributionCalendarData | null;
  profileUrl: string;
}

const LEVEL_CLASS: Record<ContributionLevel, string> = {
  0: "bg-[var(--heatmap-0)]",
  1: "bg-[var(--heatmap-1)]",
  2: "bg-[var(--heatmap-2)]",
  3: "bg-[var(--heatmap-3)]",
  4: "bg-[var(--heatmap-4)]",
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatContributionDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return dateFormatter.format(parsed);
}

export function ContributionHeatmap({
  contributions,
  profileUrl,
}: ContributionHeatmapProps) {
  const [activeDay, setActiveDay] = useState<ContributionDay | null>(null);

  if (!contributions) {
    return (
      <Reveal delay={0.08}>
        <Card className="p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  Contribution activity
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Contribution activity is temporarily unavailable.
                </p>
              </div>
            </div>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <span>Visit GitHub Profile</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Card>
      </Reveal>
    );
  }

  const monthByWeek = new Map(
    contributions.months.map((m) => [m.weekIndex, m.label])
  );

  return (
    <Reveal delay={0.08}>
      <Card className="p-6 sm:p-7">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Contribution activity
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
              {contributions.totalContributions.toLocaleString("en-US")}{" "}
              {contributions.totalContributions === 1
                ? "contribution"
                : "contributions"}{" "}
              in the past year
            </p>
          </div>

          <div
            aria-live="polite"
            className="min-h-6 font-mono text-xs text-[var(--accent-secondary-text)]"
          >
            {activeDay ? (
              <span>
                {activeDay.count}{" "}
                {activeDay.count === 1 ? "contribution" : "contributions"} on{" "}
                {formatContributionDate(activeDay.date)}
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">
                Hover or focus a day to inspect
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Calendar Grid */}
        <div className="overflow-x-auto pb-2">
          <div className="inline-flex min-w-full flex-col gap-1.5">
            {/* Month Labels Row */}
            <div className="flex items-center pl-9">
              <div className="flex gap-[3px]">
                {contributions.weeks.map((_, weekIndex) => {
                  const label = monthByWeek.get(weekIndex);
                  return (
                    <div
                      key={weekIndex}
                      className="w-[13px] shrink-0 overflow-visible font-mono text-[10px] text-[var(--text-muted)]"
                    >
                      {label ? <span>{label}</span> : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weekday Labels + Cells */}
            <div className="flex items-start gap-2">
              <div
                aria-hidden="true"
                className="grid w-7 shrink-0 grid-rows-7 gap-[3px] font-mono text-[10px] leading-[13px] text-[var(--text-muted)]"
              >
                <span />
                <span>Mon</span>
                <span />
                <span>Wed</span>
                <span />
                <span>Fri</span>
                <span />
              </div>

              <div
                role="grid"
                aria-label="GitHub contribution calendar"
                className="flex gap-[3px]"
              >
                {contributions.weeks.map((week, weekIndex) => (
                  <div
                    key={weekIndex}
                    role="row"
                    className="grid grid-rows-7 gap-[3px]"
                  >
                    {week.map((day) => {
                      const label = `${day.count} ${
                        day.count === 1 ? "contribution" : "contributions"
                      } on ${formatContributionDate(day.date)}`;

                      return (
                        <button
                          key={day.date}
                          type="button"
                          role="gridcell"
                          title={label}
                          aria-label={label}
                          onMouseEnter={() => setActiveDay(day)}
                          onFocus={() => setActiveDay(day)}
                          onClick={() => setActiveDay(day)}
                          onMouseLeave={() => setActiveDay(null)}
                          className={cn(
                            "h-[13px] w-[13px] cursor-pointer rounded-[3px] border border-transparent transition-transform duration-150 hover:scale-125 hover:border-[var(--text-primary)]/40 focus-visible:scale-125",
                            LEVEL_CLASS[day.level]
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <span>View activity on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div
            aria-label="Contribution intensity legend"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]"
          >
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={cn("h-3 w-3 rounded-[3px]", LEVEL_CLASS[level])}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </Card>
    </Reveal>
  );
}

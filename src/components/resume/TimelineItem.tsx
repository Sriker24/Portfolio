"use client";

import type { TimelineEntry } from "@/types/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

interface TimelineItemProps {
  entry: TimelineEntry;
  index: number;
  isLast: boolean;
}

const statusClasses: Record<TimelineEntry["status"], string> = {
  "In Progress":
    "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]",
  Completed:
    "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]",
  Planned:
    "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]",
};

export function TimelineItem({ entry, index, isLast }: TimelineItemProps) {
  const markerClass =
    entry.markerAccent === "primary"
      ? "bg-[var(--accent-primary)] ring-4 ring-[var(--accent-primary-soft)]"
      : entry.markerAccent === "secondary"
        ? "bg-[var(--accent-secondary)] ring-4 ring-[var(--accent-secondary-soft)]"
        : "border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)]";

  const labelClass =
    entry.markerAccent === "primary"
      ? "text-[var(--accent-primary)]"
      : entry.markerAccent === "secondary"
        ? "text-[var(--accent-secondary-text)]"
        : "text-[var(--text-muted)]";

  return (
    <li className={cn("relative pl-8 sm:pl-9", !isLast && "pb-8 sm:pb-9")}>
      {/* Vertical Connecting Line */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute top-3.5 bottom-0 left-[7px] w-px bg-[var(--border-subtle)]"
        />
      )}

      {/* Timeline Marker */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1.5 left-0 h-[15px] w-[15px] rounded-full transition-transform duration-200",
          markerClass
        )}
      />

      <Reveal delay={index * 0.08}>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 transition-colors duration-200 hover:border-[var(--border-strong)] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "font-mono text-[11px] font-medium tracking-wider uppercase",
                labelClass
              )}
            >
              {entry.label}
            </span>

            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide",
                statusClasses[entry.status]
              )}
            >
              {entry.status}
            </span>
          </div>

          <h4 className="mt-2 font-heading text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
            {entry.title}
          </h4>

          {entry.organization && (
            <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
              {entry.organization}
            </p>
          )}

          {entry.subtitle && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {entry.subtitle}
            </p>
          )}

          {entry.description && (
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {entry.description}
            </p>
          )}

          {entry.dateLabel && (
            <p className="mt-2.5 font-mono text-xs text-[var(--accent-secondary-text)]">
              {entry.dateLabel}
            </p>
          )}

          {entry.technologies && entry.technologies.length > 0 && (
            <ul
              aria-label={`${entry.title} focus areas`}
              className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
            >
              {entry.technologies.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </li>
  );
}

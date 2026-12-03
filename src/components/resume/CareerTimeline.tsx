"use client";

import { Route } from "lucide-react";
import type { TimelineEntry } from "@/types/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { TimelineItem } from "@/components/resume/TimelineItem";

interface CareerTimelineProps {
  entries: TimelineEntry[];
}

export function CareerTimeline({ entries }: CareerTimelineProps) {
  return (
    <Reveal delay={0.1} className="flex h-full">
      <Card className="w-full p-6 sm:p-8">
        <div className="mb-7 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]">
              <Route className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                My Journey
              </h3>
              <p className="font-mono text-[11px] text-[var(--text-muted)]">
                Academic path &amp; learning milestones
              </p>
            </div>
          </div>

          <span className="hidden font-mono text-xs text-[var(--text-muted)] sm:inline">
            TIMELINE
          </span>
        </div>

        <ol aria-label="Academic and learning timeline" className="relative">
          {entries.map((entry, index) => (
            <TimelineItem
              key={entry.id}
              entry={entry}
              index={index}
              isLast={index === entries.length - 1}
            />
          ))}
        </ol>
      </Card>
    </Reveal>
  );
}

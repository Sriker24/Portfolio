"use client";

import { ArrowUpRight, BrainCircuit, Code2, Compass, Database } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { BentoIconName } from "@/types/portfolio";

const iconMap: Record<BentoIconName, typeof BrainCircuit> = {
  "brain-circuit": BrainCircuit,
  "code-2": Code2,
  database: Database,
  compass: Compass,
};

export function BentoSection() {
  const { bento } = portfolioConfig;

  return (
    <section
      id="focus"
      aria-labelledby="bento-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <Reveal>
          <div className="mb-10 max-w-2xl sm:mb-12">
            <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
              {bento.eyebrow}
            </p>
            <h2
              id="bento-heading"
              className="mt-2 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              {bento.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {bento.description}
            </p>
          </div>
        </Reveal>

        {/* Asymmetrical Bento Grid */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
          {bento.cards.map((card, index) => {
            const Icon = iconMap[card.icon];
            const isPrimary = card.accent === "primary";
            const colSpanClass =
              card.layoutSpan === "wide" ? "lg:col-span-7" : "lg:col-span-5";

            return (
              <Reveal
                key={card.id}
                delay={index * 0.08}
                className={cn("flex", colSpanClass)}
              >
                <Card
                  interactive
                  className="group flex w-full flex-col justify-between p-6 sm:p-7"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-4">
                      <div
                        className={cn(
                          "inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105",
                          isPrimary
                            ? "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                            : "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]"
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>

                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                      {card.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                    {card.focusAreas.length > 0 && (
                      <ul
                        aria-label={`${card.title} focus areas`}
                        className="flex flex-wrap gap-2"
                      >
                        {card.focusAreas.map((topic) => (
                          <li
                            key={topic}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                          >
                            {topic}
                          </li>
                        ))}
                      </ul>
                    )}

                    {card.actionHref && card.actionLabel && (
                      <div className="mt-3.5">
                        <a
                          href={card.actionHref}
                          className={cn(
                            "inline-flex items-center gap-1.5 font-mono text-xs font-medium transition-colors underline-offset-4 hover:underline",
                            isPrimary
                              ? "text-[var(--accent-primary)]"
                              : "text-[var(--accent-secondary-text)]"
                          )}
                        >
                          <span>{card.actionLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

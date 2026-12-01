"use client";

import {
  Binary,
  BrainCircuit,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Network,
  Terminal,
} from "lucide-react";
import { portfolioConfig } from "@/config/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { LearningFocusIconName } from "@/types/portfolio";

const focusIconMap: Record<LearningFocusIconName, typeof BrainCircuit> = {
  "brain-circuit": BrainCircuit,
  network: Network,
  binary: Binary,
  layers: Layers,
};

export function AboutSection() {
  const { about } = portfolioConfig;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <Reveal>
          <div className="mb-10 max-w-2xl sm:mb-12">
            <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
              {about.eyebrow}
            </p>
            <h2
              id="about-heading"
              className="mt-2 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              {about.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {about.subtitle}
            </p>
          </div>
        </Reveal>

        {/* Desktop Asymmetrical Bento Grid: Left Intro + Right Stack + Full-Width Focus */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Main Introduction Card */}
          <Reveal delay={0.05} className="flex lg:col-span-7">
            <Card
              interactive
              className="group flex w-full flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] transition-transform duration-200 group-hover:scale-105">
                    <Terminal className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    PROFILE // INTRO
                  </span>
                </div>

                <h3 className="font-heading text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[1.65rem]">
                  {about.introCard.heading}
                </h3>

                <div className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  {about.introCard.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Personality Tags */}
              <ul
                aria-label="Personal traits"
                className="mt-7 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-5"
              >
                {about.introCard.tags.map((tag, index) => (
                  <li
                    key={tag}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs",
                      index % 2 === 0
                        ? "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                        : "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        index % 2 === 0
                          ? "bg-[var(--accent-primary)]"
                          : "bg-[var(--accent-secondary)]"
                      )}
                    />
                    {tag}
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>

          {/* Right Column: Education + Location Cards */}
          <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-5">
            {/* Education Card */}
            <Reveal delay={0.12} className="flex flex-1">
              <Card
                interactive
                className="group flex w-full flex-col justify-between p-6 sm:p-7"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)] transition-transform duration-200 group-hover:scale-105">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    EDUCATION
                  </span>
                </div>

                <div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {about.educationCard.institution}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                    {about.educationCard.degree}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-mono text-xs text-[var(--accent-secondary-text)]">
                    {about.educationCard.expectedGraduation}
                  </p>
                </div>
              </Card>
            </Reveal>

            {/* Location Card */}
            <Reveal delay={0.18} className="flex">
              <Card
                interactive
                className="group flex w-full items-center justify-between gap-4 p-6 sm:p-7"
              >
                <div className="flex items-center gap-4">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] transition-transform duration-200 group-hover:scale-105">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                      Location
                    </p>
                    <h3 className="mt-0.5 font-heading text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      {about.locationCard.location}
                    </h3>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] sm:inline-flex"
                >
                  IST · UTC+5:30
                </span>
              </Card>
            </Reveal>
          </div>

          {/* Full-Width Current Focus Card */}
          <Reveal delay={0.22} className="flex lg:col-span-12">
            <Card interactive className="w-full p-6 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {about.focusCard.heading}
                  </h3>
                </div>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  LEARNING FOCUS
                </span>
              </div>

              <ul
                aria-label="Current learning focus"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                {about.focusCard.items.map((item) => {
                  const Icon = focusIconMap[item.icon];
                  const isPrimary = item.accent === "primary";

                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "flex items-center gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 transition-colors duration-200",
                        isPrimary
                          ? "hover:border-[var(--border-accent)]"
                          : "hover:border-[var(--accent-secondary)]/40"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                          isPrimary
                            ? "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                            : "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]"
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-heading text-sm font-medium text-[var(--text-primary)] sm:text-[15px]">
                        {item.title}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

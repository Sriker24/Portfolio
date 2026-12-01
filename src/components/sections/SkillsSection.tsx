"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { portfolioConfig } from "@/config/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { TECH_ICON_MAP } from "@/components/ui/TechIcons";
import { cn } from "@/lib/utils";
import type { SkillCategoryId } from "@/types/portfolio";

export function SkillsSection() {
  const { skills } = portfolioConfig;
  const [selectedCategory, setSelectedCategory] =
    useState<SkillCategoryId>("all");

  const filteredSkills = useMemo(() => {
    if (selectedCategory === "all") {
      return skills.items;
    }
    return skills.items.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, skills.items]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header + Filter Controls */}
        <Reveal>
          <div className="mb-10 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
                {skills.eyebrow}
              </p>
              <h2
                id="skills-heading"
                className="mt-2 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
              >
                {skills.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
                {skills.subtitle}
              </p>
            </div>

            {/* Category Filters */}
            <div
              role="group"
              aria-label="Filter technical skills by category"
              className="flex flex-wrap items-center gap-2"
            >
              {skills.categories.map((category) => {
                const isSelected = selectedCategory === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "relative isolate inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm",
                      isSelected
                        ? "border-transparent text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="skills-filter-active"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 z-0 rounded-xl bg-[var(--accent-primary-solid)] shadow-[0_6px_18px_-8px_rgba(124,58,237,0.65)]"
                      />
                    )}
                    <span className="relative z-10">{category.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Filtered Skill Grid */}
        <motion.div
          layout
          aria-live="polite"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => {
              const Logo = TECH_ICON_MAP[skill.id];
              const isPrimary = skill.accent === "primary";

              return (
                <motion.article
                  key={skill.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{
                    duration: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(
                    "group flex min-h-[156px] flex-col items-start justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)] sm:p-6",
                    isPrimary
                      ? "hover:border-[var(--accent-primary)]"
                      : "hover:border-[var(--accent-secondary)]"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 transition-transform duration-200 group-hover:scale-105">
                      <Logo className="h-7 w-7" />
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 rounded-full opacity-55 transition-opacity duration-200 group-hover:opacity-100",
                        isPrimary
                          ? "bg-[var(--accent-primary)]"
                          : "bg-[var(--accent-secondary)]"
                      )}
                    />
                  </div>

                  <div className="mt-5">
                    <h3 className="font-heading text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      {skill.name}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {skill.categoryLabel}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Footer Caption */}
        <Reveal delay={0.1}>
          <p className="mt-8 text-center font-mono text-xs tracking-wide text-[var(--text-muted)]">
            {skills.footerCaption}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

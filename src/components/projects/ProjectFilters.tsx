"use client";

import { motion } from "motion/react";
import type { ProjectFilterCategory } from "@/lib/projects";
import { cn } from "@/lib/utils";

interface ProjectFiltersProps {
  categories: ProjectFilterCategory[];
  selectedCategory: ProjectFilterCategory;
  onSelectCategory: (category: ProjectFilterCategory) => void;
}

export function ProjectFilters({
  categories,
  selectedCategory,
  onSelectCategory,
}: ProjectFiltersProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="Filter projects by category"
      className="flex flex-wrap items-center gap-2"
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category;

        return (
          <button
            key={category}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectCategory(category)}
            className={cn(
              "relative isolate inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm",
              isSelected
                ? "border-transparent text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
            )}
          >
            {isSelected && (
              <motion.span
                layoutId="projects-filter-active"
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                }}
                className="absolute inset-0 z-0 rounded-xl bg-[var(--accent-primary-solid)] shadow-[0_6px_18px_-8px_rgba(124,58,237,0.65)]"
              />
            )}
            <span className="relative z-10">{category}</span>
          </button>
        );
      })}
    </div>
  );
}

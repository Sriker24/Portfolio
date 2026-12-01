"use client";

import { AnimatePresence, motion } from "motion/react";
import { SearchX } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProjectCard } from "@/components/projects/ProjectCard";

interface ProjectGridProps {
  projects: Project[];
  onClearFilters: () => void;
}

export function ProjectGrid({ projects, onClearFilters }: ProjectGridProps) {
  if (projects.length === 0) {
    return (
      <Card className="p-8 text-center sm:p-10">
        <div className="mx-auto flex max-w-md flex-col items-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="font-heading text-lg font-semibold text-[var(--text-primary)]">
            No matching projects found.
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Try adjusting your search query or switching category filters.
          </p>
          <Button
            variant="secondary"
            size="md"
            onClick={onClearFilters}
            className="mt-5"
          >
            Clear filters
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <motion.div
      layout
      className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
    >
      <AnimatePresence mode="popLayout">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            layout
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{
              duration: 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="flex"
          >
            <div className="w-full">
              <ProjectCard project={project} />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { projectsSectionConfig } from "@/config/projects";
import {
  filterAndSearchProjects,
  getAvailableProjectCategories,
  getFeaturedProject,
  getPublishedProjects,
  type ProjectFilterCategory,
} from "@/lib/projects";
import type { Project } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FeaturedProject } from "@/components/projects/FeaturedProject";
import { ProjectEmptyState } from "@/components/projects/ProjectEmptyState";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ProjectSearch } from "@/components/projects/ProjectSearch";

interface ProjectsSectionProps {
  /**
   * Optional override for testing or pre-fetched Server Component data.
   * Defaults to retrieving published projects via the data-access layer.
   */
  projects?: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const publishedProjects = useMemo(
    () => (projects ? getPublishedProjects(projects) : getPublishedProjects()),
    [projects]
  );

  const featuredProject = useMemo(
    () => (projects ? getFeaturedProject(projects) : getFeaturedProject()),
    [projects]
  );

  const categories = useMemo(
    () =>
      projects
        ? getAvailableProjectCategories(projects)
        : getAvailableProjectCategories(),
    [projects]
  );

  const [selectedCategory, setSelectedCategory] =
    useState<ProjectFilterCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProjects = useMemo(
    () =>
      filterAndSearchProjects(publishedProjects, {
        category: selectedCategory,
        query: searchQuery,
      }),
    [publishedProjects, selectedCategory, searchQuery]
  );

  const handleClearFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={projectsSectionConfig.eyebrow}
          heading={projectsSectionConfig.heading}
          subtitle={projectsSectionConfig.subtitle}
          headingId="projects-heading"
          className="mb-10 sm:mb-12"
        />

        {publishedProjects.length === 0 ? (
          <ProjectEmptyState />
        ) : (
          <div className="space-y-12 sm:space-y-16">
            {/* Primary Featured Project (independent of gallery filters) */}
            {featuredProject && <FeaturedProject project={featuredProject} />}

            {/* All Projects Gallery */}
            <div className="space-y-6">
              <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-baseline gap-3">
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                    All Projects
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {filteredProjects.length}{" "}
                    {filteredProjects.length === 1 ? "project" : "projects"}
                  </span>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                  <ProjectSearch
                    query={searchQuery}
                    onQueryChange={setSearchQuery}
                  />
                  <ProjectFilters
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                </div>
              </div>

              <div aria-live="polite">
                <ProjectGrid
                  projects={filteredProjects}
                  onClearFilters={handleClearFilters}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

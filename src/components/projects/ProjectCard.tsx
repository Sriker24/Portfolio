"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { Card } from "@/components/ui/Card";
import { ProjectCoverImage } from "@/components/ui/ProjectCoverImage";
import { ProjectStatus } from "@/components/ui/ProjectStatus";
import { TechnologyTags } from "@/components/ui/TechnologyTags";
import { GitHubIcon } from "@/components/ui/SocialLinks";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card interactive className="group flex h-full flex-col">
      {/* 16:9 Cover Image */}
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} project details`}
        className="block overflow-hidden border-b border-[var(--border-subtle)]"
      >
        <ProjectCoverImage
          src={project.coverImage}
          alt={project.coverImageAlt}
          title={project.title}
          category={project.category}
          sizes="(max-width: 768px) 100vw, (max-width: 1536px) 50vw, 380px"
          imageClassName="group-hover:scale-[1.03]"
        />
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-[var(--accent-secondary-text)]">
              {project.category}
            </span>
            <ProjectStatus status={project.status} />
          </div>

          <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-[var(--accent-primary)]"
            >
              {project.title}
            </Link>
          </h3>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.shortDescription}
          </p>

          {project.technologies.length > 0 && (
            <TechnologyTags
              technologies={project.technologies}
              maxVisible={4}
              className="mt-4"
            />
          )}
        </div>

        {/* Card Footer Actions (no nested interactive elements) */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent-primary)] transition-colors hover:underline underline-offset-4"
          >
            <span>View Project</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {(project.githubUrl || project.liveDemoUrl) && (
            <div className="flex items-center gap-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} GitHub repository`}
                  title="Source Code"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
                >
                  <GitHubIcon className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} live demo`}
                  title="Live Demo"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

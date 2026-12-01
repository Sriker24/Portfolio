"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { ProjectCoverImage } from "@/components/ui/ProjectCoverImage";
import { ProjectStatus } from "@/components/ui/ProjectStatus";
import { TechnologyTags } from "@/components/ui/TechnologyTags";
import { GitHubIcon } from "@/components/ui/SocialLinks";

interface FeaturedProjectProps {
  project: Project;
}

export function FeaturedProject({ project }: FeaturedProjectProps) {
  return (
    <Reveal delay={0.08}>
      <Card interactive className="group overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Cover Image */}
          <Link
            href={`/projects/${project.slug}`}
            aria-label={`Explore case study for ${project.title}`}
            className="relative block overflow-hidden border-b border-[var(--border-subtle)] lg:col-span-6 lg:border-r lg:border-b-0"
          >
            <ProjectCoverImage
              src={project.coverImage}
              alt={project.coverImageAlt}
              title={project.title}
              category={project.category}
              sizes="(max-width: 1024px) 100vw, 560px"
              className="h-full min-h-[220px] lg:aspect-auto lg:min-h-[340px]"
              imageClassName="group-hover:scale-[1.03]"
            />
          </Link>

          {/* Right: Project Details */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-primary)]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]"
                    />
                    Featured Project
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {project.category}
                  </span>
                </div>

                <ProjectStatus status={project.status} />
              </div>

              <h3 className="font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-[1.75rem]">
                <Link
                  href={`/projects/${project.slug}`}
                  className="transition-colors hover:text-[var(--accent-primary)]"
                >
                  {project.title}
                </Link>
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                {project.shortDescription}
              </p>

              {project.technologies.length > 0 && (
                <TechnologyTags
                  technologies={project.technologies}
                  className="mt-5"
                />
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Explore Case Study</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} GitHub repository`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <GitHubIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              )}

              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} live demo`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  <ExternalLink
                    className="h-4 w-4 text-[var(--accent-secondary-text)]"
                    aria-hidden="true"
                  />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Reveal>
  );
}

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  ExternalLink,
  Lightbulb,
  Rocket,
  Workflow,
  Wrench,
} from "lucide-react";
import type { Project } from "@/types/portfolio";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { ProjectCoverImage } from "@/components/ui/ProjectCoverImage";
import { ProjectStatus } from "@/components/ui/ProjectStatus";
import { TechnologyTags } from "@/components/ui/TechnologyTags";
import { GitHubIcon } from "@/components/ui/SocialLinks";
import { ProjectImageGallery } from "@/components/projects/ProjectImageGallery";

interface ProjectDetailProps {
  project: Project;
}

export function ProjectDetail({ project }: ProjectDetailProps) {
  const hasChallenges = Boolean(project.challenges && project.challenges.length > 0);
  const hasResults = Boolean(project.results && project.results.length > 0);
  const hasLearnings = Boolean(project.learnings && project.learnings.length > 0);
  const hasResultsOrLearnings = hasResults || hasLearnings;
  const hasScreenshots = Boolean(
    project.screenshots && project.screenshots.length > 0
  );
  const hasFeatures = Boolean(project.features && project.features.length > 0);
  const hasFutureImprovements = Boolean(
    project.futureImprovements && project.futureImprovements.length > 0
  );

  return (
    <article className="py-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Back Navigation */}
        <Reveal immediate>
          <Link
            href="/#projects"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 font-mono text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>
        </Reveal>

        {/* Project Header */}
        <Reveal immediate delay={0.05}>
          <header className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
                {project.category}
              </span>
              <ProjectStatus status={project.status} />
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {project.shortDescription}
            </p>

            {/* Primary Links */}
            {(project.githubUrl || project.liveDemoUrl) && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
                  >
                    <GitHubIcon className="h-4 w-4" aria-hidden="true" />
                    <span>GitHub Source Code</span>
                  </a>
                )}

                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <ExternalLink
                      className="h-4 w-4 text-[var(--accent-secondary-text)]"
                      aria-hidden="true"
                    />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </header>
        </Reveal>

        {/* Cover Image */}
        <Reveal immediate delay={0.1} className="mt-8">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
            <ProjectCoverImage
              src={project.coverImage}
              alt={project.coverImageAlt}
              title={project.title}
              category={project.category}
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </div>
        </Reveal>

        {/* Case Study Sections (only rendered when corresponding data exists) */}
        <div className="mt-12 space-y-8 sm:space-y-10">
          {/* 1. Project Overview */}
          {project.description && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Project Overview
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {project.description}
                </p>
              </Card>
            </Reveal>
          )}

          {/* 2. Problem Statement & 3. My Approach */}
          {(project.problemStatement || project.approach) && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {project.problemStatement && (
                <Reveal className="flex">
                  <Card className="w-full p-6 sm:p-7">
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                      <Compass className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                      Problem Statement
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {project.problemStatement}
                    </p>
                  </Card>
                </Reveal>
              )}

              {project.approach && (
                <Reveal delay={0.05} className="flex">
                  <Card className="w-full p-6 sm:p-7">
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]">
                      <Lightbulb className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                      My Approach
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {project.approach}
                    </p>
                  </Card>
                </Reveal>
              )}
            </div>
          )}

          {/* 4. Key Features */}
          {hasFeatures && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Key Features
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.features!.map((feature, index) => (
                    <li
                      key={`${feature}-${index}`}
                      className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-secondary)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary-text)]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          )}

          {/* 5. Technology Stack */}
          {project.technologies.length > 0 && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Technology Stack
                </h2>
                <TechnologyTags
                  technologies={project.technologies}
                  className="mt-4"
                />
              </Card>
            </Reveal>
          )}

          {/* 6. System Architecture or Workflow */}
          {project.architecture && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                    <Workflow className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                    System Architecture &amp; Workflow
                  </h2>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {project.architecture}
                </p>
              </Card>
            </Reveal>
          )}

          {/* 7. Project Screenshots */}
          {hasScreenshots && (
            <Reveal>
              <section aria-labelledby="screenshots-heading" className="space-y-4">
                <h2
                  id="screenshots-heading"
                  className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl"
                >
                  Project Screenshots
                </h2>
                <ProjectImageGallery
                  screenshots={project.screenshots}
                  projectTitle={project.title}
                />
              </section>
            </Reveal>
          )}

          {/* 8. Challenges and Solutions */}
          {hasChallenges && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                    Challenges and Solutions
                  </h2>
                </div>
                <ul className="space-y-4">
                  {project.challenges!.map((item, index) => (
                    <li
                      key={index}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm leading-relaxed"
                    >
                      {typeof item === "string" ? (
                        <p className="text-[var(--text-secondary)]">{item}</p>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="font-medium text-[var(--text-primary)]">
                            {item.challenge}
                          </p>
                          <p className="text-[var(--text-secondary)]">
                            {item.solution}
                          </p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          )}

          {/* 9. Results and Learnings */}
          {hasResultsOrLearnings && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  Results and Learnings
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {hasResults && (
                    <div>
                      <h3 className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
                        Results
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
                        {project.results!.map((result, index) => (
                          <li
                            key={`${result}-${index}`}
                            className="flex items-start gap-2.5"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-secondary)]"
                            />
                            <span>{result}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {hasLearnings && (
                    <div>
                      <h3 className="font-mono text-xs font-medium tracking-wider text-[var(--accent-primary)] uppercase">
                        Key Learnings
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
                        {project.learnings!.map((learning, index) => (
                          <li
                            key={`${learning}-${index}`}
                            className="flex items-start gap-2.5"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                            />
                            <span>{learning}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>
            </Reveal>
          )}

          {/* 10. Future Improvements */}
          {hasFutureImprovements && (
            <Reveal>
              <Card className="p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]">
                    <Rocket className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                    Future Improvements
                  </h2>
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {project.futureImprovements!.map((improvement, index) => (
                    <li
                      key={`${improvement}-${index}`}
                      className="flex items-start gap-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-secondary)]"
                      />
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          )}
        </div>
      </div>
    </article>
  );
}

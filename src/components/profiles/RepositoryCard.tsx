import { ExternalLink, FolderGit2, GitFork, Star } from "lucide-react";
import type { GitHubRepository } from "@/lib/github/types";
import { Card } from "@/components/ui/Card";

interface RepositoryCardProps {
  repo: GitHubRepository;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatUpdatedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return dateFormatter.format(parsed);
}

export function RepositoryCard({ repo }: RepositoryCardProps) {
  return (
    <Card interactive className="group flex h-full flex-col justify-between p-6">
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] transition-transform duration-200 group-hover:scale-105">
            <FolderGit2 className="h-5 w-5" aria-hidden="true" />
          </div>

          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${repo.name} repository on GitHub`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <h4 className="font-heading text-lg font-semibold tracking-tight text-[var(--text-primary)]">
          <a
            href={repo.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            {repo.name}
          </a>
        </h4>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {repo.description ?? "No description provided."}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 font-mono text-xs text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-3.5">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]"
              />
              {repo.language}
            </span>
          )}

          <span
            aria-label={`${repo.stargazersCount} stars`}
            className="inline-flex items-center gap-1"
          >
            <Star className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            {repo.stargazersCount}
          </span>

          <span
            aria-label={`${repo.forksCount} forks`}
            className="inline-flex items-center gap-1"
          >
            <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
            {repo.forksCount}
          </span>
        </div>

        <span>Updated {formatUpdatedDate(repo.updatedAt)}</span>
      </div>
    </Card>
  );
}

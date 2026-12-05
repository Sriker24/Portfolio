import { ExternalLink } from "lucide-react";
import type { GitHubRepository } from "@/lib/github/types";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { RepositoryCard } from "@/components/profiles/RepositoryCard";

interface TopRepositoriesProps {
  repositories: GitHubRepository[] | null;
  repositoriesUrl: string;
  profileUrl: string;
}

export function TopRepositories({
  repositories,
  repositoriesUrl,
  profileUrl,
}: TopRepositoriesProps) {
  return (
    <Reveal delay={0.12}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Top repositories
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
              Most starred on GitHub
            </p>
          </div>

          <a
            href={repositoriesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <span>View all repositories</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {repositories === null ? (
          <Card className="p-6 text-center sm:p-8">
            <p className="text-sm text-[var(--text-secondary)]">
              Public repositories are temporarily unavailable.
            </p>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
            >
              <span>Visit GitHub Profile</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Card>
        ) : repositories.length === 0 ? (
          <Card className="p-6 text-center sm:p-8">
            <p className="text-sm text-[var(--text-secondary)]">
              No public non-archived repositories available yet.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {repositories.map((repo) => (
              <RepositoryCard key={repo.id} repo={repo} />
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}

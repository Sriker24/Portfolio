import { BookMarked, GitFork, Star, Users } from "lucide-react";
import type { GitHubStatsSummary } from "@/lib/github/types";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { GitHubStatCard } from "@/components/profiles/GitHubStatCard";

interface GitHubStatsProps {
  stats: GitHubStatsSummary;
}

export function GitHubStats({ stats }: GitHubStatsProps) {
  return (
    <Reveal delay={0.05}>
      <Card className="p-6 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              GitHub at a glance
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
              Stars and forks aggregated across{" "}
              {stats.repoCountUsed !== null
                ? `${stats.repoCountUsed} public, non-fork`
                : "public, non-fork"}{" "}
              repositories
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            OVERVIEW
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <GitHubStatCard
            label="Public Repositories"
            value={stats.publicRepos}
            icon={BookMarked}
            accent="primary"
          />
          <GitHubStatCard
            label="Followers"
            value={stats.followers}
            icon={Users}
            accent="secondary"
          />
          <GitHubStatCard
            label="Total Stars"
            value={stats.totalStars}
            icon={Star}
            accent="primary"
          />
          <GitHubStatCard
            label="Total Forks"
            value={stats.totalForks}
            icon={GitFork}
            accent="secondary"
          />
        </div>
      </Card>
    </Reveal>
  );
}

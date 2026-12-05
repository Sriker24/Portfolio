import { developerPresenceConfig } from "@/config/socials";
import { getGitHubDashboardData } from "@/lib/github/cache";
import { ContributionHeatmap } from "@/components/profiles/ContributionHeatmap";
import { GitHubErrorState } from "@/components/profiles/GitHubErrorState";
import { GitHubStats } from "@/components/profiles/GitHubStats";
import { LanguageDistribution } from "@/components/profiles/LanguageDistribution";
import { TopRepositories } from "@/components/profiles/TopRepositories";

const syncFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

function formatSyncedTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return syncFormatter.format(date);
}

export async function DeveloperPresenceDashboard() {
  const data = await getGitHubDashboardData();
  const { sections, github } = developerPresenceConfig;

  const allFailed =
    data.statuses.profile !== "ok" &&
    data.statuses.repositories !== "ok" &&
    data.statuses.contributions !== "ok";

  if (allFailed) {
    return <GitHubErrorState profileUrl={data.profileUrl} />;
  }

  return (
    <div className="space-y-6">
      {sections.showStats && <GitHubStats stats={data.stats} />}

      {sections.showContributions && (
        <ContributionHeatmap
          contributions={data.contributions}
          profileUrl={data.profileUrl}
        />
      )}

      {sections.showLanguages && (
        <LanguageDistribution languages={data.languages} />
      )}

      {sections.showTopRepositories && (
        <TopRepositories
          repositories={data.topRepositories}
          repositoriesUrl={github.repositoriesUrl}
          profileUrl={data.profileUrl}
        />
      )}

      {data.fetchedAt && (
        <p className="text-right font-mono text-[11px] text-[var(--text-muted)]">
          {data.isStale ? "Cached fallback snapshot" : "Cached GitHub snapshot"} ·
          Last synced {formatSyncedTimestamp(data.fetchedAt)}
        </p>
      )}
    </div>
  );
}

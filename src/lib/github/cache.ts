import { cacheLife } from "next/cache";
import { developerPresenceConfig } from "@/config/socials";
import { fetchLiveGitHubDashboard } from "@/lib/github/client";
import type { GitHubDashboardData } from "@/lib/github/types";

const lastSuccessfulSnapshots = new Map<string, GitHubDashboardData>();
const inFlightRequests = new Map<string, Promise<GitHubDashboardData>>();

async function fetchCachedSnapshot(username: string): Promise<GitHubDashboardData> {
  "use cache";
  cacheLife("hours"); // 60-minute revalidation window

  return fetchLiveGitHubDashboard(username);
}

function hasAnyUsefulData(data: GitHubDashboardData): boolean {
  return (
    data.statuses.profile === "ok" ||
    data.statuses.repositories === "ok" ||
    data.statuses.contributions === "ok"
  );
}

/**
 * Retrieves the cached GitHub dashboard data with:
 * - 60-minute Next.js server cache (`use cache` + `cacheLife("hours")`)
 * - Concurrent request deduplication
 * - Graceful stale fallback to last successful snapshot on transient failure
 */
export async function getGitHubDashboardData(): Promise<GitHubDashboardData> {
  const username =
    process.env.GITHUB_USERNAME?.trim() ||
    developerPresenceConfig.github.username;

  const existingInFlight = inFlightRequests.get(username);
  if (existingInFlight) {
    return existingInFlight;
  }

  const requestPromise: Promise<GitHubDashboardData> = (async (): Promise<GitHubDashboardData> => {
    try {
      const freshData = await fetchCachedSnapshot(username);

      if (hasAnyUsefulData(freshData)) {
        lastSuccessfulSnapshots.set(username, freshData);
        return freshData;
      }

      const fallback = lastSuccessfulSnapshots.get(username);
      if (fallback) {
        return {
          ...fallback,
          isStale: true,
        };
      }

      return freshData;
    } catch {
      const fallback = lastSuccessfulSnapshots.get(username);
      if (fallback) {
        return {
          ...fallback,
          isStale: true,
        };
      }

      return {
        username,
        profileUrl: developerPresenceConfig.github.profileUrl,
        stats: {
          publicRepos: null,
          followers: null,
          totalStars: null,
          totalForks: null,
          repoCountUsed: null,
        },
        contributions: null,
        languages: null,
        topRepositories: null,
        fetchedAt: null,
        isStale: false,
        statuses: {
          profile: "unavailable",
          repositories: "unavailable",
          contributions: "unavailable",
          languages: "unavailable",
        },
      };
    } finally {
      inFlightRequests.delete(username);
    }
  })();

  inFlightRequests.set(username, requestPromise);
  return requestPromise;
}

import type {
  ContributionCalendarData,
  ContributionDay,
  ContributionLevel,
  ContributionMonthLabel,
  GitHubApiResult,
  GitHubDashboardData,
  GitHubFetchStatus,
  GitHubRawContributionCalendar,
  GitHubRawRepo,
  GitHubRawUser,
  GitHubRepository,
  GitHubStatsSummary,
  LanguageDistributionData,
  LanguageSlice,
} from "@/lib/github/types";

const LANGUAGE_PALETTE = [
  "#8B5CF6", // Violet (primary portfolio accent)
  "#22D3EE", // Cyan (secondary portfolio accent)
  "#6366F1", // Indigo
  "#14B8A6", // Teal
  "#F59E0B", // Amber
] as const;

const OTHER_LANGUAGE_COLOR = "#64748B";

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const LEVEL_MAP: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export function isValidGitHubUserPayload(raw: unknown): raw is GitHubRawUser {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Record<string, unknown>;
  return (
    typeof candidate.login === "string" &&
    typeof candidate.followers === "number" &&
    typeof candidate.public_repos === "number" &&
    typeof candidate.html_url === "string"
  );
}

export function isValidGitHubRepoPayload(raw: unknown): raw is GitHubRawRepo {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.name === "string" &&
    typeof candidate.html_url === "string" &&
    typeof candidate.stargazers_count === "number" &&
    typeof candidate.forks_count === "number" &&
    typeof candidate.updated_at === "string" &&
    typeof candidate.fork === "boolean" &&
    typeof candidate.archived === "boolean"
  );
}

export function normalizeGitHubRepo(raw: GitHubRawRepo): GitHubRepository {
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name ?? raw.name,
    description: raw.description?.trim() || null,
    htmlUrl: raw.html_url,
    language: raw.language?.trim() || null,
    stargazersCount: Math.max(0, raw.stargazers_count),
    forksCount: Math.max(0, raw.forks_count),
    updatedAt: raw.updated_at,
    archived: raw.archived,
    fork: raw.fork,
    size: typeof raw.size === "number" ? Math.max(0, raw.size) : 0,
  };
}

/**
 * Filters down to public, owned, non-fork repositories.
 */
export function getOwnedNonForkRepos(
  repos: readonly GitHubRepository[]
): GitHubRepository[] {
  return repos.filter((repo) => !repo.fork);
}

/**
 * Selects up to `limit` top repositories sorted deterministically by:
 * 1. Stargazers count descending
 * 2. Last updated timestamp descending
 * 3. Repository name ascending
 */
export function selectTopRepositories(
  ownedNonForkRepos: readonly GitHubRepository[],
  options: { limit?: number; excludeArchived?: boolean } = {}
): GitHubRepository[] {
  const { limit = 4, excludeArchived = true } = options;

  const eligible = excludeArchived
    ? ownedNonForkRepos.filter((repo) => !repo.archived)
    : [...ownedNonForkRepos];

  return eligible
    .sort((a, b) => {
      if (b.stargazersCount !== a.stargazersCount) {
        return b.stargazersCount - a.stargazersCount;
      }
      const dateDiff = b.updatedAt.localeCompare(a.updatedAt);
      if (dateDiff !== 0) {
        return dateDiff;
      }
      return a.name.localeCompare(b.name);
    })
    .slice(0, limit);
}

/**
 * Computes account-level GitHub statistics.
 * Total stars and forks are aggregated across ALL fetched public, owned,
 * non-fork repositories (not only the top 4 showcased).
 */
export function computeGitHubStats(
  user: GitHubRawUser | null,
  ownedNonForkRepos: readonly GitHubRepository[] | null
): GitHubStatsSummary {
  const publicRepos = user ? Math.max(0, user.public_repos) : null;
  const followers = user ? Math.max(0, user.followers) : null;

  if (!ownedNonForkRepos) {
    return {
      publicRepos,
      followers,
      totalStars: null,
      totalForks: null,
      repoCountUsed: null,
    };
  }

  let totalStars = 0;
  let totalForks = 0;

  for (const repo of ownedNonForkRepos) {
    totalStars += repo.stargazersCount;
    totalForks += repo.forksCount;
  }

  return {
    publicRepos,
    followers,
    totalStars,
    totalForks,
    repoCountUsed: ownedNonForkRepos.length,
  };
}

/**
 * Aggregates actual repository language byte counts across public, owned,
 * non-fork repositories. Returns top 5 languages + "Other" when applicable.
 */
export function aggregateLanguageBytes(
  languageMaps: ReadonlyArray<Record<string, number>>,
  reposTotal: number
): LanguageDistributionData | null {
  if (reposTotal === 0 || languageMaps.length === 0) {
    return null;
  }

  const totalsByLanguage = new Map<string, number>();
  let totalBytes = 0;

  for (const langMap of languageMaps) {
    for (const [language, rawBytes] of Object.entries(langMap)) {
      if (typeof rawBytes !== "number" || rawBytes <= 0) continue;
      totalsByLanguage.set(
        language,
        (totalsByLanguage.get(language) ?? 0) + rawBytes
      );
      totalBytes += rawBytes;
    }
  }

  if (totalBytes === 0 || totalsByLanguage.size === 0) {
    return null;
  }

  const sorted = Array.from(totalsByLanguage.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0]);
  });

  const topFive = sorted.slice(0, 5);
  const remaining = sorted.slice(5);
  const slices: LanguageSlice[] = topFive.map(([name, bytes], index) => ({
    name,
    bytes,
    percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
    color: LANGUAGE_PALETTE[index % LANGUAGE_PALETTE.length],
  }));

  if (remaining.length > 0) {
    const otherBytes = remaining.reduce((sum, [, bytes]) => sum + bytes, 0);
    if (otherBytes > 0) {
      slices.push({
        name: "Other",
        bytes: otherBytes,
        percentage: Number(((otherBytes / totalBytes) * 100).toFixed(1)),
        color: OTHER_LANGUAGE_COLOR,
      });
    }
  }

  return {
    slices,
    totalBytes,
    reposAnalyzed: languageMaps.length,
    reposTotal,
    isPartial: languageMaps.length < reposTotal,
  };
}

/**
 * Normalizes GitHub GraphQL `contributionCalendar` into responsive heatmap weeks
 * and non-overlapping month labels.
 */
export function processContributionCalendar(
  raw: GitHubRawContributionCalendar | null
): ContributionCalendarData | null {
  if (!raw || !Array.isArray(raw.weeks) || raw.weeks.length === 0) {
    return null;
  }

  const weeks: ContributionDay[][] = raw.weeks.map((week) =>
    (week.contributionDays ?? []).map((day) => ({
      date: day.date,
      count: Math.max(0, day.contributionCount ?? 0),
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    }))
  );

  const months: ContributionMonthLabel[] = [];
  let lastMonthKey = "";
  let lastLabeledWeekIndex = -4;

  weeks.forEach((week, weekIndex) => {
    const referenceDay = week[0];
    if (!referenceDay || !referenceDay.date) return;

    const parts = referenceDay.date.split("-");
    if (parts.length < 2) return;
    const monthKey = `${parts[0]}-${parts[1]}`;
    const monthNumber = Number.parseInt(parts[1], 10);

    if (
      monthKey !== lastMonthKey &&
      monthNumber >= 1 &&
      monthNumber <= 12 &&
      weekIndex - lastLabeledWeekIndex >= 3
    ) {
      months.push({
        label: MONTH_SHORT_NAMES[monthNumber - 1],
        weekIndex,
      });
      lastMonthKey = monthKey;
      lastLabeledWeekIndex = weekIndex;
    }
  });

  return {
    totalContributions: Math.max(0, raw.totalContributions ?? 0),
    weeks,
    months,
  };
}

export interface BuildDashboardInput {
  username: string;
  profileUrl: string;
  userResult: GitHubApiResult<GitHubRawUser>;
  reposResult: GitHubApiResult<GitHubRepository[]>;
  languagesResult: GitHubApiResult<LanguageDistributionData>;
  contributionsResult: GitHubApiResult<ContributionCalendarData>;
  maxTopRepositories: number;
  excludeArchived: boolean;
  fetchedAt: string | null;
  isStale?: boolean;
}

export function buildGitHubDashboard(
  input: BuildDashboardInput
): GitHubDashboardData {
  const ownedNonForkRepos = input.reposResult.data
    ? getOwnedNonForkRepos(input.reposResult.data)
    : null;

  const stats = computeGitHubStats(input.userResult.data, ownedNonForkRepos);

  const topRepositories = ownedNonForkRepos
    ? selectTopRepositories(ownedNonForkRepos, {
        limit: input.maxTopRepositories,
        excludeArchived: input.excludeArchived,
      })
    : null;

  const languageStatus: GitHubFetchStatus =
    input.reposResult.status !== "ok"
      ? input.reposResult.status
      : input.languagesResult.status;

  return {
    username: input.username,
    profileUrl: input.profileUrl,
    stats,
    contributions: input.contributionsResult.data,
    languages: input.languagesResult.data,
    topRepositories,
    fetchedAt: input.fetchedAt,
    isStale: Boolean(input.isStale),
    statuses: {
      profile: input.userResult.status,
      repositories: input.reposResult.status,
      contributions: input.contributionsResult.status,
      languages: languageStatus,
    },
  };
}

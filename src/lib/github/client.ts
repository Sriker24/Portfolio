import { developerPresenceConfig } from "@/config/socials";
import {
  aggregateLanguageBytes,
  buildGitHubDashboard,
  isValidGitHubRepoPayload,
  isValidGitHubUserPayload,
  normalizeGitHubRepo,
  processContributionCalendar,
} from "@/lib/github/service";
import type {
  ContributionCalendarData,
  GitHubApiResult,
  GitHubDashboardData,
  GitHubRawContributionCalendar,
  GitHubRawUser,
  GitHubRepository,
  LanguageDistributionData,
} from "@/lib/github/types";

const GITHUB_REST_BASE = "https://api.github.com";
const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const GITHUB_API_VERSION = "2022-11-28";
const REQUEST_TIMEOUT_MS = 8000;
const MAX_REPO_PAGES = 10;
const LANGUAGE_BATCH_SIZE = 5;

const CONTRIBUTION_CALENDAR_QUERY = `
  query ContributionCalendar($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error("GitHub API client must only be executed on the server.");
  }
}

function getGitHubHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": GITHUB_API_VERSION,
    "User-Agent": "P-Sriker-Portfolio",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function isRateLimitResponse(response: Response): boolean {
  if (response.status === 429) return true;
  if (response.status === 403) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    return remaining === "0";
  }
  return false;
}

async function fetchWithTimeoutAndRetry(
  url: string,
  init: RequestInit,
  maxTransientRetries = 1
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxTransientRetries; attempt++) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      // Do not retry auth failures, not-found, or rate-limit responses
      if (
        response.status === 401 ||
        response.status === 403 ||
        response.status === 404 ||
        response.status === 429
      ) {
        return response;
      }

      if (response.status >= 500 && attempt < maxTransientRetries) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error;
      if (attempt < maxTransientRetries) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("GitHub network request failed");
}

function hasNextPageLink(linkHeader: string | null): boolean {
  if (!linkHeader) return false;
  return linkHeader.split(",").some((part) => part.includes('rel="next"'));
}

export async function fetchGitHubUser(
  username: string,
  token?: string
): Promise<GitHubApiResult<GitHubRawUser>> {
  assertServerOnly();
  const encodedUser = encodeURIComponent(username);
  const url = `${GITHUB_REST_BASE}/users/${encodedUser}`;

  try {
    let response = await fetchWithTimeoutAndRetry(url, {
      headers: getGitHubHeaders(token),
    });

    // If an expired/invalid token was configured, gracefully retry public REST unauthenticated
    if (response.status === 401 && token) {
      response = await fetchWithTimeoutAndRetry(url, {
        headers: getGitHubHeaders(undefined),
      });
    }

    if (isRateLimitResponse(response)) {
      return { status: "rate_limited", data: null };
    }
    if (response.status === 401) {
      return { status: "unauthenticated", data: null };
    }
    if (!response.ok) {
      return { status: "unavailable", data: null };
    }

    const json: unknown = await response.json();
    if (!isValidGitHubUserPayload(json)) {
      return { status: "error", data: null };
    }

    return { status: "ok", data: json };
  } catch {
    return { status: "unavailable", data: null };
  }
}

export async function fetchAllPublicRepos(
  username: string,
  token?: string
): Promise<GitHubApiResult<GitHubRepository[]>> {
  assertServerOnly();
  const encodedUser = encodeURIComponent(username);
  const allRepos: GitHubRepository[] = [];
  let activeToken = token;

  try {
    for (let page = 1; page <= MAX_REPO_PAGES; page++) {
      const url = `${GITHUB_REST_BASE}/users/${encodedUser}/repos?type=owner&sort=updated&per_page=100&page=${page}`;
      let response = await fetchWithTimeoutAndRetry(url, {
        headers: getGitHubHeaders(activeToken),
      });

      if (response.status === 401 && activeToken) {
        activeToken = undefined;
        response = await fetchWithTimeoutAndRetry(url, {
          headers: getGitHubHeaders(undefined),
        });
      }

      if (isRateLimitResponse(response)) {
        return allRepos.length > 0
          ? { status: "ok", data: allRepos }
          : { status: "rate_limited", data: null };
      }

      if (response.status === 401) {
        return { status: "unauthenticated", data: null };
      }

      if (!response.ok) {
        return { status: "unavailable", data: null };
      }

      const json: unknown = await response.json();
      if (!Array.isArray(json)) {
        return { status: "error", data: null };
      }

      for (const item of json) {
        if (isValidGitHubRepoPayload(item)) {
          allRepos.push(normalizeGitHubRepo(item));
        }
      }

      const linkHeader = response.headers.get("link");
      if (json.length < 100 || (linkHeader !== null && !hasNextPageLink(linkHeader))) {
        break;
      }
    }

    return { status: "ok", data: allRepos };
  } catch {
    return { status: "unavailable", data: null };
  }
}

export async function fetchLanguageDistribution(
  username: string,
  ownedNonForkRepos: readonly GitHubRepository[],
  token?: string
): Promise<GitHubApiResult<LanguageDistributionData>> {
  assertServerOnly();
  const eligible = ownedNonForkRepos.filter((repo) => repo.size > 0);
  if (eligible.length === 0) {
    return { status: "ok", data: null };
  }

  let activeToken = token;
  const languageMaps: Array<Record<string, number>> = [];
  let hitRateLimit = false;

  for (let i = 0; i < eligible.length; i += LANGUAGE_BATCH_SIZE) {
    if (hitRateLimit) break;

    const batch = eligible.slice(i, i + LANGUAGE_BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async (repo) => {
        const url = `${GITHUB_REST_BASE}/repos/${encodeURIComponent(
          username
        )}/${encodeURIComponent(repo.name)}/languages`;
        try {
          let response = await fetchWithTimeoutAndRetry(url, {
            headers: getGitHubHeaders(activeToken),
          });

          if (response.status === 401 && activeToken) {
            activeToken = undefined;
            response = await fetchWithTimeoutAndRetry(url, {
              headers: getGitHubHeaders(undefined),
            });
          }

          if (isRateLimitResponse(response)) {
            hitRateLimit = true;
            return null;
          }

          if (!response.ok) {
            return null;
          }

          const payload: unknown = await response.json();
          if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return null;
          }
          return payload as Record<string, number>;
        } catch {
          return null;
        }
      })
    );

    for (const item of results) {
      if (item) {
        languageMaps.push(item);
      }
    }
  }

  const aggregated = aggregateLanguageBytes(languageMaps, eligible.length);
  if (!aggregated) {
    return {
      status: hitRateLimit ? "rate_limited" : "unavailable",
      data: null,
    };
  }

  return {
    status: "ok",
    data: aggregated,
  };
}

export async function fetchContributionCalendar(
  username: string,
  token?: string
): Promise<GitHubApiResult<ContributionCalendarData>> {
  assertServerOnly();
  if (!token) {
    return { status: "unauthenticated", data: null };
  }

  try {
    const response = await fetchWithTimeoutAndRetry(
      GITHUB_GRAPHQL_URL,
      {
        method: "POST",
        headers: {
          ...getGitHubHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: CONTRIBUTION_CALENDAR_QUERY,
          variables: { login: username },
        }),
      },
      1
    );

    if (response.status === 401) {
      return { status: "unauthenticated", data: null };
    }
    if (isRateLimitResponse(response)) {
      return { status: "rate_limited", data: null };
    }
    if (!response.ok) {
      return { status: "unavailable", data: null };
    }

    const json = (await response.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: GitHubRawContributionCalendar;
          };
        };
      };
      errors?: unknown[];
    };

    const rawCalendar =
      json?.data?.user?.contributionsCollection?.contributionCalendar ?? null;
    if (!rawCalendar || (json.errors && json.errors.length > 0 && !rawCalendar)) {
      return { status: "error", data: null };
    }

    const normalized = processContributionCalendar(rawCalendar);
    if (!normalized) {
      return { status: "error", data: null };
    }

    return { status: "ok", data: normalized };
  } catch {
    return { status: "unavailable", data: null };
  }
}

export async function fetchLiveGitHubDashboard(
  usernameOverride?: string
): Promise<GitHubDashboardData> {
  assertServerOnly();

  const username =
    usernameOverride?.trim() ||
    process.env.GITHUB_USERNAME?.trim() ||
    developerPresenceConfig.github.username;
  const token = process.env.GITHUB_TOKEN?.trim() || undefined;

  const [userResult, reposResult, contributionsResult] = await Promise.all([
    fetchGitHubUser(username, token),
    fetchAllPublicRepos(username, token),
    fetchContributionCalendar(username, token),
  ]);

  const ownedNonForkRepos = reposResult.data
    ? reposResult.data.filter((repo) => !repo.fork)
    : [];

  const languagesResult =
    reposResult.status === "ok"
      ? await fetchLanguageDistribution(username, ownedNonForkRepos, token)
      : { status: reposResult.status, data: null };

  const anySuccess =
    userResult.status === "ok" ||
    reposResult.status === "ok" ||
    contributionsResult.status === "ok";

  return buildGitHubDashboard({
    username,
    profileUrl: developerPresenceConfig.github.profileUrl,
    userResult,
    reposResult,
    languagesResult,
    contributionsResult,
    maxTopRepositories: developerPresenceConfig.github.maxTopRepositories,
    excludeArchived: developerPresenceConfig.github.excludeArchived,
    fetchedAt: anySuccess ? new Date().toISOString() : null,
  });
}

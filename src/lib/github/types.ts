export type GitHubFetchStatus =
  | "ok"
  | "unavailable"
  | "unauthenticated"
  | "rate_limited"
  | "error";

export interface GitHubRawUser {
  login: string;
  followers: number;
  public_repos: number;
  html_url: string;
}

export interface GitHubRawRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  archived: boolean;
  fork: boolean;
  size: number;
}

export interface GitHubRawContributionDay {
  contributionCount: number;
  date: string;
  contributionLevel: string;
}

export interface GitHubRawContributionCalendar {
  totalContributions: number;
  weeks: Array<{
    contributionDays: GitHubRawContributionDay[];
  }>;
}

export interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  archived: boolean;
  fork: boolean;
  size: number;
}

export interface GitHubStatsSummary {
  publicRepos: number | null;
  followers: number | null;
  totalStars: number | null;
  totalForks: number | null;
  repoCountUsed: number | null;
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface ContributionMonthLabel {
  label: string;
  weekIndex: number;
}

export interface ContributionCalendarData {
  totalContributions: number;
  weeks: ContributionDay[][];
  months: ContributionMonthLabel[];
}

export interface LanguageSlice {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface LanguageDistributionData {
  slices: LanguageSlice[];
  totalBytes: number;
  reposAnalyzed: number;
  reposTotal: number;
  isPartial: boolean;
}

export interface GitHubApiResult<T> {
  status: GitHubFetchStatus;
  data: T | null;
}

export interface GitHubDashboardData {
  username: string;
  profileUrl: string;
  stats: GitHubStatsSummary;
  contributions: ContributionCalendarData | null;
  languages: LanguageDistributionData | null;
  topRepositories: GitHubRepository[] | null;
  fetchedAt: string | null;
  isStale: boolean;
  statuses: {
    profile: GitHubFetchStatus;
    repositories: GitHubFetchStatus;
    contributions: GitHubFetchStatus;
    languages: GitHubFetchStatus;
  };
}

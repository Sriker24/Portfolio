export interface GitHubProfileConfig {
  enabled: boolean;
  username: string;
  profileUrl: string;
  repositoriesUrl: string;
  label: string;
  heading: string;
  description: string;
  ctaLabel: string;
  maxTopRepositories: number;
  excludeArchived: boolean;
}

export interface LinkedInProfileConfig {
  enabled: boolean;
  name: string;
  role: string;
  institution: string;
  profileUrl: string;
  label: string;
  heading: string;
  description: string;
  ctaLabel: string;
}

export interface DeveloperPresenceConfig {
  eyebrow: string;
  heading: string;
  subtitle: string;
  sections: {
    showStats: boolean;
    showContributions: boolean;
    showLanguages: boolean;
    showTopRepositories: boolean;
  };
  github: GitHubProfileConfig;
  linkedin: LinkedInProfileConfig;
}

/**
 * Centralized public social & developer presence configuration.
 *
 * Notice: GitHub API tokens are deployment secrets read exclusively on the
 * server from `process.env.GITHUB_TOKEN` and are NEVER placed here.
 */
export const developerPresenceConfig: DeveloperPresenceConfig = {
  eyebrow: "05 / DEVELOPER PRESENCE",
  heading: "Beyond the portfolio.",
  subtitle: "Explore my code, development activity and professional network.",
  sections: {
    showStats: true,
    showContributions: true,
    showLanguages: true,
    showTopRepositories: true,
  },
  github: {
    enabled: true,
    username: "Sriker24",
    profileUrl: "https://github.com/Sriker24",
    repositoriesUrl: "https://github.com/Sriker24?tab=repositories",
    label: "DEVELOPER",
    heading: "GitHub",
    description:
      "Explore my repositories, experiments and development journey.",
    ctaLabel: "Explore GitHub",
    maxTopRepositories: 4,
    excludeArchived: true,
  },
  linkedin: {
    enabled: true,
    name: "P.Sriker",
    role: "AI & ML Undergraduate",
    institution: "Sreenidhi University",
    profileUrl: "https://www.linkedin.com/in/srikar-p-1a0440338",
    label: "PROFESSIONAL",
    heading: "LinkedIn",
    description:
      "Connect with me and follow my academic and professional journey.",
    ctaLabel: "Connect on LinkedIn",
  },
};

import { Suspense } from "react";
import { developerPresenceConfig } from "@/config/socials";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DeveloperPresenceDashboard } from "@/components/profiles/DeveloperPresenceDashboard";
import { GitHubLoadingState } from "@/components/profiles/GitHubLoadingState";
import { GitHubProfileCard } from "@/components/profiles/GitHubProfileCard";
import { LinkedInProfileCard } from "@/components/profiles/LinkedInProfileCard";

export function DeveloperPresenceSection() {
  const { eyebrow, heading, subtitle, github, linkedin } =
    developerPresenceConfig;

  return (
    <section
      id="profiles"
      aria-labelledby="profiles-heading"
      className="scroll-mt-24 border-t border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:space-y-12 sm:px-6">
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          subtitle={subtitle}
          headingId="profiles-heading"
        />

        {/* 1. GitHub and LinkedIn Profile Cards (independent of GitHub API status) */}
        {(github.enabled || linkedin.enabled) && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {github.enabled && <GitHubProfileCard profile={github} />}
            {linkedin.enabled && <LinkedInProfileCard profile={linkedin} />}
          </div>
        )}

        {/* 2-5. Cached Server-Side GitHub Activity */}
        {github.enabled && (
          <Suspense fallback={<GitHubLoadingState />}>
            <DeveloperPresenceDashboard />
          </Suspense>
        )}
      </div>
    </section>
  );
}

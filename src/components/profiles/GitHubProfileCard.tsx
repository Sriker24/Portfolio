import { ExternalLink } from "lucide-react";
import type { GitHubProfileConfig } from "@/config/socials";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { GitHubIcon } from "@/components/ui/SocialLinks";

interface GitHubProfileCardProps {
  profile: GitHubProfileConfig;
}

export function GitHubProfileCard({ profile }: GitHubProfileCardProps) {
  return (
    <Reveal delay={0.05} className="flex h-full">
      <Card interactive className="flex w-full flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
              <GitHubIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-mono text-xs tracking-wider text-[var(--accent-primary)] uppercase">
              {profile.label}
            </span>
          </div>

          <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {profile.heading}
          </h3>

          <p className="mt-1 font-mono text-xs font-medium text-[var(--accent-secondary-text)]">
            @{profile.username}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {profile.description}
          </p>
        </div>

        <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
          <a
            href={profile.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)] sm:w-auto"
          >
            <span>{profile.ctaLabel}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Card>
    </Reveal>
  );
}

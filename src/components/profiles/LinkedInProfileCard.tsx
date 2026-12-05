import { ExternalLink } from "lucide-react";
import type { LinkedInProfileConfig } from "@/config/socials";
import { Reveal } from "@/components/animations/Reveal";
import { Card } from "@/components/ui/Card";
import { LinkedInIcon } from "@/components/ui/SocialLinks";

interface LinkedInProfileCardProps {
  profile: LinkedInProfileConfig;
}

export function LinkedInProfileCard({ profile }: LinkedInProfileCardProps) {
  return (
    <Reveal delay={0.1} className="flex h-full">
      <Card interactive className="flex w-full flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#0A66C2]/35 bg-[#0A66C2]/10 text-[#0A66C2] dark:border-[#38BDF8]/30 dark:bg-[#0A66C2]/20 dark:text-[#60A5FA]">
              <LinkedInIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-mono text-xs tracking-wider text-[#0A66C2] uppercase dark:text-[#60A5FA]">
              {profile.label}
            </span>
          </div>

          <h3 className="font-heading text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {profile.heading}
          </h3>

          <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
            {profile.name} ·{" "}
            <span className="font-normal text-[var(--text-secondary)]">
              {profile.role}
            </span>
          </p>
          <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
            {profile.institution}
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
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#0A66C2]/35 bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0A66C2] hover:bg-[#0A66C2]/10 sm:w-auto dark:border-[#60A5FA]/30 dark:hover:border-[#60A5FA]"
          >
            <span>{profile.ctaLabel}</span>
            <ExternalLink
              className="h-4 w-4 text-[#0A66C2] dark:text-[#60A5FA]"
              aria-hidden="true"
            />
          </a>
        </div>
      </Card>
    </Reveal>
  );
}

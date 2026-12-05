import type { SVGProps } from "react";
import { Mail } from "lucide-react";
import type { SocialLinkConfig, SocialPlatform } from "@/types/portfolio";
import { cn } from "@/lib/utils";

export function GitHubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface SocialLinksProps {
  links: SocialLinkConfig[];
  /**
   * - `show-disabled`: Keep icons visible as disabled indicators when `href` is null.
   * - `hide-unavailable`: Omit links whose `href` is null.
   */
  mode?: "show-disabled" | "hide-unavailable";
  className?: string;
}

const iconMap: Record<
  SocialPlatform,
  (props: SVGProps<SVGSVGElement>) => React.JSX.Element
> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  email: (props) => <Mail {...props} />,
};

export function SocialLinks({
  links,
  mode = "show-disabled",
  className,
}: SocialLinksProps) {
  const visibleLinks =
    mode === "hide-unavailable"
      ? links.filter((link) => Boolean(link.href))
      : links;

  if (visibleLinks.length === 0) {
    return null;
  }

  return (
    <ul className={cn("flex items-center gap-2.5", className)}>
      {visibleLinks.map((link) => {
        const Icon = iconMap[link.platform];
        const isConfigured = Boolean(link.href);

        if (!isConfigured) {
          return (
            <li key={link.platform}>
              <span
                role="link"
                aria-disabled="true"
                aria-label={`${link.label} (link not configured yet)`}
                title={`${link.label} — configure URL in src/config/portfolio.ts`}
                className="inline-flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-55"
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            </li>
          );
        }

        const isExternal = !link.href!.startsWith("mailto:");

        return (
          <li key={link.platform}>
            <a
              href={link.href!}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              aria-label={link.label}
              title={link.label}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]"
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

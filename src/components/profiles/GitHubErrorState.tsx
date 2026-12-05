import { AlertCircle, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface GitHubErrorStateProps {
  profileUrl: string;
}

export function GitHubErrorState({ profileUrl }: GitHubErrorStateProps) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              GitHub activity is temporarily unavailable.
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Live statistics and repository data could not be loaded right now.
            </p>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary-solid)] px-5 py-2.5 text-sm font-medium text-white shadow-[0_6px_20px_-8px_rgba(124,58,237,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
        >
          <span>Visit GitHub Profile</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}

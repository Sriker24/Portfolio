import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface GitHubStatCardProps {
  label: string;
  value: number | null;
  icon: LucideIcon;
  accent: "primary" | "secondary";
}

const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const fullFormatter = new Intl.NumberFormat("en");

export function GitHubStatCard({
  label,
  value,
  icon: Icon,
  accent,
}: GitHubStatCardProps) {
  const isAvailable = value !== null;
  const compactValue = isAvailable ? compactFormatter.format(value) : "—";
  const fullValue = isAvailable ? fullFormatter.format(value) : "Unavailable";

  return (
    <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 transition-colors duration-200 hover:border-[var(--border-strong)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
          {label}
        </span>
        <span
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded-lg border",
            accent === "primary"
              ? "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
              : "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]"
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <p
        title={isAvailable ? `${label}: ${fullValue}` : `${label}: Unavailable`}
        aria-label={isAvailable ? `${label}: ${fullValue}` : `${label}: Unavailable`}
        className="mt-3 font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
      >
        {compactValue}
      </p>
    </div>
  );
}

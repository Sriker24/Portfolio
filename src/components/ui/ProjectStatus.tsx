import type { ProjectStatus as ProjectStatusType } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface ProjectStatusProps {
  status: ProjectStatusType;
  className?: string;
}

const statusConfig: Record<
  ProjectStatusType,
  { container: string; dot: string }
> = {
  Completed: {
    container:
      "border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary-text)]",
    dot: "bg-[var(--accent-secondary)]",
  },
  "In Development": {
    container:
      "border-[var(--border-accent)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]",
    dot: "bg-[var(--accent-primary)]",
  },
  Experimental: {
    container:
      "border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]",
    dot: "bg-[var(--text-secondary)]",
  },
};

export function ProjectStatus({ status, className }: ProjectStatusProps) {
  const styles = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide",
        styles.container,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", styles.dot)}
      />
      <span>{status}</span>
    </span>
  );
}

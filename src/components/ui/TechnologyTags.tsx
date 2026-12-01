import { cn } from "@/lib/utils";

interface TechnologyTagsProps {
  technologies: string[];
  maxVisible?: number;
  className?: string;
}

export function TechnologyTags({
  technologies,
  maxVisible,
  className,
}: TechnologyTagsProps) {
  if (technologies.length === 0) {
    return null;
  }

  const visibleTags =
    typeof maxVisible === "number"
      ? technologies.slice(0, maxVisible)
      : technologies;
  const remainingCount = technologies.length - visibleTags.length;

  return (
    <ul
      aria-label="Technologies used"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {visibleTags.map((tech) => (
        <li
          key={tech}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
        >
          {tech}
        </li>
      ))}
      {remainingCount > 0 && (
        <li className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[11px] text-[var(--text-muted)]">
          +{remainingCount}
        </li>
      )}
    </ul>
  );
}

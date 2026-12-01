import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  heading: string;
  subtitle?: string;
  headingId?: string;
  className?: string;
}

/**
 * Reusable section header matching the Phase 1 & Phase 2 typographic hierarchy.
 */
export function SectionHeading({
  eyebrow,
  heading,
  subtitle,
  headingId,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal>
      <div className={cn("max-w-2xl", className)}>
        <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-secondary-text)] uppercase">
          {eyebrow}
        </p>
        <h2
          id={headingId}
          className="mt-2 font-heading text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          {heading}
        </h2>
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            {subtitle}
          </p>
        )}
      </div>
    </Reveal>
  );
}

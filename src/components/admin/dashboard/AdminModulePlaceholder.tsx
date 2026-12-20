import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, ShieldAlert } from "lucide-react";

interface AdminModulePlaceholderProps {
  phaseLabel: string;
  title: string;
  description: string;
  plannedCapabilities: string[];
  architectureNote?: string;
}

export function AdminModulePlaceholder({
  phaseLabel,
  title,
  description,
  plannedCapabilities,
  architectureNote,
}: AdminModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-primary)]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{phaseLabel}</span>
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-accent)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Overview</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="font-heading text-base font-semibold text-[var(--text-primary)]">
          Planned module scope
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          This route is protected by server-side administrator verification. Editing workflows will be enabled in {phaseLabel.split(" ")[0]} {phaseLabel.split(" ")[1]}.
        </p>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {plannedCapabilities.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-sm text-[var(--text-secondary)]"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {architectureNote && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] p-4 text-sm text-[var(--text-primary)]">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <p className="leading-relaxed">{architectureNote}</p>
          </div>
        )}
      </section>
    </div>
  );
}

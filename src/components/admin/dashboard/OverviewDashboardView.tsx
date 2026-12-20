import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Cpu,
  Database,
  FileEdit,
  FileText,
  FolderKanban,
  Lock,
  Route as RouteIcon,
  Settings,
  Share2,
  ShieldCheck,
  User,
} from "lucide-react";
import type {
  AdminDashboardOverviewData,
  CountMetric,
} from "@/lib/data/admin-dashboard";

function formatMetricValue(metric: CountMetric): string {
  if (metric.error || metric.value === null) {
    return "Unavailable";
  }
  return String(metric.value);
}

const QUICK_ACTIONS = [
  {
    href: "/admin/projects",
    label: "Projects & Case Studies",
    description: "Rich-text project editor, revisions, and publishing.",
    phase: "Phase 6C",
    icon: FolderKanban,
  },
  {
    href: "/admin/profile",
    label: "Profile & About Me",
    description: "Hero introduction, education, and current focus.",
    phase: "Phase 6D",
    icon: User,
  },
  {
    href: "/admin/resume",
    label: "Resume & Assets",
    description: "Safe PDF validation, thumbnail, and active version.",
    phase: "Phase 6D",
    icon: FileText,
  },
  {
    href: "/admin/settings",
    label: "Portfolio Settings",
    description: "Section visibility, SEO defaults, and studio preferences.",
    phase: "Phase 6D",
    icon: Settings,
  },
] as const;

export function OverviewDashboardView({
  data,
}: {
  data: AdminDashboardOverviewData;
}) {
  const { databaseStatus, metrics, recentActivity } = data;

  const secondaryCounts = [
    { label: "Skills", metric: metrics.skills, icon: Cpu },
    { label: "Active Resumes", metric: metrics.activeResumes, icon: FileText },
    { label: "Timeline Entries", metric: metrics.timelineEntries, icon: RouteIcon },
    { label: "Social Links", metric: metrics.socialLinks, icon: Share2 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Authorized Session</span>
          </div>
          <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Welcome back, P.Sriker.
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Private administration hub for Portfolio Studio content, publishing security, and system health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                databaseStatus.connected
                  ? "bg-[var(--accent-secondary)]"
                  : "bg-amber-500"
              }`}
            />
            <span>
              {databaseStatus.connected
                ? "PostgreSQL Connected"
                : "Database Check Degraded"}
            </span>
          </span>
        </div>
      </section>

      {!databaseStatus.connected && databaseStatus.errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Database query error</p>
            <p className="mt-0.5 opacity-90">{databaseStatus.errorMessage}</p>
          </div>
        </div>
      )}

      {/* Primary Status Cards */}
      <section
        aria-label="Primary workspace status"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Published Projects
            </span>
            <FolderKanban
              className="h-4 w-4 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-[var(--text-primary)]">
            {formatMetricValue(metrics.publishedProjects)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Live public case studies
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Draft Projects
            </span>
            <FileEdit
              className="h-4 w-4 text-[var(--accent-secondary)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-heading text-3xl font-bold text-[var(--text-primary)]">
            {formatMetricValue(metrics.draftProjects)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Private unpublished entries
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Database Status
            </span>
            <Database
              className="h-4 w-4 text-[var(--accent-secondary)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-heading text-xl font-bold text-[var(--text-primary)]">
            {databaseStatus.connected ? "Connected" : "Unavailable"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {databaseStatus.connected
              ? "Authorized SSR session verified"
              : "See database alert above"}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Authorization
            </span>
            <Lock
              className="h-4 w-4 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-heading text-xl font-bold text-[var(--text-primary)]">
            Authorized
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            UUID matched via <code className="font-mono">public.is_admin()</code>
          </p>
        </div>
      </section>

      {/* Content Inventory Counts */}
      <section aria-label="Database content counts">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {secondaryCounts.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className="h-4 w-4 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {item.label}
                  </span>
                </div>
                <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {formatMetricValue(item.metric)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions & Recent Activity Bento */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
                  Quick Actions
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Protected module routes queued for Phases 6C and 6D.
                </p>
              </div>
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Upcoming Modules
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 transition-colors hover:border-[var(--border-accent)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        <span>{action.phase}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {action.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {action.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
              System & Security Status
            </h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Access Control
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  Single-admin UUID allowlist + RLS
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Public Registration
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  Disabled (`disable_signup: true`)
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Storage Isolation
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  Private `portfolio-media` & `portfolio-resumes`
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Phase 6C Reminder (F-05)
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Stage `slug`, `is_featured`, `display_order`, and `updated_at` in revisions until Publish.
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Recent Activity Log */}
        <section className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[var(--text-primary)]">
                Recent Administrator Activity
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Audited events from <code className="font-mono">admin_activity_logs</code>
              </p>
            </div>
            <Activity
              className="h-4 w-4 text-[var(--accent-secondary)]"
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 flex flex-1 flex-col">
            {recentActivity.error ? (
              <div
                role="alert"
                className="flex flex-1 flex-col items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 text-center text-sm text-amber-800 dark:text-amber-200"
              >
                <AlertTriangle className="mb-2 h-5 w-5" aria-hidden="true" />
                <p className="font-medium">Unable to load activity logs</p>
                <p className="mt-1 text-xs opacity-90">
                  Verify database connectivity and administrator permissions.
                </p>
              </div>
            ) : recentActivity.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-primary)] p-6 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                  No recorded studio activity yet.
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                  Content edits, publishing events, and resume updates will appear here once Phases 6C and 6D are enabled.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {recentActivity.items.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-[var(--border-accent)] bg-[var(--accent-primary-soft)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                        {entry.event_type}
                      </span>
                      <time
                        dateTime={entry.created_at}
                        className="font-mono text-[11px] text-[var(--text-muted)]"
                      >
                        {new Date(entry.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </time>
                    </div>
                    <p className="mt-2 text-sm text-[var(--text-primary)]">
                      {entry.summary}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

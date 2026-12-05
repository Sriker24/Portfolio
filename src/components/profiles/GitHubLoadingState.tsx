import { Card } from "@/components/ui/Card";

export function GitHubLoadingState() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading GitHub activity"
      className="space-y-6"
    >
      {/* Stats Skeleton */}
      <Card className="p-6 sm:p-7">
        <div className="mb-5 h-6 w-44 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
            />
          ))}
        </div>
      </Card>

      {/* Heatmap Skeleton */}
      <Card className="p-6 sm:p-7">
        <div className="mb-4 h-6 w-48 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="h-32 animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
      </Card>

      {/* Languages Skeleton */}
      <Card className="p-6 sm:p-7">
        <div className="mb-4 h-6 w-48 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="h-3 w-full animate-pulse rounded-full bg-[var(--bg-subtle)]" />
      </Card>

      {/* Top Repositories Skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[0, 1].map((idx) => (
          <Card key={idx} className="h-44 animate-pulse p-6" >
            <span className="sr-only">Loading repository card</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { getAdminDashboardOverview } from "@/lib/data/admin-dashboard";
import { OverviewDashboardView } from "@/components/admin/dashboard/OverviewDashboardView";

export const metadata: Metadata = {
  title: "Overview",
};

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-36 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
          />
        ))}
      </div>
    </div>
  );
}

async function OverviewContent() {
  await requireAdminPageSession();
  const overviewData = await getAdminDashboardOverview();
  return <OverviewDashboardView data={overviewData} />;
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <OverviewContent />
    </Suspense>
  );
}

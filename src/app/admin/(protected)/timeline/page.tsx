import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Timeline",
};

async function TimelineModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Career Timeline"
      description="Maintain academic, learning focus, internship, experience, and milestone entries shown in the Resume & Journey timeline."
      plannedCapabilities={[
        "Add and reorder Education, Learning, Internship, and Milestone entries",
        "Manage In Progress, Completed, and Planned status labels",
        "Associate technology tags and date ranges with Zod validation",
        "Toggle individual milestone visibility safely",
      ]}
    />
  );
}

export default function AdminTimelinePage() {
  return (
    <Suspense fallback={null}>
      <TimelineModuleContent />
    </Suspense>
  );
}

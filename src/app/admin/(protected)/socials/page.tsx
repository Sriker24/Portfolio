import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Social Links",
};

async function SocialsModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Social Links"
      description="Manage public profile links (`github`, `linkedin`, etc.) while keeping server-side API credentials isolated in environment secrets."
      plannedCapabilities={[
        "Update public profile URLs with strict `http://` / `https://` validation",
        "Manage display usernames, labels, ordering, and visibility",
        "Keep GitHub API tokens strictly in server-side `.env.local`",
        "Prevent exposing private account email addresses publicly",
      ]}
    />
  );
}

export default function AdminSocialsPage() {
  return (
    <Suspense fallback={null}>
      <SocialsModuleContent />
    </Suspense>
  );
}

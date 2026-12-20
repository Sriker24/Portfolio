import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Profile",
};

async function ProfileModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Profile & About Me"
      description="Centralized management for hero introduction, availability indicator, About Me biography, personality tags, education details, and current learning focus."
      plannedCapabilities={[
        "Edit greeting, headline, subtitle, and short introduction",
        "Toggle hero availability status indicator and text",
        "Manage About Me narrative paragraphs and personality tags",
        "Update Sreenidhi University education metadata and learning focus",
      ]}
    />
  );
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfileModuleContent />
    </Suspense>
  );
}

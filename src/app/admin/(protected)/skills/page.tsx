import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Skills",
};

async function SkillsModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Technical Skills"
      description="Manage confirmed skills across Programming Languages, Web Development, and Developer Tools using safe curated icon identifiers."
      plannedCapabilities={[
        "Add, edit, or hide technical skill entries",
        "Assign validated icon identifiers (`python`, `cpp`, `java`, etc.)",
        "Control display ordering and accent tones",
        "Log every skill mutation to `admin_activity_logs`",
      ]}
    />
  );
}

export default function AdminSkillsPage() {
  return (
    <Suspense fallback={null}>
      <SkillsModuleContent />
    </Suspense>
  );
}

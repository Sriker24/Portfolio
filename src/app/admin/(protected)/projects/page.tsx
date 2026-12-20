import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Projects",
};

async function ProjectsModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6C · Upcoming"
      title="Projects & Case Studies"
      description="Full project management workspace featuring validated rich-text case study sections, cover and screenshot image uploads to private Storage, revision history, and controlled publishing."
      plannedCapabilities={[
        "Draft, preview, publish, unpublish, and archive projects",
        "Structured rich-text JSON editor with validated inline images",
        "Upload cover and gallery screenshots with `is_published` isolation",
        "Immutable revision snapshots via `public.project_revisions`",
      ]}
      architectureNote="Security Carry-Forward (F-05): `public.published_projects` currently reads `slug`, `is_featured`, `display_order`, and `updated_at` from the `public.projects` row. In Phase 6C, draft edits to already-published projects must stage changes in `project_revisions` or frozen published metadata only so unpublished edits never alter public project presentation."
    />
  );
}

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={null}>
      <ProjectsModuleContent />
    </Suspense>
  );
}

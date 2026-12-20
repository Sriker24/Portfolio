import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Resume",
};

async function ResumeModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Resume & Assets"
      description="Manage versioned PDF resume uploads and verified thumbnails inside the private `portfolio-resumes` bucket without disrupting the active public document until validation succeeds."
      plannedCapabilities={[
        "Server-side PDF MIME and size validation (max 10 MB)",
        "Safe replacement preserving previous active resume on failure",
        "Single-active-resume constraint management (`resumes_single_active_idx`)",
        "Version tracking and thumbnail association",
      ]}
    />
  );
}

export default function AdminResumePage() {
  return (
    <Suspense fallback={null}>
      <ResumeModuleContent />
    </Suspense>
  );
}

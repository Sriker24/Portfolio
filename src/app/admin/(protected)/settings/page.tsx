import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/admin";
import { AdminModulePlaceholder } from "@/components/admin/dashboard/AdminModulePlaceholder";

export const metadata: Metadata = {
  title: "Settings",
};

async function SettingsModuleContent() {
  await requireAdminPageSession();

  return (
    <AdminModulePlaceholder
      phaseLabel="Phase 6D · Upcoming"
      title="Portfolio & Studio Settings"
      description="Configure public section visibility, default theme, SEO metadata (`site_settings`), and private Portfolio Studio notes (`admin_private_settings`)."
      plannedCapabilities={[
        "Toggle public section visibility flags independently",
        "Manage public SEO title, description, and keywords",
        "Configure default theme preference (`dark` / `light`)",
        "Update private administrative notes inside RLS-protected storage",
      ]}
    />
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsModuleContent />
    </Suspense>
  );
}
